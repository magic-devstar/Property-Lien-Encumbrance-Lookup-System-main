import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Alert,
  Switch,
  FormControlLabel,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import { adminAPI } from '../../api/client';

function ApiConfigurations() {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingConfig, setEditingConfig] = useState({
    api_name: '',
    api_key: '',
    api_url: '',
    is_active: 1,
  });

  useEffect(() => {
    loadConfigs();
  }, []);

  const loadConfigs = async () => {
    try {
      const response = await adminAPI.getApiConfigs();
      setConfigs(response.data.configs);
      setError('');
    } catch (err) {
      setError('Failed to load API configurations');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      await adminAPI.saveApiConfig(editingConfig);
      setSuccess('Configuration saved successfully');
      setTimeout(() => setSuccess(''), 3000);
      loadConfigs();
      setEditingConfig({
        api_name: '',
        api_key: '',
        api_url: '',
        is_active: 1,
      });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save configuration');
    }
  };

  if (loading) return <Box>Loading...</Box>;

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

      <Alert severity="info" sx={{ mb: 3 }}>
        Configure your data source API keys here. These will be used to fetch real-time lien
        and property data. Popular providers: DataTree, Estated, County Records APIs.
      </Alert>

      <Box sx={{ mb: 3, p: 2, border: '1px solid #ddd', borderRadius: 1 }}>
        <h3>Add/Update API Configuration</h3>
        <TextField
          margin="dense"
          label="API Name (e.g., DataTree, Estated)"
          fullWidth
          value={editingConfig.api_name}
          onChange={(e) =>
            setEditingConfig({ ...editingConfig, api_name: e.target.value })
          }
          sx={{ mb: 2 }}
        />
        <TextField
          margin="dense"
          label="API Key"
          fullWidth
          type="password"
          value={editingConfig.api_key}
          onChange={(e) =>
            setEditingConfig({ ...editingConfig, api_key: e.target.value })
          }
          sx={{ mb: 2 }}
        />
        <TextField
          margin="dense"
          label="API URL"
          fullWidth
          value={editingConfig.api_url}
          onChange={(e) =>
            setEditingConfig({ ...editingConfig, api_url: e.target.value })
          }
          sx={{ mb: 2 }}
        />
        <FormControlLabel
          control={
            <Switch
              checked={editingConfig.is_active === 1}
              onChange={(e) =>
                setEditingConfig({
                  ...editingConfig,
                  is_active: e.target.checked ? 1 : 0,
                })
              }
            />
          }
          label="Active"
        />
        <Box sx={{ mt: 2 }}>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
          >
            Save Configuration
          </Button>
        </Box>
      </Box>

      {configs.length > 0 && (
        <TableContainer>
          <h3>Existing Configurations</h3>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>API Name</TableCell>
                <TableCell>API URL</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Updated</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {configs.map((config) => (
                <TableRow key={config.id}>
                  <TableCell>{config.api_name}</TableCell>
                  <TableCell>{config.api_url || 'Not configured'}</TableCell>
                  <TableCell>
                    {config.is_active ? (
                      <span style={{ color: 'green' }}>Active</span>
                    ) : (
                      <span style={{ color: 'red' }}>Inactive</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {new Date(config.updated_at).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default ApiConfigurations;

