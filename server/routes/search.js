const express = require('express');
const Fuse = require('fuse.js');
const { db } = require('../database/init');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Universal search endpoint with fuzzy matching
router.post('/query', authenticateToken, (req, res) => {
  const { searchValue, searchType } = req.body;

  if (!searchValue) {
    return res.status(400).json({ error: 'Search value is required' });
  }

  // Log the search
  db.run(
    'INSERT INTO search_logs (user_id, search_type, search_value) VALUES (?, ?, ?)',
    [req.user.id, searchType || 'auto', searchValue]
  );

  // Build query based on search type or auto-detect
  let query;
  let params;

  if (searchType === 'parcel') {
    query = 'SELECT * FROM properties WHERE parcel_number LIKE ?';
    params = [`%${searchValue}%`];
  } else if (searchType === 'address') {
    query = 'SELECT * FROM properties WHERE address LIKE ? OR city LIKE ?';
    params = [`%${searchValue}%`, `%${searchValue}%`];
  } else if (searchType === 'owner') {
    query = 'SELECT * FROM properties WHERE owner_name LIKE ?';
    params = [`%${searchValue}%`];
  } else {
    // Auto-detect: search all fields
    query = `SELECT * FROM properties 
             WHERE parcel_number LIKE ? 
             OR address LIKE ? 
             OR owner_name LIKE ? 
             OR city LIKE ?`;
    params = [`%${searchValue}%`, `%${searchValue}%`, `%${searchValue}%`, `%${searchValue}%`];
  }

  db.all(query, params, (err, properties) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!properties || properties.length === 0) {
      // Try fuzzy search as fallback
      db.all('SELECT * FROM properties', [], (err, allProperties) => {
        if (err) {
          return res.status(500).json({ error: 'Database error' });
        }

        const fuse = new Fuse(allProperties, {
          keys: ['parcel_number', 'address', 'owner_name', 'city'],
          threshold: 0.4
        });

        const fuzzyResults = fuse.search(searchValue);
        const foundProperties = fuzzyResults.map(result => result.item);

        if (foundProperties.length === 0) {
          return res.json({ properties: [], liens: [], message: 'No results found' });
        }

        fetchLiensForProperties(foundProperties, res);
      });
    } else {
      fetchLiensForProperties(properties, res);
    }
  });
});

// Helper function to fetch liens for properties
const fetchLiensForProperties = (properties, res) => {
  const propertyIds = properties.map(p => p.id);
  const placeholders = propertyIds.map(() => '?').join(',');

  db.all(
    `SELECT * FROM liens WHERE property_id IN (${placeholders}) ORDER BY priority, recording_date DESC`,
    propertyIds,
    (err, liens) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      // Update search log with results count
      const results = properties.map(property => ({
        ...property,
        liens: liens.filter(lien => lien.property_id === property.id)
      }));

      res.json({ properties: results, totalLiens: liens.length });
    }
  );
};

// Get property details by ID
router.get('/property/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.get('SELECT * FROM properties WHERE id = ?', [id], (err, property) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    db.all('SELECT * FROM liens WHERE property_id = ? ORDER BY priority, recording_date DESC', [id], (err, liens) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      res.json({ property, liens });
    });
  });
});

// Get search statistics
router.get('/stats', authenticateToken, (req, res) => {
  db.all(
    'SELECT search_type, COUNT(*) as count FROM search_logs WHERE user_id = ? GROUP BY search_type',
    [req.user.id],
    (err, stats) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json({ stats });
    }
  );
});

module.exports = router;

