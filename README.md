# Property Lien & Encumbrance Lookup System

A full-stack web application for looking up recorded liens and encumbrances against properties by parcel number, street address, or owner name. Built with Node.js, Express, React, and SQLite.

## 🚀 Features

### Core Functionality
- **Universal Search**: Search by parcel number, address, or owner name
- **Fuzzy Matching**: Smart search with spelling variation tolerance
- **Real-time Results**: Instant display of property liens and encumbrances
- **Sortable Display**: Sort results by any column with one click
- **Detail View**: Expandable rows showing full lien details

### Export Capabilities
- **PDF Export**: Generate formatted PDF reports
- **Excel Export**: Download data as Excel spreadsheets
- **Batch Export**: Export multiple properties at once

### Admin Dashboard
- **User Management**: Create, view, and delete user accounts
- **API Configuration**: Manage data source API keys and endpoints
- **System Monitoring**: View statistics and clear search logs
- **Role-Based Access**: Admin and user roles with different permissions

## 📋 Prerequisites

- **Node.js** 18+ and npm
- **Docker** (optional, for containerized deployment)

## 🔧 Installation & Setup

### Option 1: Local Development

1. **Clone or navigate to the project directory**
```bash
cd "/home/koala/Workspace/Real Estate"
```

2. **Install backend dependencies**
```bash
npm install
```

3. **Install frontend dependencies**
```bash
cd client
npm install
cd ..
```

4. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration (optional for demo)
```

5. **Start the development servers**
```bash
npm run dev
```

This will start:
- Backend API on `http://localhost:5000`
- React frontend on `http://localhost:3000`

### Option 2: Docker Deployment

1. **Build and run with Docker Compose**
```bash
docker-compose up --build
```

2. **Access the application**
Open your browser to `http://localhost:5000`

The Docker setup runs a production build with both frontend and backend in one container.

## 🔑 Default Credentials

**Username:** `admin`  
**Password:** `admin123`

⚠️ **Important:** Change the default password immediately after first login in a production environment.

## 📊 Mock Data

The system comes pre-loaded with sample properties in Florida and Indiana counties for demonstration purposes:
- 5 sample properties
- Multiple liens per property (tax liens, mortgages, judgments)
- Realistic data structure

## 🎯 Usage Guide

### Searching for Properties

1. **Log in** with your credentials
2. **Enter search criteria**:
   - Parcel number (e.g., `123-456-789`)
   - Address (e.g., `123 Main Street`)
   - Owner name (e.g., `John Smith`)
3. **Select search type** (Auto-detect, Parcel, Address, or Owner)
4. **Click Search**

### Viewing Results

- Click the **▼ arrow** to expand property details
- View all liens, amounts, recording dates, and status
- **Sort** by clicking column headers
- See **total lien amounts** and **open lien counts**

### Exporting Data

1. Perform a search
2. Click **Export PDF** or **Export Excel**
3. File downloads automatically

### Admin Panel (Admin Users Only)

1. Click **Admin Panel** in the top navigation
2. **Dashboard** shows system statistics
3. **User Management**: Create/delete users
4. **API Configurations**: Add API keys for real data sources
5. **System Logs**: Clear search history

## 🔌 API Integration

### Adding Real Data Sources

The application is designed to integrate with third-party APIs:

1. Go to **Admin Panel → API Configurations**
2. Add your API details:
   - **API Name**: DataTree, Estated, County Records, etc.
   - **API Key**: Your authentication key
   - **API URL**: Base endpoint URL
3. Toggle **Active** to enable

### Supported API Providers

The system architecture supports (requires custom adapter code):
- DataTree
- Estated
- County public records portals
- Custom API endpoints

*Note: Mock data is used by default. Real API integration requires adding adapter code in `server/adapters/`*

## 📁 Project Structure

