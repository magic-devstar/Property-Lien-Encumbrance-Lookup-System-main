# API Integration Guide

## Overview

This guide explains how to integrate real property data APIs into the system. Currently, the application uses mock data. Follow these steps to connect real data sources.

---

## 🏗️ Architecture

The system uses an **Adapter Pattern** for API integration:

```
User Search Request
    ↓
Search Controller (routes/search.js)
    ↓
Data Adapter (adapters/[provider].js)
    ↓
External API (DataTree, Estated, County, etc.)
    ↓
Data Normalizer
    ↓
Database Storage
    ↓
Response to User
```

---

## 🔌 Step 1: Add API Credentials

### Via Admin Panel (Recommended)

1. Login as admin
2. Go to Admin Panel → API Configurations
3. Click "Add/Update API Configuration"
4. Enter:
   - **API Name**: e.g., "DataTree"
   - **API Key**: Your provider's API key
   - **API URL**: Base endpoint URL
   - **Active**: Toggle ON
5. Click "Save Configuration"

### Via Database (Alternative)

```sql
INSERT INTO api_configs (api_name, api_key, api_url, is_active)
VALUES ('DataTree', 'your-api-key-here', 'https://api.datatree.com/v1', 1);
```

---

## 📝 Step 2: Create an Adapter

Create a new file: `server/adapters/datatree.js`

### Example Adapter Template

