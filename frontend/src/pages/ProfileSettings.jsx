import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Typography,
  TextField,
  Alert,
  Snackbar,
  Stack,
  Avatar,
  Divider,
  Chip,
} from '@mui/material';
import {
  Person as PersonIcon,
  Security as LockIcon,
} from '@mui/icons-material';
import { useAuth, api } from '../context/AuthContext';

const ProfileSettings = () => {
  const { user, setUser } = useAuth();
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [profileError, setProfileError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [isSubmittingProfile, setIsSubmittingProfile] = useState(false);
  const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);

  const showNotification = (message, severity) => {
    setSnackbar({ open: true, message, severity });
  };

  // Formik for Profile Details
  const profileFormik = useFormik({
    initialValues: {
      fullname: user?.fullname || '',
      email: user?.email || '',
    },
    validationSchema: Yup.object({
      fullname: Yup.string().max(100).required('Full name is required'),
      email: Yup.string().email('Invalid email').required('Email is required'),
    }),
    onSubmit: async (values) => {
      setProfileError('');
      setIsSubmittingProfile(true);
      try {
        const res = await api.put(`/api/users/${user.id}`, values);
        if (res.data.success) {
          const updatedUser = res.data.data;
          // Update global state and localStorage
          setUser(updatedUser);
          localStorage.setItem('auth_user', JSON.stringify(updatedUser));
          showNotification('Profile updated successfully!', 'success');
        }
      } catch (err) {
        setProfileError(err.response?.data?.error || 'Profile update failed.');
      } finally {
        setIsSubmittingProfile(false);
      }
    },
  });

  // Formik for Password Reset
  const passwordFormik = useFormik({
    initialValues: {
      password: '',
      confirmPassword: '',
    },
    validationSchema: Yup.object({
      password: Yup.string().min(6, 'Must be at least 6 characters').required('Password is required'),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match')
        .required('Password confirmation is required'),
    }),
    onSubmit: async (values) => {
      setPasswordError('');
      setIsSubmittingPassword(true);
      try {
        const res = await api.put(`/api/users/${user.id}`, { password: values.password });
        if (res.data.success) {
          showNotification('Password updated successfully!', 'success');
          passwordFormik.resetForm();
        }
      } catch (err) {
        setPasswordError(err.response?.data?.error || 'Password update failed.');
      } finally {
        setIsSubmittingPassword(false);
      }
    },
  });

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Account Settings
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Update your profile contact information and manage security credentials
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {/* Left Side: Avatar and Account Summary */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
              <Avatar sx={{ width: 80, height: 80, bgcolor: 'primary.main', mb: 2, fontSize: 32 }}>
                {user?.fullname ? user.fullname[0].toUpperCase() : 'U'}
              </Avatar>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {user?.fullname}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {user?.email}
              </Typography>
              <Chip label={user?.role} color="primary" size="small" sx={{ fontWeight: 700, mt: 1 }} />
            </CardContent>
          </Card>
        </Grid>

        {/* Right Side: Forms */}
        <Grid item xs={12} md={8}>
          <Stack spacing={3}>
            {/* Edit details form */}
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                  <PersonIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Profile Details
                  </Typography>
                </Stack>
                <Divider sx={{ mb: 3 }} />

                {profileError && <Alert severity="error" sx={{ mb: 3 }}>{profileError}</Alert>}

                <form onSubmit={profileFormik.handleSubmit}>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        id="fullname"
                        name="fullname"
                        label="Full Name"
                        value={profileFormik.values.fullname}
                        onChange={profileFormik.handleChange}
                        onBlur={profileFormik.handleBlur}
                        error={profileFormik.touched.fullname && Boolean(profileFormik.errors.fullname)}
                        helperText={profileFormik.touched.fullname && profileFormik.errors.fullname}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        id="email"
                        name="email"
                        label="Email Address"
                        value={profileFormik.values.email}
                        onChange={profileFormik.handleChange}
                        onBlur={profileFormik.handleBlur}
                        error={profileFormik.touched.email && Boolean(profileFormik.errors.email)}
                        helperText={profileFormik.touched.email && profileFormik.errors.email}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button
                        type="submit"
                        variant="contained"
                        disabled={isSubmittingProfile}
                      >
                        Save Details
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              </CardContent>
            </Card>

            {/* Edit security password form */}
            <Card>
              <CardContent sx={{ p: 4 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                  <LockIcon color="primary" />
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Password Credentials
                  </Typography>
                </Stack>
                <Divider sx={{ mb: 3 }} />

                {passwordError && <Alert severity="error" sx={{ mb: 3 }}>{passwordError}</Alert>}

                <form onSubmit={passwordFormik.handleSubmit}>
                  <Grid container spacing={2.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        id="password"
                        name="password"
                        label="New Password"
                        type="password"
                        value={passwordFormik.values.password}
                        onChange={passwordFormik.handleChange}
                        onBlur={passwordFormik.handleBlur}
                        error={passwordFormik.touched.password && Boolean(passwordFormik.errors.password)}
                        helperText={passwordFormik.touched.password && passwordFormik.errors.password}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        id="confirmPassword"
                        name="confirmPassword"
                        label="Confirm New Password"
                        type="password"
                        value={passwordFormik.values.confirmPassword}
                        onChange={passwordFormik.handleChange}
                        onBlur={passwordFormik.handleBlur}
                        error={passwordFormik.touched.confirmPassword && Boolean(passwordFormik.errors.confirmPassword)}
                        helperText={passwordFormik.touched.confirmPassword && passwordFormik.errors.confirmPassword}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Button
                        type="submit"
                        variant="contained"
                        color="secondary"
                        disabled={isSubmittingPassword}
                      >
                        Change Password
                      </Button>
                    </Grid>
                  </Grid>
                </form>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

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

export default ProfileSettings;
