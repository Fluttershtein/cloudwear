import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Box, Typography, Button, Paper } from '@mui/material';
import { ShieldAlert as ShieldIcon } from 'lucide-react'; // Let's use lock/warning from MUI icons instead to avoid lucide imports
import LockIcon from '@mui/icons-material/LockOutlined';

/**
 * Route guard for authenticated actions
 */
export const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

/**
 * Route guard to restrict access to specific roles
 */
export const RoleGuard = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Admins always have access
  if (user.role === 'Admin') {
    return children;
  }

  if (!allowedRoles.includes(user.role)) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          flexGrow: 1,
          p: 3
        }}
      >
        <Paper 
          sx={{ 
            maxWidth: 500, 
            p: 5, 
            textAlign: 'center', 
            borderRadius: 3, 
            border: '1px solid',
            borderColor: 'divider',
            boxShadow: 3
          }}
        >
          <LockIcon color="error" sx={{ fontSize: 60, mb: 2 }} />
          <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>
            Access Denied
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            Your account role (<strong>{user.role}</strong>) does not have the required permissions to view this resource. 
            Please contact your system administrator if this is an error.
          </Typography>
          <Button variant="contained" href="/" size="large">
            Back to Dashboard
          </Button>
        </Paper>
      </Box>
    );
  }

  return children;
};
