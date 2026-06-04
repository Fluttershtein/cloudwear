import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  Chip,
  Divider,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Cloud as CloudIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: '',
      password: '',
    },
    validationSchema: Yup.object({
      email: Yup.string().email('Invalid email address').required('Email is required'),
      password: Yup.string().required('Password is required'),
    }),
    onSubmit: async (values) => {
      setErrorMsg('');
      setIsSubmitting(true);
      try {
        await login(values.email, values.password);
        navigate('/');
      } catch (err) {
        setErrorMsg(err.message || 'Invalid credentials');
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  // Demo logins for reviewer convenience
  const handleQuickLogin = async (email) => {
    formik.setFieldValue('email', email);
    formik.setFieldValue('password', 'password123'); // Seeded password
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await login(email, 'password123');
      navigate('/');
    } catch (err) {
      setErrorMsg(err.message || 'Demo login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'center',
        background: (theme) =>
          theme.palette.mode === 'dark'
            ? 'linear-gradient(135deg, #0b0f19 0%, #1e1b4b 100%)'
            : 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
        p: 2,
      }}
    >
      <Card sx={{ maxWidth: 450, width: '100%', borderRadius: 4, boxShadow: 6 }}>
        <CardContent sx={{ p: 4 }}>
          {/* Header */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <CloudIcon color="primary" sx={{ fontSize: 45, mb: 1 }} />
            <Typography variant="h5" sx={{ fontWeight: 800, letterSpacing: '0.02em' }}>
              Console Login
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Enterprise Cloud & Network Management
            </Typography>
          </Box>

          {errorMsg && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {errorMsg}
            </Alert>
          )}

          {/* Form */}
          <form onSubmit={formik.handleSubmit}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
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
                id="password"
                name="password"
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.password && Boolean(formik.errors.password)}
                helperText={formik.touched.password && formik.errors.password}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPassword(!showPassword)} edge="end">
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                disabled={isSubmitting}
                sx={{ py: 1.5, mt: 1, fontWeight: 700 }}
              >
                {isSubmitting ? 'Logging in...' : 'Sign In'}
              </Button>
            </Box>
          </form>

          {/* Register link */}
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: 600 }}>
                Register here
              </Link>
            </Typography>
          </Box>

          {/* Quick Logins */}
          <Box sx={{ mt: 4 }}>
            <Divider sx={{ mb: 2 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                DEMO QUICK LOGINS
              </Typography>
            </Divider>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, justifyContent: 'center' }}>
              <Chip
                label="Admin"
                onClick={() => handleQuickLogin('admin@cloudwear.uz')}
                color="primary"
                variant="outlined"
                clickable
              />
              <Chip
                label="Network Eng"
                onClick={() => handleQuickLogin('network@cloudwear.uz')}
                color="secondary"
                variant="outlined"
                clickable
              />
              <Chip
                label="Warehouse Mgr"
                onClick={() => handleQuickLogin('warehouse@cloudwear.uz')}
                color="success"
                variant="outlined"
                clickable
              />
              <Chip
                label="Sales Mgr"
                onClick={() => handleQuickLogin('sales@cloudwear.uz')}
                color="warning"
                variant="outlined"
                clickable
              />
              <Chip
                label="Finance Mgr"
                onClick={() => handleQuickLogin('finance@cloudwear.uz')}
                color="default"
                variant="outlined"
                clickable
              />
            </Box>
            <Typography variant="caption" color="text.secondary" display="block" align="center" sx={{ mt: 1.5 }}>
              Demo password is: <strong>password123</strong>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Login;
