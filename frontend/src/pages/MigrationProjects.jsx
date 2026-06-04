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
  Slider,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AltRoute as MigrationIcon,
  CloudUpload as UploadIcon,
} from '@mui/icons-material';
import { api } from '../context/AuthContext';

const MigrationProjects = () => {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Query Migration Projects List
  const { data: projects, isLoading: isProjectsLoading, error: projectsError } = useQuery({
    queryKey: ['migration-projects'],
    queryFn: () => api.get('/api/migration').then((res) => res.data.data),
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (newProject) => api.post('/api/migration', newProject),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['migration-projects'] });
      showNotification('Migration project registered!', 'success');
      handleCloseDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to add project', 'error'),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, updatedProject }) => api.put(`/api/migration/${id}`, updatedProject),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['migration-projects'] });
      showNotification('Migration project details updated!', 'success');
      handleCloseDialog();
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to update project', 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/api/migration/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['migration-projects'] });
      showNotification('Migration project removed from tracking logs.', 'success');
    },
    onError: (err) => showNotification(err.response?.data?.error || 'Failed to delete project', 'error'),
  });

  const showNotification = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  const handleOpenDialog = (proj = null) => {
    if (proj) {
      setEditingProject(proj);
      formik.setValues({
        project_name: proj.project_name,
        source_system: proj.source_system,
        target_cloud: proj.target_cloud,
        progress_percentage: proj.progress_percentage,
        status: proj.status,
      });
    } else {
      setEditingProject(null);
      formik.resetForm();
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingProject(null);
    formik.resetForm();
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this cloud migration tracking project?')) {
      deleteMutation.mutate(id);
    }
  };

  // Form validations with Formik + Yup
  const formik = useFormik({
    initialValues: {
      project_name: '',
      source_system: '',
      target_cloud: 'AWS',
      progress_percentage: 0,
      status: 'In Progress',
    },
    validationSchema: Yup.object({
      project_name: Yup.string().max(150, 'Max 150 characters').required('Project name is required'),
      source_system: Yup.string().max(100, 'Max 100 characters').required('Source system description is required'),
      target_cloud: Yup.string().max(100, 'Max 100 characters').required('Target cloud host is required'),
      progress_percentage: Yup.number().integer().min(0).max(100).required('Progress percentage is required'),
      status: Yup.string().max(50, 'Max 50 characters').required('Status is required'),
    }),
    onSubmit: (values) => {
      // Auto-set status to 'Completed' if progress is 100%
      const payload = { ...values };
      if (payload.progress_percentage === 100) {
        payload.status = 'Completed';
      }

      if (editingProject) {
        updateMutation.mutate({ id: editingProject.id, updatedProject: payload });
      } else {
        createMutation.mutate(payload);
      }
    },
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'Completed': return 'success';
      case 'In Progress': return 'primary';
      case 'In Planning': return 'warning';
      default: return 'error';
    }
  };

  if (isProjectsLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Cloud Migrations Track Board
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()}>
          Register Project
        </Button>
      </Grid>

      {projectsError && <Alert severity="error" sx={{ mb: 3 }}>{projectsError.message}</Alert>}

      {/* Projects tracking table */}
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Migration Project</TableCell>
              <TableCell>Source System</TableCell>
              <TableCell>Target Platform</TableCell>
              <TableCell>Completion Progress</TableCell>
              <TableCell>State</TableCell>
              <TableCell align="center">Operations</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {projects && projects.length > 0 ? (
              projects.map((row) => (
                <TableRow key={row.id}>
                  <TableCell sx={{ fontWeight: 600 }}>{row.project_name}</TableCell>
                  <TableCell>{row.source_system}</TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <UploadIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                      <Typography variant="body2" sx={{ fontWeight: 700 }}>{row.target_cloud}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell sx={{ width: '25%' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                      <Box sx={{ width: '100%' }}>
                        <LinearProgress
                          variant="determinate"
                          value={row.progress_percentage}
                          color={row.progress_percentage === 100 ? 'success' : 'primary'}
                          sx={{ height: 6, borderRadius: 3 }}
                        />
                      </Box>
                      <Typography variant="caption" sx={{ fontWeight: 700 }}>
                        {row.progress_percentage}%
                      </Typography>
                    </Box>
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
                <TableCell colSpan={6} align="center">No active migration tracking modules found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Add / Edit Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingProject ? 'Modify Migration module' : 'Configure Migration Tracker'}
        </DialogTitle>
        <form onSubmit={formik.handleSubmit}>
          <DialogContent>
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              <TextField
                fullWidth
                id="project_name"
                name="project_name"
                label="Project Name *"
                value={formik.values.project_name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.project_name && Boolean(formik.errors.project_name)}
                helperText={formik.touched.project_name && formik.errors.project_name}
              />

              <TextField
                fullWidth
                id="source_system"
                name="source_system"
                label="Legacy Source System Name *"
                placeholder="e.g. On-Prem ERP or Local Database"
                value={formik.values.source_system}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.source_system && Boolean(formik.errors.source_system)}
                helperText={formik.touched.source_system && formik.errors.source_system}
              />

              <TextField
                select
                fullWidth
                id="target_cloud"
                name="target_cloud"
                label="Target Cloud Infrastructure"
                value={formik.values.target_cloud}
                onChange={formik.handleChange}
              >
                <MenuItem value="AWS">Amazon Web Services (AWS)</MenuItem>
                <MenuItem value="Azure">Microsoft Azure</MenuItem>
                <MenuItem value="Google Cloud">Google Cloud (GCP)</MenuItem>
                <MenuItem value="Supabase">Supabase PostgreSQL</MenuItem>
              </TextField>

              <Box>
                <Typography variant="caption" color="text.secondary" block sx={{ mb: 1, fontWeight: 600 }}>
                  Completion Progress Meter: {formik.values.progress_percentage}%
                </Typography>
                <Slider
                  id="progress_percentage"
                  name="progress_percentage"
                  value={formik.values.progress_percentage}
                  onChange={(e, val) => formik.setFieldValue('progress_percentage', val)}
                  valueLabelDisplay="auto"
                  step={5}
                  marks
                  min={0}
                  max={100}
                />
              </Box>

              <TextField
                select
                fullWidth
                id="status"
                name="status"
                label="Migration State"
                value={formik.values.status}
                onChange={formik.handleChange}
              >
                <MenuItem value="In Planning">In Planning (Gantt Phase)</MenuItem>
                <MenuItem value="In Progress">In Progress (Syncing)</MenuItem>
                <MenuItem value="Completed">Completed (Audited)</MenuItem>
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={handleCloseDialog} color="inherit">Cancel</Button>
            <Button type="submit" variant="contained">
              {editingProject ? 'Save Changes' : 'Launch tracker'}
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

export default MigrationProjects;
