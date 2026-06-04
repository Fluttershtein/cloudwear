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
  Divider,
  Avatar,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Router as RouterIcon,
  ToggleOn as ToggleIcon,
  Troubleshoot as DiagnosticsIcon,
  CellTower as TopologyIcon,
} from '@mui/icons-material';
import { api } from '../context/AuthContext';

const NetworkMonitoring = () => {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingDevice, setEditingDevice] = useState(null);
  const [showTopology, setShowTopology] = useState(true);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Query Network Devices
  const { data: devices, isLoading: isDevicesLoading, error: devicesError } = useQuery({
    queryKey: ['network-devices'],
    queryFn: () => api.get('/api/network').then((res) => res.data.data),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newDevice) => api.post('/api/network', newDevice),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['network-devices'] });
      showNotification('Network device registered!', 'success');
      handleCloseDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to register device', 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updatedDevice }) => api.put(`/api/network/${id}`, updatedDevice),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['network-devices'] });
      showNotification('Device details modified successfully.', 'success');
      handleCloseDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to update device', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/network/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['network-devices'] });
      showNotification('Device deleted from logs successfully.', 'success');
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to delete device', 'error'),
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, status }) => api.put(`/api/network/${id}`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['network-devices'] });
      showNotification('Operational status toggled.', 'success');
    },
  });

  const showNotification = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenDialog = (dev = null) => {
    if (dev) {
      setEditingDevice(dev);
      formik.setValues({
        device_name: dev.device_name,
        ip_address: dev.ip_address,
        device_type: dev.device_type,
        status: dev.status,
      });
    } else {
      setEditingDevice(null);
      formik.resetForm();
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingDevice(null);
    formik.resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Remove this device from the network monitor?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleToggleStatus = (row) => {
    const nextStatus = row.status === 'Online' ? 'Offline' : 'Online';
    toggleStatusMutation.mutate({ id: row.id, status: nextStatus });
  };

  // Form validations Formik + Yup
  const formik = useFormik({
    initialValues: {
      device_name: '',
      ip_address: '',
      device_type: 'Router',
      status: 'Online',
    },
    validationSchema: Yup.object({
      device_name: Yup.string().max(100, 'Max 100 characters').required('Device name is required'),
      ip_address: Yup.string()
        .matches(
          /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/,
          'Invalid IPv4 address format'
        )
        .required('IP Address is required'),
      device_type: Yup.string().max(50, 'Max 50 characters').required('Device type is required'),
      status: Yup.string().max(50, 'Max 50 characters').required('Status is required'),
    }),
    onSubmit: (values) => {
      if (editingDevice) {
        updateMutation.mutate({ id: editingDevice.id, updatedDevice: values });
      } else {
        createMutation.mutate(values);
      }
    },
  });

  const getStatusColor = (status) => {
    return status === 'Online' ? 'success' : 'error';
  };

  const totalDevices = devices ? devices.length : 0;
  const onlineCount = devices ? devices.filter((d) => d.status === 'Online').length : 0;
  const offlineCount = totalDevices - onlineCount;

  if (isDevicesLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      {/* Topology / List toggle row */}
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Enterprise Network Infrastructure Monitor
          </Typography>
          <Typography variant="caption" color="text.secondary">
            IP Address Allocations and Real-Time Port Statuses
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<TopologyIcon />}
            onClick={() => setShowTopology(!showTopology)}
          >
            {showTopology ? 'Show List View' : 'Show Topology Diagram'}
          </Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
            Register Device
          </Button>
        </Stack>
      </Grid>

      {devicesError && <Alert severity="error" sx={{ mb: 3 }}>{devicesError.message}</Alert>}

      {/* Network health counts */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Total Nodes</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800 }}>{totalDevices}</Typography>
              </Box>
              <DiagnosticsIcon sx={{ fontSize: 35, opacity: 0.15 }} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ borderLeft: '4px solid #10b981' }}>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="subtitle2" color="success.main" sx={{ fontWeight: 600 }}>Nodes Online</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'success.main' }}>{onlineCount}</Typography>
              </Box>
              <Chip label="HEALTHY" color="success" size="small" sx={{ fontWeight: 750 }} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card sx={{ borderLeft: '4px solid #ef4444' }}>
            <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="subtitle2" color="error.main" sx={{ fontWeight: 600 }}>Nodes Offline</Typography>
                <Typography variant="h4" sx={{ fontWeight: 800, color: 'error.main' }}>{offlineCount}</Typography>
              </Box>
              <Chip label={offlineCount > 0 ? 'ALERTS' : 'STABLE'} color={offlineCount > 0 ? 'error' : 'default'} size="small" sx={{ fontWeight: 750 }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Topology Diagram Simulation */}
      {showTopology && (
        <Card sx={{ mb: 4, position: 'relative', overflow: 'hidden' }}>
          <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
            <Typography variant="h6" sx={{ fontWeight: 700, mb: 1, selfAlign: 'flex-start' }}>
              Core Infrastructure Topology Visualizer
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mb: 4 }}>
              Interactive mock mapping. Green nodes denote responsive endpoints, red nodes reflect connection alerts.
            </Typography>

            <Box
              sx={{
                width: '100%',
                maxWidth: 700,
                height: 380,
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1.5px dashed',
                borderColor: 'divider',
                borderRadius: 4,
                bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.01)' : 'rgba(0, 0, 0, 0.01)',
              }}
            >
              {/* Pulsating Center Core Node */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  zIndex: 2,
                }}
              >
                <Avatar
                  sx={{
                    width: 70,
                    height: 70,
                    bgcolor: 'primary.main',
                    boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)',
                    animation: 'pulse 2s infinite ease-in-out',
                    '@keyframes pulse': {
                      '0%': { transform: 'scale(1)', boxShadow: '0 0 10px rgba(99, 102, 241, 0.4)' },
                      '50%': { transform: 'scale(1.05)', boxShadow: '0 0 25px rgba(99, 102, 241, 0.7)' },
                      '100%': { transform: 'scale(1)', boxShadow: '0 0 10px rgba(99, 102, 241, 0.4)' },
                    },
                  }}
                >
                  <RouterIcon sx={{ fontSize: 32 }} />
                </Avatar>
                <Typography variant="caption" sx={{ fontWeight: 700, mt: 1 }}>
                  CORE GATEWAY
                </Typography>
              </Box>

              {/* Surrounding Nodes in a Circle */}
              {devices && devices.map((dev, index) => {
                const angle = (index * 2 * Math.PI) / (devices.length || 1);
                const radius = 135; // circle radius
                const x = radius * Math.cos(angle);
                const y = radius * Math.sin(angle);

                const isOnline = dev.status === 'Online';

                return (
                  <Box
                    key={dev.id}
                    sx={{
                      position: 'absolute',
                      transform: `translate(${x}px, ${y}px)`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      cursor: 'pointer',
                      zIndex: 3,
                    }}
                    onClick={() => handleToggleStatus(dev)}
                  >
                    {/* SVG Connector Line to Center */}
                    <svg
                      style={{
                        position: 'absolute',
                        top: 25,
                        left: 25,
                        width: 400,
                        height: 400,
                        transform: `translate(${-x - 200 + 20}px, ${-y - 200 + 20}px)`,
                        pointerEvents: 'none',
                        zIndex: -1,
                      }}
                    >
                      <line
                        x1="200"
                        y1="200"
                        x2={200 + x}
                        y2={200 + y}
                        stroke={isOnline ? '#10b981' : '#ef4444'}
                        strokeWidth="1.5"
                        strokeDasharray={isOnline ? 'none' : '4 4'}
                        opacity="0.3"
                      />
                    </svg>

                    <Avatar
                      sx={{
                        width: 44,
                        height: 44,
                        bgcolor: isOnline ? 'success.dark' : 'error.dark',
                        border: '2px solid',
                        borderColor: isOnline ? 'success.main' : 'error.main',
                        boxShadow: isOnline ? '0 0 10px rgba(16, 185, 129, 0.4)' : '0 0 10px rgba(239, 68, 68, 0.4)',
                        transition: 'all 0.2s',
                        '&:hover': {
                          transform: 'scale(1.1)',
                        },
                      }}
                    >
                      <RouterIcon sx={{ fontSize: 20 }} />
                    </Avatar>
                    <Typography variant="caption" sx={{ fontWeight: 700, mt: 0.5, bgcolor: 'background.paper', px: 0.5, borderRadius: 1 }}>
                      {dev.device_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.65rem' }}>
                      {dev.ip_address}
                    </Typography>
                  </Box>
                );
              })}
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Grid list details */}
      <TableContainer component={Paper} variant="outlined" sx={{ display: showTopology ? 'none' : 'block' }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Device Host Name</TableCell>
              <TableCell>Device Category</TableCell>
              <TableCell>IPv4 Address</TableCell>
              <TableCell>Network State</TableCell>
              <TableCell align="center">Diagnostics</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {devices && devices.length > 0 ? (
              devices.map((row) => (
                <TableRow key={row.id}>
                  <TableCell sx={{ fontWeight: 600 }}>{row.device_name}</TableCell>
                  <TableCell>{row.device_type}</TableCell>
                  <TableCell sx={{ fontFamily: 'monospace' }}>{row.ip_address}</TableCell>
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
                      color={row.status === 'Online' ? 'error' : 'success'}
                      onClick={() => handleToggleStatus(row)}
                      sx={{ mr: 1, px: 1, py: 0.2, fontSize: '0.75rem' }}
                    >
                      {row.status === 'Online' ? 'Disconnect' : 'Connect'}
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
                <TableCell colSpan={5} align="center">No devices registered in local routing logs.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingDevice ? 'Modify Device Parameters' : 'Register Infrastructure Node'}
        </DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                id="device_name"
                name="device_name"
                label="Device Host Name *"
                value={formik.values.device_name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.device_name && Boolean(formik.errors.device_name)}
                helperText={formik.touched.device_name && formik.errors.device_name}
              />

              <TextField
                fullWidth
                id="ip_address"
                name="ip_address"
                label="IPv4 Address *"
                placeholder="e.g. 192.168.1.1"
                value={formik.values.ip_address}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.ip_address && Boolean(formik.errors.ip_address)}
                helperText={formik.touched.ip_address && formik.errors.ip_address}
              />

              <TextField
                select
                fullWidth
                id="device_type"
                name="device_type"
                label="Device Category"
                value={formik.values.device_type}
                onChange={formik.handleChange}
              >
                <MenuItem value="Router">Core Router Node</MenuItem>
                <MenuItem value="Switch">Warehouse Access Switch</MenuItem>
                <MenuItem value="Firewall">Corporate Firewall Gateway</MenuItem>
                <MenuItem value="Access Point">Wireless Access Point</MenuItem>
              </TextField>

              <TextField
                select
                fullWidth
                id="status"
                name="status"
                label="Link Connection State"
                value={formik.values.status}
                onChange={formik.handleChange}
              >
                <MenuItem value="Online">Online (Responsive)</MenuItem>
                <MenuItem value="Offline">Offline (Timeout Alert)</MenuItem>
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained">
              {editingDevice ? 'Save Parameters' : 'Register Port'}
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

export default NetworkMonitoring;