```javascript
const axios = require('axios');
const { db } = require('../database/init');

class DataTreeAdapter {
  constructor(apiKey, apiUrl) {
    this.apiKey = apiKey;
    this.apiUrl = apiUrl;
    this.client = axios.create({
      baseURL: apiUrl,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  /**
   * Search by parcel number
   */
  async searchByParcel(parcelNumber) {
    try {
      const response = await this.client.get('/property/search', {
        params: { parcel: parcelNumber }
      });
      return this.normalizePropertyData(response.data);
    } catch (error) {
      console.error('DataTree API error:', error);
      throw new Error('Failed to fetch property data');
    }
  }

  /**
   * Search by address
   */
  async searchByAddress(address, city, state) {
    try {
      const response = await this.client.get('/property/search', {
        params: { address, city, state }
      });
      return this.normalizePropertyData(response.data);
    } catch (error) {
      console.error('DataTree API error:', error);
      throw new Error('Failed to fetch property data');
    }
  }

  /**
   * Search by owner name
   */
  async searchByOwner(ownerName) {
    try {
      const response = await this.client.get('/property/search', {
        params: { owner: ownerName }
      });
      return this.normalizePropertyData(response.data);
    } catch (error) {
      console.error('DataTree API error:', error);
      throw new Error('Failed to fetch property data');
    }
  }

  /**
   * Normalize API response to our database schema
   */
  normalizePropertyData(apiData) {
    // Transform external API format to our internal format
    return {
      parcel_number: apiData.parcelId || apiData.apn,
      address: apiData.situs_address || apiData.propertyAddress,
      city: apiData.city,
      state: apiData.state,
      zip_code: apiData.zipCode || apiData.zip,
      county: apiData.county,
      owner_name: apiData.owner || apiData.ownerName,
      property_type: apiData.propertyType,
      legal_description: apiData.legalDescription,
      liens: this.normalizeLiens(apiData.liens || [])
    };
  }

  /**
   * Normalize lien data
   */
  normalizeLiens(apiLiens) {
    return apiLiens.map(lien => ({
      lien_type: lien.type || lien.lienType,
      amount: parseFloat(lien.amount || 0),
      recording_date: lien.recordingDate || lien.filingDate,
      document_number: lien.documentNumber || lien.docNumber,
      grantor: lien.grantor || lien.debtor,
      grantee: lien.grantee || lien.creditor,
      status: lien.status === 'released' ? 'satisfied' : 'open',
      priority: lien.priority || 1,
      notes: lien.notes || ''
    }));
  }

  /**
   * Store property data in database
   */
  async storePropertyData(propertyData) {
    return new Promise((resolve, reject) => {
      db.run(
        `INSERT OR REPLACE INTO properties 
         (parcel_number, address, city, state, zip_code, county, owner_name, property_type, legal_description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          propertyData.parcel_number,
          propertyData.address,
          propertyData.city,
          propertyData.state,
          propertyData.zip_code,
          propertyData.county,
          propertyData.owner_name,
          propertyData.property_type,
          propertyData.legal_description
        ],
        function(err) {
          if (err) {
            reject(err);
          } else {
            // Store liens
            const propertyId = this.lastID;
            propertyData.liens.forEach(lien => {
              db.run(
                `INSERT INTO liens 
                 (property_id, lien_type, amount, recording_date, document_number, grantor, grantee, status, priority, notes)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [propertyId, lien.lien_type, lien.amount, lien.recording_date, lien.document_number, 
                 lien.grantor, lien.grantee, lien.status, lien.priority, lien.notes]
              );
            });
            resolve({ id: propertyId, ...propertyData });
          }
        }
      );
    });
  }
}

module.exports = DataTreeAdapter;
```

---

## 🔄 Step 3: Integrate Adapter into Search Route

Edit `server/routes/search.js`:

```javascript
const DataTreeAdapter = require('../adapters/datatree');
const { db } = require('../database/init');

// Load API configuration
function getApiAdapter() {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM api_configs WHERE api_name = ? AND is_active = 1', ['DataTree'], (err, config) => {
      if (err || !config) {
        resolve(null); // Fall back to mock data
      } else {
        resolve(new DataTreeAdapter(config.api_key, config.api_url));
      }
    });
  });
}

// Modified search endpoint
router.post('/query', authenticateToken, async (req, res) => {
  const { searchValue, searchType } = req.body;

  // Try to use real API first
  const adapter = await getApiAdapter();
  
  if (adapter) {
    try {
      let propertyData;
      
      if (searchType === 'parcel') {
        propertyData = await adapter.searchByParcel(searchValue);
      } else if (searchType === 'address') {
        const [address, city, state] = searchValue.split(',').map(s => s.trim());
        propertyData = await adapter.searchByAddress(address, city, state);
      } else if (searchType === 'owner') {
        propertyData = await adapter.searchByOwner(searchValue);
      }

      // Store in database
      const storedData = await adapter.storePropertyData(propertyData);
      
      return res.json({ properties: [storedData] });
    } catch (error) {
      console.error('API adapter error:', error);
      // Fall through to mock data
    }
  }

  // Original mock data logic continues here...
});
```

---

## 🔧 Supported API Providers

### DataTree
- **Base URL**: `https://api.datatree.com/v1`
- **Docs**: [datatree.com/developers](https://datatree.com/developers)
- **Authentication**: API Key in header

### Estated
- **Base URL**: `https://apis.estated.com/v4`
- **Docs**: [estated.com/developers](https://estated.com/developers)
- **Authentication**: API Token

### County Records (Example: Orange County, FL)
- **Base URL**: `https://or.occompt.com/recorder/web/`
- **Type**: Web scraping or custom portal
- **Authentication**: May require session cookies

---

## 📊 Data Mapping Reference

### Common Field Mappings

| Our Schema | DataTree | Estated | County Records |
|------------|----------|---------|----------------|
| parcel_number | parcelId | parcel_number | PARCEL_ID |
| address | situs_address | address.line | PropertyAddress |
| owner_name | owner | owner.name | OwnerName |
| lien_type | lienType | encumbrance.type | DocType |
| amount | amount | encumbrance.amount | LienAmount |

---

## ⚠️ Error Handling

### Rate Limiting

```javascript
class RateLimiter {
  constructor(maxRequests, perSeconds) {
    this.maxRequests = maxRequests;
    this.perSeconds = perSeconds;
    this.requests = [];
  }

  async waitIfNeeded() {
    const now = Date.now();
    this.requests = this.requests.filter(time => now - time < this.perSeconds * 1000);
    
    if (this.requests.length >= this.maxRequests) {
      const oldestRequest = this.requests[0];
      const waitTime = (oldestRequest + this.perSeconds * 1000) - now;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    
    this.requests.push(now);
  }
}

// Usage in adapter
this.rateLimiter = new RateLimiter(10, 60); // 10 requests per 60 seconds

async searchByParcel(parcelNumber) {
  await this.rateLimiter.waitIfNeeded();
  // ... make API call
}
```

### Retry Logic

```javascript
async retryRequest(fn, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
}
```

---

## 🧪 Testing Your Adapter

Create `server/adapters/__tests__/datatree.test.js`:

```javascript
const DataTreeAdapter = require('../datatree');

describe('DataTree Adapter', () => {
  let adapter;

  beforeAll(() => {
    adapter = new DataTreeAdapter('test-api-key', 'https://api-test.datatree.com/v1');
  });

  test('should search by parcel', async () => {
    const result = await adapter.searchByParcel('123-456-789');
    expect(result).toHaveProperty('parcel_number');
    expect(result).toHaveProperty('liens');
  });

  test('should normalize lien data', () => {
    const apiLiens = [
      { type: 'Tax Lien', amount: '5000.00', recordingDate: '2023-01-15' }
    ];
    const normalized = adapter.normalizeLiens(apiLiens);
    expect(normalized[0].lien_type).toBe('Tax Lien');
    expect(normalized[0].amount).toBe(5000);
  });
});
```

Run tests:
```bash
npm test
```

---

## 📈 Monitoring & Logging

Add logging to track API usage:

```javascript
// In adapter
async searchByParcel(parcelNumber) {
  const startTime = Date.now();
  try {
    const result = await this.client.get(/*...*/);
    this.logUsage('search_by_parcel', 'success', Date.now() - startTime);
    return result;
  } catch (error) {
    this.logUsage('search_by_parcel', 'error', Date.now() - startTime, error.message);
    throw error;
  }
}

logUsage(action, status, duration, errorMessage = null) {
  db.run(
    'INSERT INTO api_usage_logs (api_name, action, status, duration_ms, error_message, created_at) VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)',
    ['DataTree', action, status, duration, errorMessage]
  );
}
```

---

## ✅ Checklist

- [ ] API credentials obtained from provider
- [ ] API config saved in admin panel
- [ ] Adapter file created in `server/adapters/`
- [ ] Field mapping completed
- [ ] Search route modified to use adapter
- [ ] Error handling implemented
- [ ] Rate limiting added (if required)
- [ ] Testing completed
- [ ] Logging enabled
- [ ] Documentation updated

---

**Need help?** Check the provider's API documentation or contact their support team for integration assistance.

