import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Grid,
  Box,
  Card,
  CardContent,
  Typography,
  LinearProgress,
  IconButton,
  Button,
  Avatar,
  Paper,
  Divider,
} from '@mui/material';
import {
  People as CustomersIcon,
  Warehouse as WarehouseIcon,
  ShoppingBag as ProductsIcon,
  CloudQueue as CloudIcon,
  TrackChanges as MigrationIcon,
  NetworkCheck as NetworkIcon,
  AttachMoney as RevenueIcon,
  ArrowForward as ArrowForwardIcon,
  Lock as LockIcon,
} from '@mui/icons-material';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useAuth, api } from '../context/AuthContext';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#3b82f6', '#ef4444'];

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const role = user?.role || 'Guest';

  // Helper check for role access
  const hasAccess = (allowedRoles) => allowedRoles.includes(role) || role === 'Admin';

  // Queries
  const { data: customers } = useQuery({
    queryKey: ['customers'],
    queryFn: () => api.get('/api/crm').then((res) => res.data.data),
    enabled: hasAccess(['Sales Manager']),
  });

  const { data: warehouses } = useQuery({
    queryKey: ['warehouses'],
    queryFn: () => api.get('/api/wms/warehouses').then((res) => res.data.data),
    enabled: hasAccess(['Warehouse Manager']),
  });

  const { data: inventory } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => api.get('/api/wms/inventory').then((res) => res.data.data),
    enabled: hasAccess(['Warehouse Manager']),
  });

  const { data: cloudResources } = useQuery({
    queryKey: ['cloud-resources'],
    queryFn: () => api.get('/api/cloud').then((res) => res.data.data),
    enabled: hasAccess(['Network Engineer']),
  });

  const { data: migrationProjects } = useQuery({
    queryKey: ['migration-projects'],
    queryFn: () => api.get('/api/migration').then((res) => res.data.data),
    enabled: hasAccess(['Network Engineer']),
  });

  const { data: networkDevices } = useQuery({
    queryKey: ['network-devices'],
    queryFn: () => api.get('/api/network').then((res) => res.data.data),
    enabled: hasAccess(['Network Engineer']),
  });

  const { data: erpRecords } = useQuery({
    queryKey: ['erp-records'],
    queryFn: () => api.get('/api/erp').then((res) => res.data.data),
    enabled: hasAccess(['Finance Manager']),
  });

  // Derived statistics / falls back to mock numbers or zeros if access denied
  const totalCustomers = customers ? customers.length : null;
  const totalWarehouses = warehouses ? warehouses.length : null;
  const totalProducts = inventory ? inventory.reduce((acc, curr) => acc + curr.quantity, 0) : null;
  const activeCloud = cloudResources ? cloudResources.filter(c => c.status === 'Running' || c.status === 'Active').length : null;
  
  const migrationProgressAvg = migrationProjects 
    ? Math.round(migrationProjects.reduce((acc, curr) => acc + curr.progress_percentage, 0) / (migrationProjects.length || 1)) 
    : null;

  const onlineDevicesCount = networkDevices ? networkDevices.filter(d => d.status === 'Online').length : null;
  const totalDevicesCount = networkDevices ? networkDevices.length : null;

  const totalBudget = erpRecords ? erpRecords.reduce((acc, curr) => acc + parseFloat(curr.budget), 0) : null;
  const totalExpenses = erpRecords ? erpRecords.reduce((acc, curr) => acc + parseFloat(curr.expenses), 0) : null;
  const monthlyRevenue = totalBudget ? (totalBudget - totalExpenses) : null;

  // Chart data generators
  const erpChartData = erpRecords ? erpRecords.map(item => ({
    name: item.department_name,
    Budget: parseFloat(item.budget),
    Expenses: parseFloat(item.expenses),
  })) : [];

  const inventoryStockData = inventory ? inventory.map(item => ({
    name: item.product_name,
    Quantity: item.quantity,
  })).slice(0, 5) : [];

  const cloudProviderData = cloudResources ? Object.entries(
    cloudResources.reduce((acc, curr) => {
      acc[curr.provider] = (acc[curr.provider] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value })) : [];

  return (
    <Box>
      {/* Header section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 850 }}>
          Welcome back, {user?.fullname || 'User'}!
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Role: <strong>{user?.role}</strong> — Console overview for Cloudwear Enterprise Operations
        </Typography>
      </Box>

      {/* Summary Widgets Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* Total Customers */}
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Total Customers"
            value={totalCustomers}
            icon={<CustomersIcon />}
            color="primary"
            onClick={() => navigate('/crm')}
            allowedRoles={['Sales Manager']}
            userRole={role}
          />
        </Grid>

        {/* Total Warehouses / Products */}
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Products Stock"
            value={totalProducts !== null ? `${totalProducts} units` : null}
            subtitle={totalWarehouses !== null ? `${totalWarehouses} Warehouses` : ''}
            icon={<ProductsIcon />}
            color="success"
            onClick={() => navigate('/wms')}
            allowedRoles={['Warehouse Manager']}
            userRole={role}
          />
        </Grid>

        {/* Cloud & Migration */}
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Migration Progress"
            value={migrationProgressAvg !== null ? `${migrationProgressAvg}%` : null}
            subtitle={activeCloud !== null ? `${activeCloud} Active Cloud Hosts` : ''}
            icon={<MigrationIcon />}
            color="secondary"
            onClick={() => navigate('/migration')}
            allowedRoles={['Network Engineer']}
            userRole={role}
          />
        </Grid>

        {/* Network & Devices */}
        <Grid item xs={12} sm={6} md={3}>
          <SummaryCard
            title="Network Devices"
            value={onlineDevicesCount !== null ? `${onlineDevicesCount} / ${totalDevicesCount} Online` : null}
            subtitle="Device Health Monitor"
            icon={<NetworkIcon />}
            color="warning"
            onClick={() => navigate('/network')}
            allowedRoles={['Network Engineer']}
            userRole={role}
          />
        </Grid>
      </Grid>

      {/* Main Charts area */}
      <Grid container spacing={3}>
        {/* Financial Budget Chart */}
        <Grid item xs={12} md={7}>
          <Card sx={{ height: 420, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    ERP Budget vs Expenses
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Budget and expenditure metrics per corporate department
                  </Typography>
                </Box>
                {hasAccess(['Finance Manager']) && monthlyRevenue !== null && (
                  <ChipLabel label={`Revenue Balance: $${monthlyRevenue.toLocaleString()}`} color="success" />
                )}
              </Box>

              {hasAccess(['Finance Manager']) ? (
                erpChartData.length > 0 ? (
                  <Box sx={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={erpChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="name" stroke="#888888" fontSize={12} />
                        <YAxis stroke="#888888" fontSize={12} />
                        <ChartTooltip cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }} />
                        <Legend />
                        <Bar dataKey="Budget" fill="#6366f1" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <NoDataLabel />
                )
              ) : (
                <RestrictedCover roleRequired="Finance Manager" />
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Cloud provider pie chart */}
        <Grid item xs={12} md={5}>
          <Card sx={{ height: 420, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 0.5 }}>
                Cloud Resources Providers
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mb: 2 }}>
                Distribution of systems across cloud services
              </Typography>

              {hasAccess(['Network Engineer']) ? (
                cloudProviderData.length > 0 ? (
                  <Box sx={{ width: '100%', height: 280, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={cloudProviderData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {cloudProviderData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <ChartTooltip />
                        <Legend verticalAlign="bottom" height={36} />
                      </PieChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <NoDataLabel />
                )
              ) : (
                <RestrictedCover roleRequired="Network Engineer" />
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* WMS Inventory Levels Chart */}
        <Grid item xs={12}>
          <Card sx={{ height: 380, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    WMS Inventory Quantities (Top Products)
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Quantity charts for critical wear categories stored in warehouses
                  </Typography>
                </Box>
                {hasAccess(['Warehouse Manager']) && (
                  <Button variant="outlined" onClick={() => navigate('/wms')} endIcon={<ArrowForwardIcon />}>
                    Manage Warehouse
                  </Button>
                )}
              </Box>

              {hasAccess(['Warehouse Manager']) ? (
                inventoryStockData.length > 0 ? (
                  <Box sx={{ width: '100%', height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={inventoryStockData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorStock" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                        <XAxis dataKey="name" stroke="#888888" fontSize={12} />
                        <YAxis stroke="#888888" fontSize={12} />
                        <ChartTooltip />
                        <Area type="monotone" dataKey="Quantity" stroke="#10b981" fillOpacity={1} fill="url(#colorStock)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </Box>
                ) : (
                  <NoDataLabel />
                )
              ) : (
                <RestrictedCover roleRequired="Warehouse Manager" />
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

// Sub-Component: Summary Card
const SummaryCard = ({ title, value, subtitle, icon, color, onClick, allowedRoles, userRole }) => {
  const isAllowed = allowedRoles.includes(userRole) || userRole === 'Admin';
  
  return (
    <Card 
      onClick={isAllowed ? onClick : undefined}
      sx={{ 
        position: 'relative', 
        cursor: isAllowed ? 'pointer' : 'default',
        transition: 'transform 0.2s ease',
        '&:hover': isAllowed ? {
          transform: 'translateY(-3px)',
        } : {},
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600, uppercase: true }}>
            {title}
          </Typography>
          <Avatar sx={{ bgcolor: `${color}.main`, color: '#fff', width: 44, height: 44 }}>
            {isAllowed ? icon : <LockIcon sx={{ fontSize: 20 }} />}
          </Avatar>
        </Box>

        {isAllowed ? (
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 800 }}>
              {value !== null ? value : 'Loading...'}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
        ) : (
          <Box sx={{ mt: 1.5 }}>
            <Typography variant="body2" color="error.main" sx={{ fontWeight: 600 }}>
              Access Locked
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Requires {allowedRoles.join(', ')} privileges
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

// Sub-Component: Restricted View Placeholders
const RestrictedCover = ({ roleRequired }) => (
  <Box 
    sx={{ 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      flexGrow: 1, 
      minHeight: 200,
      bgcolor: 'rgba(0, 0, 0, 0.02)',
      borderRadius: 2,
      border: '1px dashed',
      borderColor: 'divider',
      p: 3,
      textAlign: 'center'
    }}
  >
    <LockIcon color="disabled" sx={{ fontSize: 40, mb: 1 }} />
    <Typography variant="subtitle1" sx={{ fontWeight: 700 }} color="text.secondary">
      Widget Restricted
    </Typography>
    <Typography variant="caption" color="text.secondary" sx={{ maxWidth: 300, display: 'block' }}>
      Accessing this panel requires <strong>{roleRequired}</strong> role clearance.
    </Typography>
  </Box>
);

const NoDataLabel = () => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexGrow: 1, minHeight: 200 }}>
    <Typography color="text.secondary">No records found. Seed database to populate charts.</Typography>
  </Box>
);

const ChipLabel = ({ label, color }) => (
  <Box 
    sx={{ 
      px: 1.5, 
      py: 0.5, 
      borderRadius: 10, 
      fontSize: '0.8rem', 
      fontWeight: 600, 
      bgcolor: `${color}.main`, 
      color: '#fff' 
    }}
  >
    {label}
  </Box>
);

export default Dashboard;
