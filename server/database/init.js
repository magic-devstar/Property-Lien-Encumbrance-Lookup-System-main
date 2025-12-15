const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../database.sqlite');
const db = new sqlite3.Database(dbPath);

const initialize = () => {
  db.serialize(() => {
    // Users table
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'user',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Properties table
    db.run(`
      CREATE TABLE IF NOT EXISTS properties (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        parcel_number TEXT UNIQUE NOT NULL,
        address TEXT NOT NULL,
        city TEXT,
        state TEXT,
        zip_code TEXT,
        county TEXT,
        owner_name TEXT,
        property_type TEXT,
        legal_description TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Liens table
    db.run(`
      CREATE TABLE IF NOT EXISTS liens (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        property_id INTEGER NOT NULL,
        lien_type TEXT NOT NULL,
        amount REAL,
        recording_date TEXT,
        document_number TEXT,
        grantor TEXT,
        grantee TEXT,
        status TEXT DEFAULT 'open',
        priority INTEGER,
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (property_id) REFERENCES properties(id)
      )
    `);

    // Search logs table
    db.run(`
      CREATE TABLE IF NOT EXISTS search_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        search_type TEXT,
        search_value TEXT,
        results_count INTEGER,
        search_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      )
    `);

    // API configurations table
    db.run(`
      CREATE TABLE IF NOT EXISTS api_configs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        api_name TEXT UNIQUE NOT NULL,
        api_key TEXT,
        api_url TEXT,
        is_active INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create default admin user
    db.get("SELECT * FROM users WHERE username = 'admin'", (err, row) => {
      if (!row) {
        const hashedPassword = bcrypt.hashSync('admin123', 10);
        db.run(
          "INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)",
          ['admin', 'admin@realestate.local', hashedPassword, 'admin'],
          (err) => {
            if (!err) {
              console.log('✅ Default admin user created (username: admin, password: admin123)');
            }
          }
        );
      }
    });

    // Insert mock property data
    insertMockData();
  });
};

const insertMockData = () => {
  const mockProperties = [
    {
      parcel: '123-456-789',
      address: '123 Main Street',
      city: 'Orlando',
      state: 'FL',
      zip: '32801',
      county: 'Orange',
      owner: 'John Smith',
      type: 'Residential'
    },
    {
      parcel: '234-567-890',
      address: '456 Oak Avenue',
      city: 'Tampa',
      state: 'FL',
      zip: '33602',
      county: 'Hillsborough',
      owner: 'Jane Doe',
      type: 'Commercial'
    },
    {
      parcel: '345-678-901',
      address: '789 Pine Boulevard',
      city: 'Miami',
      state: 'FL',
      zip: '33101',
      county: 'Miami-Dade',
      owner: 'Robert Johnson',
      type: 'Residential'
    },
    {
      parcel: '456-789-012',
      address: '321 Elm Street',
      city: 'Jacksonville',
      state: 'FL',
      zip: '32202',
      county: 'Duval',
      owner: 'Mary Williams',
      type: 'Multi-Family'
    },
    {
      parcel: '567-890-123',
      address: '654 Maple Drive',
      city: 'Indianapolis',
      state: 'IN',
      zip: '46201',
      county: 'Marion',
      owner: 'Michael Brown',
      type: 'Residential'
    }
  ];

  mockProperties.forEach((prop) => {
    db.get("SELECT * FROM properties WHERE parcel_number = ?", [prop.parcel], (err, row) => {
      if (!row) {
        db.run(
          `INSERT INTO properties (parcel_number, address, city, state, zip_code, county, owner_name, property_type, legal_description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [prop.parcel, prop.address, prop.city, prop.state, prop.zip, prop.county, prop.owner, prop.type, `Lot in ${prop.county} County`],
          function(err) {
            if (!err && this.lastID) {
              // Add mock liens for each property
              const liens = [
                {
                  type: 'Tax Lien',
                  amount: Math.random() * 10000 + 5000,
                  date: '2023-01-15',
                  doc: `TL-${Math.floor(Math.random() * 100000)}`,
                  grantor: prop.owner,
                  grantee: `${prop.county} County Tax Collector`,
                  status: 'open',
                  priority: 1
                },
                {
                  type: 'Mortgage',
                  amount: Math.random() * 200000 + 50000,
                  date: '2022-06-20',
                  doc: `MTG-${Math.floor(Math.random() * 100000)}`,
                  grantor: prop.owner,
                  grantee: 'First National Bank',
                  status: Math.random() > 0.5 ? 'open' : 'satisfied',
                  priority: 2
                }
              ];

              liens.forEach((lien) => {
                db.run(
                  `INSERT INTO liens (property_id, lien_type, amount, recording_date, document_number, grantor, grantee, status, priority)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                  [this.lastID, lien.type, lien.amount, lien.date, lien.doc, lien.grantor, lien.grantee, lien.status, lien.priority]
                );
              });
            }
          }
        );
      }
    });
  });
};

module.exports = { db, initialize };

