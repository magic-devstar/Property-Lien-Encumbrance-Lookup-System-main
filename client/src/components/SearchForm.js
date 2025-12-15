import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Grid,
  Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { searchAPI } from '../api/client';

function SearchForm({ onSearchStart, onSearchComplete }) {
  const [searchValue, setSearchValue] = useState('');
  const [searchType, setSearchType] = useState('auto');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!searchValue.trim()) {
      setError('Please enter a search value');
      return;
    }

    onSearchStart();

    try {
      const response = await searchAPI.query({
        searchValue: searchValue.trim(),
        searchType: searchType === 'auto' ? undefined : searchType,
      });

      onSearchComplete(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Search failed. Please try again.');
      onSearchComplete(null);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Search Value"
            placeholder="Enter parcel number, address, or owner name"
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            variant="outlined"
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Search Type</InputLabel>
            <Select
              value={searchType}
              label="Search Type"
              onChange={(e) => setSearchType(e.target.value)}
            >
              <MenuItem value="auto">Auto-detect</MenuItem>
              <MenuItem value="parcel">Parcel Number</MenuItem>
              <MenuItem value="address">Address</MenuItem>
              <MenuItem value="owner">Owner Name</MenuItem>
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={3}>
          <Button
            type="submit"
            fullWidth
            variant="contained"
            size="large"
            startIcon={<SearchIcon />}
          >
            Search
          </Button>
        </Grid>
      </Grid>
    </Box>
  );
}

export default SearchForm;

