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
  Tabs,
  Tab,
  Chip,
  MenuItem,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Warehouse as WhIcon,
  Inventory as InvIcon,
  ReportProblem as WarnIcon,
  CheckCircle as OkIcon,
} from '@mui/icons-material';
import { api } from '../context/AuthContext';

const WmsManagement = () => {
  const queryClient = useQueryClient();
  const [tabValue, setTabValue] = useState(0);
  const [whDialogOpen, setWhDialogOpen] = useState(false);
  const [invDialogOpen, setInvDialogOpen] = useState(false);
  
  const [editingWh, setEditingWh] = useState(null);
  const [editingInv, setEditingInv] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Queries
  const { data: warehouses, isLoading: isWhLoading, error: whError } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => api.get('/api/wms/warehouses').then((res) => res.data.data),
  });

  const { data: inventory, isLoading: isInvLoading, error: invError } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => api.get('/api/wms/inventory').then((res) => res.data.data),
  });

  // --- Warehouse Mutations ---
  const createWhMutation = useMutation({
    mutationFn: (newWh) => api.post('/api/wms/warehouses', newWh),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      showNotification('Warehouse registered successfully!', 'success');
      handleCloseWhDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Error creating warehouse', 'error'),
  });

  const updateWhMutation = useMutation({
    mutationFn: ({ id, updatedWh }) => api.put(`/api/wms/warehouses/${id}`, updatedWh),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      showNotification('Warehouse updated successfully!', 'success');
      handleCloseWhDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Error updating warehouse', 'error'),
  });

  const deleteWhMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/wms/warehouses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['warehouses'] });
      queryClient.invalidateQueries({ queryKey: ['inventory'] }); // delete wh cascades inventory
      showNotification('Warehouse and related inventory deleted!', 'success');
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Error deleting warehouse', 'error'),
  });

  // --- Inventory Mutations ---
  const createInvMutation = useMutation({
    mutationFn: (newInv) => api.post('/api/wms/inventory', newInv),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      showNotification('Inventory stock item added!', 'success');
      handleCloseInvDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Error creating inventory', 'error'),
  });

  const updateInvMutation = useMutation({
    mutationFn: ({ id, updatedInv }) => api.put(`/api/wms/inventory/${id}`, updatedInv),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      showNotification('Inventory stock item details updated!', 'success');
      handleCloseInvDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Error updating inventory', 'error'),
  });

  const deleteInvMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/wms/inventory/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
      showNotification('Inventory stock item deleted successfully.', 'success');
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Error deleting inventory', 'error'),
  });

  // Helpers
  const showNotification = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  // Dialog Controls
  const handleOpenWhDialog = (wh = null) => {
    if (wh) {
      setEditingWh(wh);
      whFormik.setValues({
        warehouse_name: wh.warehouse_name,
        location: wh.location || '',
        capacity: wh.capacity || '',
      });
    } else {
      setEditingWh(null);
      whFormik.resetForm();
    }
    setWhDialogOpen(true);
  };

  const handleCloseWhDialog = () => {
    setWhDialogOpen(false);
    setEditingWh(null);
    whFormik.resetForm();
  };

  const handleOpenInvDialog = (inv = null) => {
    if (inv) {
      setEditingInv(inv);
      invFormik.setValues({
        warehouse_id: inv.warehouse_id,
        product_name: inv.product_name,
        quantity: inv.quantity,
        stock_status: inv.stock_status,
      });
    } else {
      setEditingInv(null);
      invFormik.resetForm();
    }
    setInvDialogOpen(true);
  };

  const handleCloseInvDialog = () => {
    setInvDialogOpen(false);
    setEditingInv(null);
    invFormik.resetForm();
  };

  const handleDeleteWh = (id) => {
    if (window.confirm('WARNING: Deleting this warehouse will automatically delete ALL items stored in it. Continue?')) {
      deleteWhMutation.mutate(id);
    }
  };

  const handleDeleteInv = (id) => {
    if (window.confirm('Delete this product from inventory?')) {
      deleteInvMutation.mutate(id);
    }
  };

  // --- Form validations ---
  const whFormik = useFormik({
    initialValues: { warehouse_name: '', location: '', capacity: '' },
    validationSchema: Yup.object({
      warehouse_name: Yup.string().max(150, 'Max 150 characters').required('Name is required'),
      location: Yup.string().max(255, 'Max 255 characters'),
      capacity: Yup.number().integer().min(0, 'Capacity must be positive'),
    }),
    onSubmit: (values) => {
      if (editingWh) {
        updateWhMutation.mutate({ id: editingWh.id, updatedWh: values });
      } else {
        createWhMutation.mutate(values);
      }
    },
  });

  const invFormik = useFormik({
    initialValues: { warehouse_id: '', product_name: '', quantity: '', stock_status: 'In Stock' },
    validationSchema: Yup.object({
      warehouse_id: Yup.number().required('Warehouse choice is required'),
      product_name: Yup.string().max(150, 'Max 150 characters').required('Product name is required'),
      quantity: Yup.number().integer().min(0, 'Quantity must be positive').required('Quantity is required'),
      stock_status: Yup.string().required('Stock status is required'),
    }),
    onSubmit: (values) => {
      if (editingInv) {
        updateInvMutation.mutate({ id: editingInv.id, updatedInv: values });
      } else {
        createInvMutation.mutate(values);
      }
    },
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'In Stock': return 'success';
      case 'Low Stock': return 'warning';
      case 'Critical': return 'error';
      default: return 'default';
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'Critical') return <WarnIcon sx={{ fontSize: 14 }} />;
    return <OkIcon sx={{ fontSize: 14 }} />;
  };

  const totalProducts = inventory ? inventory.reduce((sum, item) => sum + item.quantity, 0) : 0;
  const criticalItemsCount = inventory ? inventory.filter(item => item.stock_status === 'Critical').length : 0;

  if (isWhLoading || isInvLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      {/* Cards stats header */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Paper sx={{ p: 1.5, bgcolor: 'primary.main', color: '#fff' }}>
                <WhIcon />
              </Paper>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Warehouses Registered
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {warehouses ? warehouses.length : 0} Sites
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Paper sx={{ p: 1.5, bgcolor: 'success.main', color: '#fff' }}>
                <InvIcon />
              </Paper>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Total Products Stored
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {totalProducts} Units
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Paper sx={{ p: 1.5, bgcolor: criticalItemsCount > 0 ? 'error.main' : 'success.main', color: '#fff' }}>
                <WarnIcon />
              </Paper>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Critical Low Stock Items
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: criticalItemsCount > 0 ? 'error.main' : 'text.primary' }}>
                  {criticalItemsCount} Alerts
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs Menu */}
      <Card sx={{ mb: 4 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange} sx={{ px: 2 }}>
            <Tab label="Warehouses Registry" sx={{ py: 2, fontWeight: 600 }} />
            <Tab label="Stock Catalog" sx={{ py: 2, fontWeight: 600 }} />
          </Tabs>
        </Box>
      </Card>

      {/* Tab 0: Warehouses Panel */}
      {tabValue === 0 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Corporate Warehouse Locations
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenWhDialog()}>
              Add Warehouse
            </Button>
          </Box>

          {whError && <Alert severity="error" sx={{ mb: 3 }}>{whError.message}</Alert>}

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Warehouse Name</TableCell>
                  <TableCell>Location</TableCell>
                  <TableCell>Capacity (Storage Units)</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {warehouses && warehouses.length > 0 ? (
                  warehouses.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell sx={{ fontWeight: 600 }}>{row.warehouse_name}</TableCell>
                      <TableCell>{row.location || 'N/A'}</TableCell>
                      <TableCell>{row.capacity ? `${row.capacity.toLocaleString()} units` : 'Infinite'}</TableCell>
                      <TableCell align="center">
                        <IconButton onClick={() => handleOpenWhDialog(row)} size="small" color="primary">
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteWh(row.id)} size="small" color="error">
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} align="center">No warehouses logged in database.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Tab 1: Inventory Panel */}
      {tabValue === 1 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              Stored Inventory Items Catalog
            </Typography>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenInvDialog()}>
              Add Stock Item
            </Button>
          </Box>

          {invError && <Alert severity="error" sx={{ mb: 3 }}>{invError.message}</Alert>}

          <TableContainer component={Paper} variant="outlined">
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Product Name</TableCell>
                  <TableCell>Warehouse Host</TableCell>
                  <TableCell align="right">Quantity Stored</TableCell>
                  <TableCell>Status Badge</TableCell>
                  <TableCell align="center">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inventory && inventory.length > 0 ? (
                  inventory.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell sx={{ fontWeight: 600 }}>{row.product_name}</TableCell>
                      <TableCell>{row.warehouse_name}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>{row.quantity.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={row.stock_status}
                          color={getStatusColor(row.stock_status)}
                          size="small"
                          icon={getStatusIcon(row.stock_status)}
                          sx={{ fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell align="center">
                        <IconButton onClick={() => handleOpenInvDialog(row)} size="small" color="primary">
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <IconButton onClick={() => handleDeleteInv(row.id)} size="small" color="error">
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} align="center">No products logged in database.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Warehouse Modal */}
      <Dialog open={whDialogOpen} onClose={handleCloseWhDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingWh ? 'Modify Warehouse Site' : 'Create Warehouse Location'}
        </DialogTitle>
        <form onSubmit={whFormik.handleSubmit}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                id="warehouse_name"
                name="warehouse_name"
                label="Warehouse Name *"
                value={whFormik.values.warehouse_name}
                onChange={whFormik.handleChange}
                onBlur={whFormik.handleBlur}
                error={whFormik.touched.warehouse_name && Boolean(whFormik.errors.warehouse_name)}
                helperText={whFormik.touched.warehouse_name && whFormik.errors.warehouse_name}
              />
              <TextField
                fullWidth
                id="location"
                name="location"
                label="Physical Address / City"
                value={whFormik.values.location}
                onChange={whFormik.handleChange}
                onBlur={whFormik.handleBlur}
                error={whFormik.touched.location && Boolean(whFormik.errors.location)}
                helperText={whFormik.touched.location && whFormik.errors.location}
              />
              <TextField
                fullWidth
                id="capacity"
                name="capacity"
                label="Storage Capacity Count"
                type="number"
                value={whFormik.values.capacity}
                onChange={whFormik.handleChange}
                onBlur={whFormik.handleBlur}
                error={whFormik.touched.capacity && Boolean(whFormik.errors.capacity)}
                helperText={whFormik.touched.capacity && whFormik.errors.capacity}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseWhDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained">
              {editingWh ? 'Save changes' : 'Add Warehouse'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Inventory Modal */}
      <Dialog open={invDialogOpen} onClose={handleCloseInvDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingInv ? 'Modify Stock details' : 'Add Stock Item'}
        </DialogTitle>
        <form onSubmit={invFormik.handleSubmit}>
          <DialogContent>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              <TextField
                select
                fullWidth
                id="warehouse_id"
                name="warehouse_id"
                label="Select Warehouse *"
                value={invFormik.values.warehouse_id}
                onChange={invFormik.handleChange}
                onBlur={invFormik.handleBlur}
                error={invFormik.touched.warehouse_id && Boolean(invFormik.errors.warehouse_id)}
                helperText={invFormik.touched.warehouse_id && invFormik.errors.warehouse_id}
              >
                {warehouses && warehouses.map((wh) => (
                  <MenuItem key={wh.id} value={wh.id}>
                    {wh.warehouse_name} ({wh.location})
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                id="product_name"
                name="product_name"
                label="Product / Garment Name *"
                value={invFormik.values.product_name}
                onChange={invFormik.handleChange}
                onBlur={invFormik.handleBlur}
                error={invFormik.touched.product_name && Boolean(invFormik.errors.product_name)}
                helperText={invFormik.touched.product_name && invFormik.errors.product_name}
              />

              <TextField
                fullWidth
                id="quantity"
                name="quantity"
                label="Available Quantity Count *"
                type="number"
                value={invFormik.values.quantity}
                onChange={invFormik.handleChange}
                onBlur={invFormik.handleBlur}
                error={invFormik.touched.quantity && Boolean(invFormik.errors.quantity)}
                helperText={invFormik.touched.quantity && invFormik.errors.quantity}
              />

              <TextField
                select
                fullWidth
                id="stock_status"
                name="stock_status"
                label="Stock Status Alert level"
                value={invFormik.values.stock_status}
                onChange={invFormik.handleChange}
              >
                <MenuItem value="In Stock">In Stock (Good)</MenuItem>
                <MenuItem value="Low Stock">Low Stock (Needs Attention)</MenuItem>
                <MenuItem value="Critical">Critical (Action Required)</MenuItem>
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseInvDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained">
              {editingInv ? 'Save changes' : 'Add Item'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Toast popup alerts */}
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

export default WmsManagement;
