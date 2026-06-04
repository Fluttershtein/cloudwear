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
  InputAdornment,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Business as BusinessIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
} from '@mui/icons-material';
import { api } from '../context/AuthContext';

const CrmManagement = () => {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Query Customers List
  const { data: customers, isLoading: isCustomersLoading, error: customersError } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get('/api/crm').then((res) => res.data.data),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newCustomer) => api.post('/api/crm', newCustomer),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      showNotification('Customer added successfully!', 'success');
      handleCloseDialog();
    },
    onError: (err) => {
      showNotification(err.response?.data?.error || 'Failed to add customer', 'error');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updatedCustomer }) => api.put(`/api/crm/${id}`, updatedCustomer),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      showNotification('Customer details updated successfully!', 'success');
      handleCloseDialog();
    },
    onError: (err) => {
      showNotification(err.response?.data?.error || 'Failed to update customer', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/crm/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['customers'] });
      showNotification('Customer record deleted successfully!', 'success');
    },
    onError: (err) => {
      showNotification(err.response?.data?.error || 'Failed to delete customer', 'error');
    },
  });

  const showNotification = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenDialog = (customer = null) => {
    if (customer) {
      setEditingCustomer(customer);
      formik.setValues({
        company_name: customer.company_name,
        contact_person: customer.contact_person || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
      });
    } else {
      setEditingCustomer(null);
      formik.resetForm();
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingCustomer(null);
    formik.resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this customer record?')) {
      deleteMutation.mutate(id);
    }
  };

  // Form handling using Formik & Yup
  const formik = useFormik({
    initialValues: {
      company_name: '',
      contact_person: '',
      email: '',
      phone: '',
      address: '',
    },
    validationSchema: Yup.object({
      company_name: Yup.string()
        .max(150, 'Max 150 characters')
        .required('Company name is required'),
      contact_person: Yup.string().max(100, 'Max 100 characters'),
      email: Yup.string().email('Invalid email address'),
      phone: Yup.string().max(50, 'Max 50 characters'),
      address: Yup.string(),
    }),
    onSubmit: (values) => {
      if (editingCustomer) {
        updateMutation.mutate({ id: editingCustomer.id, updatedCustomer: values });
      } else {
        createMutation.mutate(values);
      }
    },
  });

  // Filter customers by search query
  const filteredCustomers = customers
    ? customers.filter(
        (c) =>
          c.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (c.contact_person && c.contact_person.toLowerCase().includes(searchQuery.toLowerCase())) ||
          (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  // Summary Metrics
  const totalCustomers = customers ? customers.length : 0;
  const geographicSlices = customers
    ? customers.reduce((acc, c) => {
        const city = c.address ? c.address.split(',')[0].trim() : 'Unknown';
        acc[city] = (acc[city] || 0) + 1;
        return acc;
      }, {})
    : {};

  if (isCustomersLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      {/* Metric Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={4}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Paper sx={{ p: 1.5, bgcolor: 'primary.main', color: '#fff' }}>
                <BusinessIcon />
              </Paper>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Total Active Customers
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {totalCustomers} Clients
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={8}>
          <Card sx={{ display: 'flex', alignItems: 'center' }}>
            <CardContent sx={{ py: '16px !important', width: '100%' }}>
              <Typography variant="caption" color="text.secondary" block sx={{ mb: 1, fontWeight: 650 }}>
                CUSTOMER DISTRIBUTION BY REGION
              </Typography>
              <Stack direction="row" spacing={3} flexWrap="wrap">
                {Object.entries(geographicSlices).map(([region, count]) => (
                  <Box key={region}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {region}: <span style={{ color: '#4f46e5' }}>{count}</span>
                    </Typography>
                  </Box>
                ))}
                {Object.keys(geographicSlices).length === 0 && (
                  <Typography variant="caption" color="text.secondary">No address metrics logged.</Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {customersError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {customersError.message || 'Error fetching records'}
        </Alert>
      )}

      {/* Database Actions Row */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center" justifyContent="space-between">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search by company, contact name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12} sm="auto">
              <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
                Add New Customer
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Customer Grid / Table */}
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Company Name</TableCell>
              <TableCell>Contact Person</TableCell>
              <TableCell>Email Address</TableCell>
              <TableCell>Phone Number</TableCell>
              <TableCell>Address</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map((row) => (
                <TableRow key={row.id}>
                  <TableCell sx={{ fontWeight: 600 }}>{row.company_name}</TableCell>
                  <TableCell>{row.contact_person || 'N/A'}</TableCell>
                  <TableCell>
                    {row.email ? (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <EmailIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <a href={`mailto:${row.email}`} style={{ textDecoration: 'none', color: '#4f46e5' }}>
                          {row.email}
                        </a>
                      </Stack>
                    ) : (
                      'N/A'
                    )}
                  </TableCell>
                  <TableCell>
                    {row.phone ? (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <PhoneIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2">{row.phone}</Typography>
                      </Stack>
                    ) : (
                      'N/A'
                    )}
                  </TableCell>
                  <TableCell>
                    {row.address ? (
                      <Stack direction="row" spacing={0.5} alignItems="center">
                        <LocationIcon sx={{ fontSize: 14, color: 'text.secondary' }} />
                        <Typography variant="body2" noWrap>{row.address}</Typography>
                      </Stack>
                    ) : (
                      'N/A'
                    )}
                  </TableCell>
                  <TableCell align="center">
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
                <TableCell colSpan={6} align="center">
                  No customers found. Try typing a different keyword or create one!
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingCustomer ? 'Modify Customer Record' : 'Register Customer'}
        </DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                id="company_name"
                name="company_name"
                label="Company Name *"
                value={formik.values.company_name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.company_name && Boolean(formik.errors.company_name)}
                helperText={formik.touched.company_name && formik.errors.company_name}
              />

              <TextField
                fullWidth
                id="contact_person"
                name="contact_person"
                label="Contact Person Name"
                value={formik.values.contact_person}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.contact_person && Boolean(formik.errors.contact_person)}
                helperText={formik.touched.contact_person && formik.errors.contact_person}
              />

              <TextField
                fullWidth
                id="email"
                name="email"
                label="Email Address"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.email && Boolean(formik.errors.email)}
                helperText={formik.touched.email && formik.errors.email}
              />

              <TextField
                fullWidth
                id="phone"
                name="phone"
                label="Phone Number"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.phone && Boolean(formik.errors.phone)}
                helperText={formik.touched.phone && formik.errors.phone}
              />

              <TextField
                fullWidth
                id="address"
                name="address"
                label="Corporate Address (City, Region)"
                value={formik.values.address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.address && Boolean(formik.errors.address)}
                helperText={formik.touched.address && formik.errors.address}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseDialog} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingCustomer ? 'Update Client' : 'Register Client'}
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

export default CrmManagement;
