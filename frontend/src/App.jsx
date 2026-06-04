import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Contexts
import { AuthProvider } from './context/AuthContext';
import { ThemeContextProvider } from './context/ThemeContext';

// Layouts & Guards
import MainLayout from './layouts/MainLayout';
import { ProtectedRoute, RoleGuard } from './routes/guards';

// Pages
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ErpManagement from './pages/ErpManagement';
import CrmManagement from './pages/CrmManagement';
import WmsManagement from './pages/WmsManagement';
import CloudResources from './pages/CloudResources';
import MigrationProjects from './pages/MigrationProjects';
import NetworkMonitoring from './pages/NetworkMonitoring';
import UserManagement from './pages/UserManagement';
import AuditLogs from './pages/AuditLogs';
import ProfileSettings from './pages/ProfileSettings';
import ReportsAnalytics from './pages/ReportsAnalytics';

// Initialize React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Prevents aggressive background re-fetches
      retry: 1, // Only retry once on failure
    },
  },
});

const App = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeContextProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Private Protected Dashboard Routes */}
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }
              >
                {/* Dashboard (All Authenticated users can view) */}
                <Route index element={<Dashboard />} />

                {/* ERP Financials - Restricted to Finance Manager & Admin */}
                <Route
                  path="erp"
                  element={
                    <RoleGuard allowedRoles={['Finance Manager']}>
                      <ErpManagement />
                    </RoleGuard>
                  }
                />

                {/* CRM Customers - Restricted to Sales Manager & Admin */}
                <Route
                  path="crm"
                  element={
                    <RoleGuard allowedRoles={['Sales Manager']}>
                      <CrmManagement />
                    </RoleGuard>
                  }
                />

                {/* WMS Inventory - Restricted to Warehouse Manager & Admin */}
                <Route
                  path="wms"
                  element={
                    <RoleGuard allowedRoles={['Warehouse Manager']}>
                      <WmsManagement />
                    </RoleGuard>
                  }
                />

                {/* Cloud Hosts - Restricted to Network Engineer & Admin */}
                <Route
                  path="cloud"
                  element={
                    <RoleGuard allowedRoles={['Network Engineer']}>
                      <CloudResources />
                    </RoleGuard>
                  }
                />

                {/* Migration progress - Restricted to Network Engineer & Admin */}
                <Route
                  path="migration"
                  element={
                    <RoleGuard allowedRoles={['Network Engineer']}>
                      <MigrationProjects />
                    </RoleGuard>
                  }
                />

                {/* Network Devices - Restricted to Network Engineer & Admin */}
                <Route
                  path="network"
                  element={
                    <RoleGuard allowedRoles={['Network Engineer']}>
                      <NetworkMonitoring />
                    </RoleGuard>
                  }
                />

                {/* User Accounts Management - Restricted to Admin ONLY */}
                <Route
                  path="users"
                  element={
                    <RoleGuard allowedRoles={[]}>
                      <UserManagement />
                    </RoleGuard>
                  }
                />

                {/* Security Audit Logs - Restricted to Admin ONLY */}
                <Route
                  path="audit"
                  element={
                    <RoleGuard allowedRoles={[]}>
                      <AuditLogs />
                    </RoleGuard>
                  }
                />

                {/* Reports Analytics - Restricted to Finance, Sales, & Admin */}
                <Route
                  path="reports"
                  element={
                    <RoleGuard allowedRoles={['Finance Manager', 'Sales Manager']}>
                      <ReportsAnalytics />
                    </RoleGuard>
                  }
                />

                {/* Profile Settings - Accessible to all roles */}
                <Route path="profile" element={<ProfileSettings />} />
              </Route>

              {/* Catch-all Redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ThemeContextProvider>
    </QueryClientProvider>
  );
};

export default App;
