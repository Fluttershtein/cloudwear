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
  MenuItem,
  IconButton,
  Alert,
  Snackbar,
  Stack,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  TrendingUp as BudgetIcon,
  TrendingDown as ExpenseIcon,
  AccountBalanceWallet as BalanceIcon,
} from '@mui/icons-material';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as ChartTooltip } from 'recharts';
import { api } from '../context/AuthContext';

const ErpManagement = () => {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Query ERP Records
  const { data: records, isLoading: isRecordsLoading, error: recordsError } = useQuery({
    queryKey: ['erp-records'],
    queryFn: () => api.get('/api/erp').then((res) => res.data.data),
  });

  // Query Departments (for dropdown selection)
  const { data: departments } = useQuery({
    queryKey: ['departments'],
    queryFn: () => api.get('/api/erp/departments').then((res) => res.data.data),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newRecord) => api.post('/api/erp', newRecord),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['erp-records'] });
      showNotification('ERP Record added successfully!', 'success');
      handleCloseDialog();
    },
    onError: (err) => {
      showNotification(err.response?.data?.error || 'Failed to create record', 'error');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updatedRecord }) => api.put(`/api/erp/${id}`, updatedRecord),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['erp-records'] });
      showNotification('ERP Record updated successfully!', 'success');
      handleCloseDialog();
    },
    onError: (err) => {
      showNotification(err.response?.data?.error || 'Failed to update record', 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/erp/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['erp-records'] });
      showNotification('ERP Record deleted successfully!', 'success');
    },
    onError: (err) => {
      showNotification(err.response?.data?.error || 'Failed to delete record', 'error');
    },
  });

  const showNotification = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenDialog = (record = null) => {
    if (record) {
      setEditingRecord(record);
      formik.setValues({
        department_id: record.department_id,
        budget: record.budget,
        expenses: record.expenses,
      });
    } else {
      setEditingRecord(null);
      formik.resetForm();
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingRecord(null);
    formik.resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this ERP record?')) {
      deleteMutation.mutate(id);
    }
  };

  // Form handling Formik + Yup
  const formik = useFormik({
    initialValues: {
      department_id: '',
      budget: '',
      expenses: '',
    },
    validationSchema: Yup.object({
      department_id: Yup.number().required('Please select a department'),
      budget: Yup.number().min(0, 'Budget must be positive').required('Budget is required'),
      expenses: Yup.number().min(0, 'Expenses must be positive').required('Expenses is required'),
    }),
    onSubmit: (values) => {
      if (editingRecord) {
        updateMutation.mutate({ id: editingRecord.id, updatedRecord: values });
      } else {
        createMutation.mutate(values);
      }
    },
  });

  // Calculate totals
  const totalBudget = records ? records.reduce((sum, r) => sum + parseFloat(r.budget), 0) : 0;
  const totalExpenses = records ? records.reduce((sum, r) => sum + parseFloat(r.expenses), 0) : 0;
  const totalBalance = totalBudget - totalExpenses;

  // Chart data
  const chartData = records ? records.map(r => ({
    department: r.department_name,
    Budget: parseFloat(r.budget),
    Expenses: parseFloat(r.expenses),
    Balance: parseFloat(r.budget) - parseFloat(r.expenses),
  })) : [];

  if (isRecordsLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      {/* Financial Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Paper sx={{ p: 1.5, bgcolor: 'primary.main', color: '#fff' }}>
                <BudgetIcon />
              </Paper>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Total Allocated Budget
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  ${totalBudget.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Paper sx={{ p: 1.5, bgcolor: 'error.main', color: '#fff' }}>
                <ExpenseIcon />
              </Paper>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Total Expenses
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  ${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Paper sx={{ p: 1.5, bgcolor: totalBalance >= 0 ? 'success.main' : 'error.main', color: '#fff' }}>
                <BalanceIcon />
              </Paper>
              <Box>
                <Typography variant="body2" color="text.secondary">
                  Remaining Capital
                </Typography>
                <Typography variant="h5" sx={{ fontWeight: 700, color: totalBalance >= 0 ? 'success.main' : 'error.main' }}>
                  ${totalBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {recordsError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {recordsError.message || 'Error fetching records'}
        </Alert>
      )}

      {/* Main Sections */}
      <Grid container spacing={3}>
        {/* Table list */}
        <Grid item xs={12} lg={7}>
          <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  Financial Records Registry
                </Typography>
                <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
                  Add Record
                </Button>
              </Stack>

              <TableContainer component={Paper} variant="outlined" sx={{ border: 'none' }}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Department</TableCell>
                      <TableCell align="right">Budget</TableCell>
                      <TableCell align="right">Expenses</TableCell>
                      <TableCell align="right">Balance</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {records && records.length > 0 ? (
                      records.map((row) => {
                        const balance = parseFloat(row.budget) - parseFloat(row.expenses);
                        return (
                          <TableRow key={row.id}>
                            <TableCell sx={{ fontWeight: 600 }}>{row.department_name}</TableCell>
                            <TableCell align="right">${parseFloat(row.budget).toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                            <TableCell align="right">${parseFloat(row.expenses).toLocaleString(undefined, { minimumFractionDigits: 2 })}</TableCell>
                            <TableCell align="right" sx={{ color: balance >= 0 ? 'success.main' : 'error.main', fontWeight: 600 }}>
                              ${balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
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
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          No financial records found.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Mini Chart */}
        <Grid item xs={12} lg={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                Budget Utilization Breakdown
              </Typography>
              {chartData.length > 0 ? (
                <Box sx={{ width: '100%', height: 350 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis type="number" stroke="#888888" fontSize={11} />
                      <YAxis dataKey="department" type="category" stroke="#888888" fontSize={11} />
                      <ChartTooltip />
                      <Bar dataKey="Budget" fill="#6366f1" radius={[0, 4, 4, 0]} />
                      <Bar dataKey="Expenses" fill="#ef4444" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Typography color="text.secondary">No visual records available.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingRecord ? 'Modify ERP Record' : 'Create ERP Record'}
        </DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              <TextField
                select
                fullWidth
                id="department_id"
                name="department_id"
                label="Department"
                value={formik.values.department_id}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.department_id && Boolean(formik.errors.department_id)}
                helperText={formik.touched.department_id && formik.errors.department_id}
              >
                {departments && departments.map((dept) => (
                  <MenuItem key={dept.id} value={dept.id}>
                    {dept.name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                fullWidth
                id="budget"
                name="budget"
                label="Allocated Budget ($)"
                type="number"
                value={formik.values.budget}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.budget && Boolean(formik.errors.budget)}
                helperText={formik.touched.budget && formik.errors.budget}
              />

              <TextField
                fullWidth
                id="expenses"
                name="expenses"
                label="Recorded Expenses ($)"
                type="number"
                value={formik.values.expenses}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.expenses && Boolean(formik.errors.expenses)}
                helperText={formik.touched.expenses && formik.errors.expenses}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseDialog} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={createMutation.isPending || updateMutation.isPending}>
              {editingRecord ? 'Save Changes' : 'Add Record'}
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

export default ErpManagement;