```
Real Estate/
├── server/                  # Backend (Node.js/Express)
│   ├── index.js            # Main server file
│   ├── database/
│   │   └── init.js         # Database schema & mock data
│   ├── middleware/
│   │   └── auth.js         # JWT authentication
│   └── routes/
│       ├── auth.js         # Login/register endpoints
│       ├── search.js       # Search endpoints
│       ├── export.js       # PDF/Excel export
│       └── admin.js        # Admin panel endpoints
├── client/                  # Frontend (React)
│   ├── public/
│   └── src/
│       ├── components/
│       │   ├── Login.js
│       │   ├── Dashboard.js
│       │   ├── SearchForm.js
│       │   ├── ResultsTable.js
│       │   ├── AdminPanel.js
│       │   └── admin/
│       │       ├── UserManagement.js
│       │       ├── ApiConfigurations.js
│       │       └── SystemLogs.js
│       ├── api/
│       │   └── client.js   # API client & endpoints
│       ├── App.js
│       └── index.js
├── Dockerfile              # Docker configuration
├── docker-compose.yml      # Docker Compose setup
├── package.json            # Backend dependencies
└── database.sqlite         # SQLite database (auto-created)
```

## 🗄️ Database Schema

### Tables

**users**
- Authentication and role management
- Supports admin and regular user roles

**properties**
- Property information (parcel, address, owner)
- County and state tracking

**liens**
- Lien details (type, amount, dates, parties)
- Status tracking (open/satisfied)
- Priority ordering

**search_logs**
- Search history for analytics
- User activity tracking

**api_configs**
- Data source API credentials
- Multi-source configuration support

## 🔐 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- Protected API endpoints
- Token expiration (24 hours)

## 🚀 Production Deployment

### Environment Variables

Required for production:

```bash
PORT=5000
JWT_SECRET=your-secure-random-string
DATABASE_PATH=./database.sqlite
NODE_ENV=production
```

### Deployment Checklist

- [ ] Change default admin password
- [ ] Update JWT_SECRET to a secure random string
- [ ] Configure HTTPS/SSL certificate
- [ ] Set up database backups
- [ ] Configure proper CORS settings
- [ ] Set up monitoring and logging
- [ ] Add real API integrations

## 🔄 Future Enhancements

### Planned Features (for future milestones)
- Multi-county support with county-specific adapters
- Batch upload via CSV
- AI-powered document OCR and parsing
- Title chain analysis
- Risk scoring for tax-deed investors
- Email notifications
- Advanced search filters
- Export to Google Sheets integration
- Audit trails
- Rate limiting

## 📞 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### Search
- `POST /api/search/query` - Universal search
- `GET /api/search/property/:id` - Get property details
- `GET /api/search/stats` - Search statistics

### Export
- `POST /api/export/excel` - Export to Excel
- `POST /api/export/pdf` - Export to PDF

### Admin (Admin role required)
- `GET /api/admin/users` - List all users
- `POST /api/admin/users` - Create user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/api-configs` - Get API configurations
- `POST /api/admin/api-configs` - Save API configuration
- `GET /api/admin/stats` - System statistics
- `DELETE /api/admin/logs` - Clear search logs

## 🐛 Troubleshooting

### Common Issues

**Port already in use**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

**Database locked**
```bash
# Remove and recreate database
rm database.sqlite
# Restart the server to recreate
```

**Dependencies not installing**
```bash
# Clear npm cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## 📄 License

This project is provided as-is for the client's use.

## 👨‍💻 Development Notes

### Technology Stack
- **Backend**: Node.js 18, Express.js
- **Frontend**: React 18, Material-UI
- **Database**: SQLite3 (easily migrated to PostgreSQL/MySQL)
- **Authentication**: JWT with bcryptjs
- **Export**: PDFKit, ExcelJS
- **Search**: Fuse.js (fuzzy matching)

### Code Quality
- RESTful API design
- Modular component architecture
- Secure authentication middleware
- Error handling and validation
- Clean separation of concerns

---

**Built for:** Real Estate Lien Lookup Project  
**Version:** 1.0.0  
**Milestone:** $50 Foundation Prototype

