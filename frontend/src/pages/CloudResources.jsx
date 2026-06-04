import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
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
  Chip,
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CloudQueue as CloudIcon,
  Storage as DbIcon,
  Computer as ServerIcon,
} from '@mui/icons-material';
import { api } from '../context/AuthContext';

const CloudResources = () => {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Query Cloud Resources List
  const { data: resources, isLoading: isResourcesLoading, error: resourcesError } = useQuery({
    queryKey: ['cloud-resources'],
    queryFn: () => api.get('/api/cloud').then((res) => res.data.data),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newResource) => api.post('/api/cloud', newResource),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cloud-resources'] });
      showNotification('Cloud resource registered!', 'success');
      handleCloseDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to add resource', 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updatedResource }) => api.put(`/api/cloud/${id}`, updatedResource),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cloud-resources'] });
      showNotification('Resource details updated!', 'success');
      handleCloseDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to update resource', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/cloud/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cloud-resources'] });
      showNotification('Resource deleted from tracking logs.', 'success');
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to delete resource', 'error'),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/api/cloud/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cloud-resources'] });
      showNotification('Resource operational status toggled.', 'success');
    },
  });

  const showNotification = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenDialog = (resObj = null) => {
    if (resObj) {
      setEditingResource(resObj);
      formik.setValues({
        resource_name: resObj.resource_name,
        resource_type: resObj.resource_type,
        provider: resObj.provider,
        status: resObj.status,
      });
    } else {
      setEditingResource(null);
      formik.resetForm();
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingResource(null);
    formik.resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Remove this cloud resource from tracking logs?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleStatus = (row) => {
    const nextStatus = row.status === 'Running' || row.status === 'Active' ? 'Stopped' : 'Running';
    toggleStatusMutation.mutate({ id: row.id, status: nextStatus });
  };

  // Form validations with Formik + Yup
  const formik = useFormik({
    initialValues: {
      resource_name: '',
      resource_type: 'Virtual Machine',
      provider: 'AWS',
      status: 'Running',
    },
    validationSchema: Yup.object({
      resource_name: Yup.string().max(150, 'Max 150 characters').required('Resource name is required'),
      resource_type: Yup.string().max(100, 'Max 100 characters').required('Resource type is required'),
      provider: Yup.string().max(100, 'Max 100 characters').required('Cloud provider is required'),
      status: Yup.string().max(50, 'Max 50 characters').required('Operational status is required'),
    }),
    onSubmit: (values) => {
      if (editingResource) {
        updateMutation.mutate({ id: editingResource.id, updatedResource: values });
      } else {
        createMutation.mutate(values);
      }
    },
  });

  const getStatusColor = (status) => {
    if (status === 'Running' || status === 'Active') return 'success';
    if (status === 'Pending' || status === 'Provisioning') return 'warning';
    return 'error';
  };

  const getProviderIconColor = (provider) => {
    switch (provider) {
      case 'AWS': return '#f90';
      case 'Azure': return '#0078d4';
      case 'Google Cloud': return '#4285f4';
      case 'Supabase': return '#3ecf8e';
      default: return 'text.secondary';
    }
  };

  if (isResourcesLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Deployed Cloud Resources Console
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Register Resource
        </Button>
      </Grid>

      {resourcesError && <Alert severity="error" sx={{ mb: 3 }}>{resourcesError.message}</Alert>}

      {/* Cloud resource tracking list */}
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Resource Name</TableCell>
              <TableCell>Host Node Type</TableCell>
              <TableCell>Platform Provider</TableCell>
              <TableCell>State</TableCell>
              <TableCell align="center">Operations</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {resources && resources.length > 0 ? (
              resources.map((row) => (
                <TableRow key={row.id}>
                  <TableCell sx={{ fontWeight: 600 }}>{row.resource_name}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      {row.resource_type.toLowerCase().includes('database') || row.resource_type.toLowerCase().includes('postgres') ? (
                        <DbIcon fontSize="small" color="action" />
                      ) : (
                        <ServerIcon fontSize="small" color="action" />
                      )}
                      <Typography variant="body2">{row.resource_type}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CloudIcon sx={{ fontSize: 16, color: getProviderIconColor(row.provider) }} />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{row.provider}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={row.status}
                      color={getStatusColor(row.status)}
                      size="small"
                      sx={{ fontWeight: 600 }}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      size="small"
                      variant="outlined"
                      color={row.status === 'Running' || row.status === 'Active' ? 'error' : 'success'}
                      onClick={() => handleToggleStatus(row)}
                      sx={{ mr: 1, px: 1, py: 0.2, fontSize: '0.75rem' }}
                    >
                      {row.status === 'Running' || row.status === 'Active' ? 'Stop' : 'Start'}
                    </Button>
                    <IconButton onClick={() => handleOpenDialog(row)} size="small" color="primary">
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton onClick={() => handleDelete(row.id)} size="small" color="error">
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} align="center">No active cloud nodes mapped.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingResource ? 'Modify Cloud Node Details' : 'Register Cloud Host'}
        </DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                id="resource_name"
                name="resource_name"
                label="Resource Name *"
                value={formik.values.resource_name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.resource_name && Boolean(formik.errors.resource_name)}
                helperText={formik.touched.resource_name && formik.errors.resource_name}
              />

              <TextField
                select
                fullWidth
                id="resource_type"
                name="resource_type"
                label="Resource Node Type"
                value={formik.values.resource_type}
                onChange={formik.handleChange}
              >
                <MenuItem value="Virtual Machine">Virtual Machine (Compute Instance)</MenuItem>
                <MenuItem value="PostgreSQL">PostgreSQL Database Server</MenuItem>
                <MenuItem value="Container">Container Instance (Docker/Kubernetes)</MenuItem>
                <MenuItem value="Object Storage">Object Storage bucket (S3/GCS)</MenuItem>
                <MenuItem value="Serverless Function">Serverless Microservice</MenuItem>
              </TextField>

              <TextField
                select
                fullWidth
                id="provider"
                name="provider"
                label="Infrastructure Provider"
                value={formik.values.provider}
                onChange={formik.handleChange}
              >
                <MenuItem value="AWS">Amazon Web Services (AWS)</MenuItem>
                <MenuItem value="Azure">Microsoft Azure Cloud</MenuItem>
                <MenuItem value="Google Cloud">Google Cloud Platform (GCP)</MenuItem>
                <MenuItem value="Supabase">Supabase Serverless DB</MenuItem>
              </TextField>

              <TextField
                select
                fullWidth
                id="status"
                name="status"
                label="Operational State"
                value={formik.values.status}
                onChange={formik.handleChange}
              >
                <MenuItem value="Running">Running (Online)</MenuItem>
                <MenuItem value="Active">Active (Healthy)</MenuItem>
                <MenuItem value="Stopped">Stopped (Offline)</MenuItem>
                <MenuItem value="Provisioning">Provisioning (Spawning...)</MenuItem>
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained">
              {editingResource ? 'Save Details' : 'Register Host'}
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

export default CloudResources;
