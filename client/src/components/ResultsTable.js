import React, { useState } from 'react';
import {
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  Typography,
  Box,
  Chip,
  Button,
  IconButton,
  Collapse,
  Alert,
  ButtonGroup,
} from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TableChartIcon from '@mui/icons-material/TableChart';
import { exportAPI } from '../api/client';

function LienRow({ lien }) {
  return (
    <TableRow>
      <TableCell>{lien.lien_type}</TableCell>
      <TableCell>${lien.amount ? lien.amount.toFixed(2) : 'N/A'}</TableCell>
      <TableCell>{lien.recording_date}</TableCell>
      <TableCell>{lien.document_number}</TableCell>
      <TableCell>{lien.grantor}</TableCell>
      <TableCell>{lien.grantee}</TableCell>
      <TableCell>
        <Chip
          label={lien.status.toUpperCase()}
          color={lien.status === 'open' ? 'error' : 'success'}
          size="small"
        />
      </TableCell>
    </TableRow>
  );
}

function PropertyRow({ property }) {
  const [open, setOpen] = useState(false);
  const totalLienAmount = property.liens.reduce((sum, lien) => sum + (lien.amount || 0), 0);
  const openLiens = property.liens.filter(l => l.status === 'open').length;

  return (
    <>
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          <IconButton size="small" onClick={() => setOpen(!open)}>
            {open ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}
          </IconButton>
        </TableCell>
        <TableCell>{property.parcel_number}</TableCell>
        <TableCell>{property.address}</TableCell>
        <TableCell>{property.city}, {property.state}</TableCell>
        <TableCell>{property.county}</TableCell>
        <TableCell>{property.owner_name}</TableCell>
        <TableCell>
          <Chip
            label={`${property.liens.length} lien(s)`}
            color={openLiens > 0 ? 'warning' : 'default'}
            size="small"
          />
        </TableCell>
        <TableCell>${totalLienAmount.toFixed(2)}</TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={8}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              <Typography variant="h6" gutterBottom component="div">
                Liens & Encumbrances
              </Typography>
              {property.liens.length === 0 ? (
                <Alert severity="info">No liens or encumbrances found</Alert>
              ) : (
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Type</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Recording Date</TableCell>
                      <TableCell>Document #</TableCell>
                      <TableCell>Grantor</TableCell>
                      <TableCell>Grantee</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {property.liens.map((lien, index) => (
                      <LienRow key={index} lien={lien} />
                    ))}
                  </TableBody>
                </Table>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

function ResultsTable({ results }) {
  const [orderBy, setOrderBy] = useState('parcel_number');
  const [order, setOrder] = useState('asc');
  const [exporting, setExporting] = useState(false);

  if (!results || !results.properties || results.properties.length === 0) {
    return (
      <Paper elevation={3} sx={{ p: 4 }}>
        <Alert severity="info">
          No results found. Try a different search query or check your spelling.
        </Alert>
      </Paper>
    );
  }

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };

  const sortedProperties = [...results.properties].sort((a, b) => {
    let aValue = a[orderBy];
    let bValue = b[orderBy];

    if (orderBy === 'liens') {
      aValue = a.liens.length;
      bValue = b.liens.length;
    }

    if (aValue < bValue) return order === 'asc' ? -1 : 1;
    if (aValue > bValue) return order === 'asc' ? 1 : -1;
    return 0;
  });

  const handleExport = async (format) => {
    setExporting(true);
    const propertyIds = results.properties.map(p => p.id);

    try {
      let response;
      let filename;

      if (format === 'excel') {
        response = await exportAPI.toExcel(propertyIds);
        filename = `lien-report-${Date.now()}.xlsx`;
      } else if (format === 'pdf') {
        response = await exportAPI.toPDF(propertyIds);
        filename = `lien-report-${Date.now()}.pdf`;
      }

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      alert('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <Paper elevation={3}>
      <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h6">
          Search Results ({results.properties.length} propert{results.properties.length === 1 ? 'y' : 'ies'})
        </Typography>
        <ButtonGroup variant="contained" disabled={exporting}>
          <Button
            startIcon={<PictureAsPdfIcon />}
            onClick={() => handleExport('pdf')}
          >
            Export PDF
          </Button>
          <Button
            startIcon={<TableChartIcon />}
            onClick={() => handleExport('excel')}
          >
            Export Excel
          </Button>
        </ButtonGroup>
      </Box>

      <TableContainer>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell />
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'parcel_number'}
                  direction={orderBy === 'parcel_number' ? order : 'asc'}
                  onClick={() => handleSort('parcel_number')}
                >
                  Parcel Number
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'address'}
                  direction={orderBy === 'address' ? order : 'asc'}
                  onClick={() => handleSort('address')}
                >
                  Address
                </TableSortLabel>
              </TableCell>
              <TableCell>City/State</TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'county'}
                  direction={orderBy === 'county' ? order : 'asc'}
                  onClick={() => handleSort('county')}
                >
                  County
                </TableSortLabel>
              </TableCell>
              <TableCell>
                <TableSortLabel
                  active={orderBy === 'owner_name'}
                  direction={orderBy === 'owner_name' ? order : 'asc'}
                  onClick={() => handleSort('owner_name')}
                >
                  Owner
                </TableSortLabel>
              </TableCell>
              <TableCell>Liens</TableCell>
              <TableCell>Total Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {sortedProperties.map((property) => (
              <PropertyRow key={property.id} property={property} />
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Paper>
  );
}

export default ResultsTable;

