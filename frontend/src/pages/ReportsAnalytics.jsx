import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Grid,
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  LinearProgress,
  Stack,
  Divider,
} from '@mui/material';
import {
  Download as ExportIcon,
  BarChart as ReportIcon,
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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { api } from '../context/AuthContext';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444'];

const ReportsAnalytics = () => {
  // Query necessary resources
  const { data: erpRecords, isLoading: isErpLoading } = useQuery({
    queryKey: ['erp-records'],
    queryFn: () => api.get('/api/erp').then((res) => res.data.data),
  });

  const { data: migrations, isLoading: isMigLoading } = useQuery({
    queryKey: ['migration-projects'],
    queryFn: () => api.get('/api/migration').then((res) => res.data.data),
  });

  const { data: inventory, isLoading: isInvLoading } = useQuery({
    queryKey: ['inventory'],
    queryFn: () => api.get('/api/wms/inventory').then((res) => res.data.data),
  });

  // Export report as CSV file
  const handleExportCSV = () => {
    if (!erpRecords || !migrations || !inventory) return;

    let csvContent = 'data:text/csv;charset=utf-8,\n';
    csvContent += '--- ENTERPRISE FINANCIALS REGISTER ---\n';
    csvContent += 'Department,Budget Allocated,Expenses Recorded,Remaining Balance\n';
    erpRecords.forEach((r) => {
      const remaining = parseFloat(r.budget) - parseFloat(r.expenses);
      csvContent += `"${r.department_name}",${r.budget},${r.expenses},${remaining}\n`;
    });

    csvContent += '\n--- CLOUD MIGRATIONS REGISTRY ---\n';
    csvContent += 'Project,Source,Target,Progress,Status\n';
    migrations.forEach((m) => {
      csvContent += `"${m.project_name}","${m.source_system}","${m.target_cloud}",${m.progress_percentage}%,"${m.status}"\n`;
    });

    csvContent += '\n--- WAREHOUSE STOCK LEVEL CATALOG ---\n';
    csvContent += 'Product,Warehouse Location,Quantity,Stock Status\n';
    inventory.forEach((i) => {
      csvContent += `"${i.product_name}","${i.warehouse_name}",${i.quantity},"${i.stock_status}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `Cloudwear_Enterprise_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Compile calculations
  const totalBudget = erpRecords ? erpRecords.reduce((sum, r) => sum + parseFloat(r.budget), 0) : 0;
  const totalExpenses = erpRecords ? erpRecords.reduce((sum, r) => sum + parseFloat(r.expenses), 0) : 0;
  const financialHealth = totalBudget > 0 ? Math.round(((totalBudget - totalExpenses) / totalBudget) * 100) : 0;

  const totalMigProjects = migrations ? migrations.length : 0;
  const completedMigs = migrations ? migrations.filter((m) => m.status === 'Completed').length : 0;
  const migrationRate = totalMigProjects > 0 ? Math.round((completedMigs / totalMigProjects) * 100) : 0;

  const totalGarments = inventory ? inventory.reduce((sum, i) => sum + i.quantity, 0) : 0;
  const lowStockProductsCount = inventory ? inventory.filter((i) => i.stock_status === 'Low Stock' || i.stock_status === 'Critical').length : 0;

  // Chart structures
  const erpChartData = erpRecords
    ? erpRecords.map((r) => ({
        name: r.department_name,
        Budget: parseFloat(r.budget),
        Expenses: parseFloat(r.expenses),
      }))
    : [];

  const migChartData = migrations
    ? migrations.map((m) => ({
        name: m.project_name,
        Progress: m.progress_percentage,
      }))
    : [];

  const inventoryPieData = inventory
    ? Object.entries(
        inventory.reduce((acc, curr) => {
          acc[curr.stock_status] = (acc[curr.stock_status] || 0) + 1;
          return acc;
        }, {})
      ).map(([name, value]) => ({ name, value }))
    : [];

  if (isErpLoading || isMigLoading || isInvLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      {/* Header section */}
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 4 }}>
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Executive Reports & Operations Analytics
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Cross-department corporate summaries and audit analytics
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<ExportIcon />} onClick={handleExportCSV}>
          Download CSV Report
        </Button>
      </Grid>

      {/* Corporate KPIs Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">Corporate Budget Buffer Rate</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, mb: 1 }}>{financialHealth}% Left</Typography>
              <LinearProgress variant="determinate" value={financialHealth} color="success" sx={{ height: 6, borderRadius: 3 }} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">Completed Migrations Rate</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, mb: 1 }}>{migrationRate}% Done</Typography>
              <LinearProgress variant="determinate" value={migrationRate} color="primary" sx={{ height: 6, borderRadius: 3 }} />
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="subtitle2" color="text.secondary">Product Stock Level Alerts</Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, mt: 0.5, mb: 1 }}>{lowStockProductsCount} items</Typography>
              <LinearProgress variant="determinate" value={totalGarments > 0 ? Math.round(((totalGarments - lowStockProductsCount) / totalGarments) * 100) : 100} color="warning" sx={{ height: 6, borderRadius: 3 }} />
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Rich Analytics Charts */}
      <Grid container spacing={3}>
        {/* Financial allocations */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 380, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                ERP Budget Allocations and Outflows
              </Typography>
              {erpChartData.length > 0 ? (
                <Box sx={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={erpChartData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="name" stroke="#888888" fontSize={11} />
                      <YAxis stroke="#888888" fontSize={11} />
                      <ChartTooltip />
                      <Legend />
                      <Bar dataKey="Budget" fill="#6366f1" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Typography color="text.secondary">No data.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Migrations Timeline */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 380, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                Cloud Migration Project Progress Rate
              </Typography>
              {migChartData.length > 0 ? (
                <Box sx={{ width: '100%', height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={migChartData}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                      <XAxis dataKey="name" stroke="#888888" fontSize={11} />
                      <YAxis stroke="#888888" fontSize={11} />
                      <ChartTooltip />
                      <Legend />
                      <Line type="monotone" dataKey="Progress" stroke="#6366f1" strokeWidth={3} dot={{ r: 6 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Typography color="text.secondary">No data.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Inventory Stock health breakdown */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 380, display: 'flex', flexDirection: 'column' }}>
            <CardContent sx={{ flexGrow: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                Inventory Product Stock Status Health
              </Typography>
              {inventoryPieData.length > 0 ? (
                <Box sx={{ width: '100%', height: 250, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={inventoryPieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {inventoryPieData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              ) : (
                <Typography color="text.secondary">No data.</Typography>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Data summary stats list */}
        <Grid item xs={12} md={6}>
          <Card sx={{ height: 380 }}>
            <CardContent>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2.5 }}>
                General Enterprise Operations Audit
              </Typography>
              <TableContainer component={Paper} variant="outlined" sx={{ border: 'none' }}>
                <Table size="small">
                  <TableBody>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Total Department Budgets</TableCell>
                      <TableCell align="right">${totalBudget.toLocaleString()}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Total Department Expenditure</TableCell>
                      <TableCell align="right">${totalExpenses.toLocaleString()}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Available Capital Cash</TableCell>
                      <TableCell align="right" sx={{ color: 'success.main', fontWeight: 700 }}>
                        ${(totalBudget - totalExpenses).toLocaleString()}
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Cloud Migrations Target Count</TableCell>
                      <TableCell align="right">{totalMigProjects} projects</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600 }}>Garment Warehouses Stock Units</TableCell>
                      <TableCell align="right">{totalGarments.toLocaleString()} units</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default ReportsAnalytics;
