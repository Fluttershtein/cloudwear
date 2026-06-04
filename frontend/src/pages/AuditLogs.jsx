import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  InputAdornment,
  Alert,
  LinearProgress,
  Stack,
  Card,
  CardContent,
} from '@mui/material';
import {
  Search as SearchIcon,
  History as HistoryIcon,
} from '@mui/icons-material';
import { api } from '../context/AuthContext';

const AuditLogs = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // Query Audit Logs List
  const { data: logs, isLoading: isLogsLoading, error: logsError } = useQuery({
    queryKey: ['audit-logs'],
    queryFn: () => api.get('/api/audit').then((res) => res.data.data),
  });

  // Filter logs by search query (checks user fullname, email, or action string)
  const filteredLogs = logs
    ? logs.filter((log) => {
        const actionMatch = log.action.toLowerCase().includes(searchQuery.toLowerCase());
        const nameMatch = log.fullname ? log.fullname.toLowerCase().includes(searchQuery.toLowerCase()) : false;
        const emailMatch = log.email ? log.email.toLowerCase().includes(searchQuery.toLowerCase()) : false;
        return actionMatch || nameMatch || emailMatch;
      })
    : [];

  if (isLogsLoading) return <LinearProgress color="primary" />;

  return (
    <Box>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ fontWeight: 700 }}>
          Corporate Security Audit Trail
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Immutable history logs mapping system interactions, database adjustments, and authorization activities
        </Typography>
      </Box>

      {logsError && <Alert severity="error" sx={{ mb: 3 }}>{logsError.message}</Alert>}

      {/* Filter and stats row */}
      <Card sx={{ mb: 4 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2.5} alignItems="center" justifyContent="space-between">
            <TextField
              sx={{ maxWidth: 450, width: '100%' }}
              size="small"
              placeholder="Search by action, email, operator name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 650 }}>
              Total logs indexed: <span style={{ color: '#4f46e5' }}>{filteredLogs.length}</span>
            </Typography>
          </Stack>
        </CardContent>
      </Card>

      {/* Audit logs listing table */}
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Log ID</TableCell>
              <TableCell>Action Description</TableCell>
              <TableCell>Operator Profile</TableCell>
              <TableCell>Timestamp</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredLogs.length > 0 ? (
              filteredLogs.map((log) => (
                <TableRow key={log.id} sx={{ '&:hover': { bgcolor: 'action.hover' } }}>
                  <TableCell sx={{ fontFamily: 'monospace', fontWeight: 650 }}>#{log.id}</TableCell>
                  <TableCell sx={{ fontWeight: 550, color: 'text.primary' }}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <HistoryIcon fontSize="inherit" color="action" />
                      <Typography variant="body2">{log.action}</Typography>
                    </Stack>
                  </TableCell>
                  <TableCell>
                    {log.fullname ? (
                      <Box>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>{log.fullname}</Typography>
                        <Typography variant="caption" color="text.secondary">{log.email} ({log.role})</Typography>
                      </Box>
                    ) : (
                      <Typography variant="body2" color="text.secondary" italic>System Agent</Typography>
                    )}
                  </TableCell>
                  <TableCell sx={{ fontSize: '0.82rem' }}>
                    {new Date(log.timestamp).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  No log entries matched your keywords.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
};

export default AuditLogs;
