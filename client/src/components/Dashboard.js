import React, { useState } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Paper,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { useNavigate } from 'react-router-dom';
import SearchForm from './SearchForm';
import ResultsTable from './ResultsTable';

function Dashboard({ user, onLogout }) {
  const [searchResults, setSearchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSearchComplete = (results) => {
    setSearchResults(results);
    setLoading(false);
  };

  const handleSearchStart = () => {
    setLoading(true);
  };

  return (
    <Box>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Property Lien & Encumbrance Lookup
          </Typography>
          <Typography variant="body2" sx={{ mr: 2 }}>
            {user.username} ({user.role})
          </Typography>
          {user.role === 'admin' && (
            <Button
              color="inherit"
              startIcon={<AdminPanelSettingsIcon />}
              onClick={() => navigate('/admin')}
              sx={{ mr: 2 }}
            >
              Admin Panel
            </Button>
          )}
          <Button
            color="inherit"
            startIcon={<LogoutIcon />}
            onClick={onLogout}
          >
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
          <Typography variant="h5" gutterBottom fontWeight="bold">
            Search Properties
          </Typography>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Search by parcel number, address, or owner name. The system supports fuzzy matching for spelling variations.
          </Typography>
          <SearchForm
            onSearchStart={handleSearchStart}
            onSearchComplete={handleSearchComplete}
          />
        </Paper>

        {loading && (
          <Paper elevation={3} sx={{ p: 4, textAlign: 'center' }}>
            <Typography variant="h6">Searching...</Typography>
          </Paper>
        )}

        {searchResults && !loading && (
          <ResultsTable results={searchResults} />
        )}
      </Container>
    </Box>
  );
}

export default Dashboard;

