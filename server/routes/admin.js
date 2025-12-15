const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../database/init');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(requireAdmin);

// Get all users
router.get('/users', (req, res) => {
  db.all('SELECT id, username, email, role, created_at FROM users', [], (err, users) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ users });
  });
});

// Create user
router.post('/users', (req, res) => {
  const { username, email, password, role } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  db.run(
    'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
    [username, email, hashedPassword, role || 'user'],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ error: 'Username or email already exists' });
        }
        return res.status(500).json({ error: 'Database error' });
      }

      res.status(201).json({ message: 'User created successfully', userId: this.lastID });
    }
  );
});

// Delete user
router.delete('/users/:id', (req, res) => {
  const { id } = req.params;

  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ error: 'Cannot delete your own account' });
  }

  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  });
});

// Get API configurations
router.get('/api-configs', (req, res) => {
  db.all('SELECT * FROM api_configs', [], (err, configs) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ configs });
  });
});

// Save/Update API configuration
router.post('/api-configs', (req, res) => {
  const { api_name, api_key, api_url, is_active } = req.body;

  if (!api_name) {
    return res.status(400).json({ error: 'API name is required' });
  }

  db.get('SELECT * FROM api_configs WHERE api_name = ?', [api_name], (err, existing) => {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }

    if (existing) {
      // Update existing
      db.run(
        'UPDATE api_configs SET api_key = ?, api_url = ?, is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE api_name = ?',
        [api_key, api_url, is_active !== undefined ? is_active : 1, api_name],
        (err) => {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          res.json({ message: 'API configuration updated successfully' });
        }
      );
    } else {
      // Insert new
      db.run(
        'INSERT INTO api_configs (api_name, api_key, api_url, is_active) VALUES (?, ?, ?, ?)',
        [api_name, api_key, api_url, is_active !== undefined ? is_active : 1],
        function(err) {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          res.status(201).json({ message: 'API configuration created successfully', configId: this.lastID });
        }
      );
    }
  });
});

// Get system statistics
router.get('/stats', (req, res) => {
  const stats = {};

  db.get('SELECT COUNT(*) as count FROM users', [], (err, userCount) => {
    if (err) return res.status(500).json({ error: 'Database error' });
    stats.totalUsers = userCount.count;

    db.get('SELECT COUNT(*) as count FROM properties', [], (err, propertyCount) => {
      if (err) return res.status(500).json({ error: 'Database error' });
      stats.totalProperties = propertyCount.count;

      db.get('SELECT COUNT(*) as count FROM liens', [], (err, lienCount) => {
        if (err) return res.status(500).json({ error: 'Database error' });
        stats.totalLiens = lienCount.count;

        db.get('SELECT COUNT(*) as count FROM search_logs', [], (err, searchCount) => {
          if (err) return res.status(500).json({ error: 'Database error' });
          stats.totalSearches = searchCount.count;

          db.get('SELECT COUNT(*) as count FROM search_logs WHERE DATE(search_date) = DATE("now")', [], (err, todaySearches) => {
            if (err) return res.status(500).json({ error: 'Database error' });
            stats.searchesToday = todaySearches.count;

            res.json({ stats });
          });
        });
      });
    });
  });
});

// Clear search logs
router.delete('/logs', (req, res) => {
  db.run('DELETE FROM search_logs', [], function(err) {
    if (err) {
      return res.status(500).json({ error: 'Database error' });
    }
    res.json({ message: 'Search logs cleared successfully', deletedCount: this.changes });
  });
});

module.exports = router;

