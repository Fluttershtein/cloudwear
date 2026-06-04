import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Button,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Alert,
  Snackbar,
  Stack,
  LinearProgress,
  MenuItem,
  Chip,
  Grid,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AdminPanelSettings as AdminIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import { api, useAuth } from '../context/AuthContext';

const roles = [
  { value: 'Admin', label: 'Admin (Full Access)' },
  { value: 'Network Engineer', label: 'Network Engineer (Cloud & Infrastructure)' },
  { value: 'Warehouse Manager', label: 'Warehouse Manager (WMS & Inventory)' },
  { value: 'Sales Manager', label: 'Sales Manager (CRM & Sales)' },
  { value: 'Finance Manager', label: 'Finance Manager (ERP & Accounting)' },
];

const UserManagement = () => {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Query Users List
  const { data: users, isLoading: isUsersLoading, error: usersError } = useQuery({
    queryKey: ['users'],
    queryFn: () => api.get('/api/users').then((res) => res.data.data),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newUser) => api.post('/api/users', newUser),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      showNotification('User account registered!', 'success');
      handleCloseDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to create user', 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updatedUser }) => api.put(`/api/users/${id}`, updatedUser),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      showNotification('User account details updated!', 'success');
      handleCloseDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to update user', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      showNotification('User account deleted from system database.', 'success');
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to delete user', 'error'),
  });

  const showNotification = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenDialog = (userObj = null) => {
    if (userObj) {
      setEditingUser(userObj);
      formik.setValues({
        fullname: userObj.fullname,
        email: userObj.email,
        password: '', // blank password on edit unless resetting
        role: userObj.role,
      });
    } else {
      setEditingUser(null);
      formik.resetForm();
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingUser(null);
    formik.resetForm();
  };

  const handleDelete = (id) => {
    if (currentUser.id === parseInt(id)) {
      showNotification('You cannot delete your own account.', 'warning');
      return;
    }
    if (window.confirm('Are you sure you want to permanently delete this user account?')) {
      deleteMutation.mutate(id);
    }
  };

  // Form validations with Formik + Yup
  const formik = useFormik({
    initialValues: {
      fullname: '',
      email: '',
      password: '',
      role: 'Sales Manager',
    },
    validationSchema: Yup.object({
      fullname: Yup.string().max(100).required('Full name is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
      password: Yup.string().when('isNew', {
        is: () => !editingUser,
        then: () => Yup.string().min(6, 'Min 6 characters').required('Password is required'),
        otherwise: () => Yup.string().min(6, 'Min 6 characters').optional(),
      }),
      role: Yup.string().required('Role choice is required'),
    }),
    onSubmit: (values) => {
      const payload = { ...values };
      if (!payload.password) {
        delete payload.password; // do not update password if left empty on update
      }

      if (editingUser) {
        updateMutation.mutate({ id: editingUser.id, updatedUser: payload });
      } else {
        createMutation.mutate(payload);
      }
    },
  });

  const getRoleColor = (roleVal) => {
    switch (roleVal) {
      case 'Admin': return 'error';
      case 'Network Engineer': return 'secondary';
      case 'Warehouse Manager': return 'success';
      case 'Sales Manager': return 'warning';
      case 'Finance Manager': return 'info';
      default: return 'default';
    }
  };

  if (isUsersLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Enterprise User Accounts Directory
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Configure authorization groups, user logs access, and RBAC categories
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Create Account
        </Button>
      </Grid>

      {usersError && <Alert severity="error" sx={{ mb: 3 }}>{usersError.message}</Alert>}

      {/* User listing */}
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Full Name</TableCell>
              <TableCell>Email Directory</TableCell>
              <TableCell>Group Role</TableCell>
              <TableCell>Registered Date</TableCell>
              <TableCell align="center">Operations</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {users && users.map((row) => (
              <TableRow key={row.id}>
                <TableCell sx={{ fontWeight: 600 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    {row.role === 'Admin' ? <AdminIcon color="error" fontSize="small" /> : <PersonIcon color="action" fontSize="small" />}
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>{row.fullname}</Typography>
                    {currentUser.id === row.id && <Chip label="YOU" size="small" color="primary" sx={{ height: 18, fontSize: '0.65rem' }} />}
                  </Stack>
                </TableCell>
                <TableCell>{row.email}</TableCell>
                <TableCell>
                  <Chip
                    label={row.role}
                    color={getRoleColor(row.role)}
                    size="small"
                    sx={{ fontWeight: 700 }}
                  />
                </TableCell>
                <TableCell>{new Date(row.created_at).toLocaleDateString()}</TableCell>
                <TableCell align="center">
                  <IconButton onClick={() => handleOpenDialog(row)} size="small" color="primary">
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    onClick={() => handleDelete(row.id)}
                    size="small"
                    color="error"
                    disabled={currentUser.id === row.id}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingUser ? 'Modify User Profile & Role' : 'Register User Account'}
        </DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                id="fullname"
                name="fullname"
                label="Full Name *"
                value={formik.values.fullname}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.fullname && Boolean(formik.errors.fullname)}
                helperText={formik.touched.fullname && formik.errors.fullname}
              />

              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email Address *"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />

              <TextField
                fullWidth
                id="password"
                name="password"
                label={editingUser ? 'New Password (Leave blank to keep current)' : 'Password *'}
                type="password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.password && Boolean(formik.errors.password)}
                helperText={formik.touched.password && formik.errors.password}
              />

              <TextField
                select
                fullWidth
                id="role"
                name="role"
                label="Group Permissions Role *"
                value={formik.values.role}
                onChange={formik.handleChange}
                error={formik.touched.role && Boolean(formik.errors.role)}
                helperText={formik.touched.role && formik.errors.role}
              >
                {roles.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained">
              {editingUser ? 'Save Profile' : 'Register User'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert severity={snackbar.severity} variant="filled" sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default UserManagement;
