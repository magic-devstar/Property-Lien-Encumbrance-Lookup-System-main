import React, { useState } from 'react';
import {
  Box,
  Button,
  Alert,
  Typography,
  Paper,
} from '@mui/material';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import { adminAPI } from '../../api/client';

function SystemLogs({ onStatsUpdate }) {
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleClearLogs = async () => {
    if (
      window.confirm(
        'Are you sure you want to clear all search logs? This action cannot be undone.'
      )
    ) {
      try {
        const response = await adminAPI.clearLogs();
        setSuccess(
          `Successfully cleared ${response.data.deletedCount} log entries.`
        );
        setError('');
        onStatsUpdate();
        setTimeout(() => setSuccess(''), 5000);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to clear logs');
      }
    }
  };

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}
      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>
          {success}
        </Alert>
      )}

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" gutterBottom>
          System Log Management
        </Typography>
        <Typography variant="body2" color="text.secondary" paragraph>
          Search logs are stored to track system usage and help with analytics.
          You can clear old logs to free up database space and maintain privacy.
        </Typography>

        <Alert severity="warning" sx={{ mb: 2 }}>
          Warning: Clearing logs is permanent and cannot be undone. This will remove all
          search history from the database.
        </Alert>

        <Button
          variant="contained"
          color="error"
          startIcon={<DeleteSweepIcon />}
          onClick={handleClearLogs}
        >
          Clear All Search Logs
        </Button>
      </Paper>

      <Paper sx={{ p: 3, mt: 3 }}>
        <Typography variant="h6" gutterBottom>
          Future Features
        </Typography>
        <Typography variant="body2" color="text.secondary">
          • View detailed search history with timestamps
          <br />
          • Export logs to CSV for analysis
          <br />
          • Set automatic log archival schedules
          <br />
          • Monitor API usage and rate limits
          <br />
          • Error tracking and system health monitoring
        </Typography>
      </Paper>
    </Box>
  );
}

export default SystemLogs;

