# Quick Setup Guide

## ⚡ 5-Minute Quick Start

### Step 1: Install Dependencies

```bash
# From project root
npm install

# Install frontend dependencies
cd client
npm install
cd ..
```

### Step 2: Start Development Servers

```bash
npm run dev
```

This command starts both:
- Backend on http://localhost:5000
- Frontend on http://localhost:3000

### Step 3: Login

Open http://localhost:3000 in your browser

**Default credentials:**
- Username: `admin`
- Password: `admin123`

### Step 4: Try It Out

1. **Search for a property:**
   - Enter: `123 Main Street`
   - Click "Search"

2. **View details:**
   - Click the arrow to expand property
   - See all liens and encumbrances

3. **Export data:**
   - Click "Export PDF" or "Export Excel"

4. **Access Admin Panel:**
   - Click "Admin Panel" in top right
   - Manage users, configure APIs, view stats

---

## 🐳 Docker Quick Start

### One Command Deployment

```bash
docker-compose up --build
```

Access at http://localhost:5000

### Stop the Container

```bash
docker-compose down
```

---

## 🔧 Configuration

### Database

By default, SQLite database is created automatically at `database.sqlite`

**Pre-loaded with:**
- 1 admin user (admin/admin123)
- 5 sample properties
- ~10 sample liens

### Environment Variables

Copy and edit `.env`:

```bash
cp .env.example .env
```

Edit values:
```env
PORT=5000
JWT_SECRET=change-this-secret
DATABASE_PATH=./database.sqlite
NODE_ENV=development
```

---

## 📝 Common Tasks

### Reset Database

```bash
rm database.sqlite
npm run server  # Recreates with fresh mock data
```

### Add a New User (via Admin Panel)

1. Login as admin
2. Go to Admin Panel
3. Click "Add User"
4. Enter details and save

### Test API Endpoints

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Search (use token from login response)
curl -X POST http://localhost:5000/api/search/query \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"searchValue":"123 Main Street","searchType":"address"}'
```

---

## 🚀 Next Steps

### For Production:
1. Change default admin password
2. Update JWT_SECRET
3. Configure real API integrations
4. Set up HTTPS
5. Use PostgreSQL instead of SQLite
6. Enable backup strategy

### For Development:
1. Review code in `server/` and `client/src/`
2. Add new API adapters in `server/adapters/`
3. Customize UI components in `client/src/components/`
4. Add new counties/states data

---

## ❓ Need Help?

**Check the main README.md for:**
- Full feature documentation
- API endpoint reference
- Troubleshooting guide
- Project structure details

**Common Issues:**

Port 5000 busy?
```bash
# Change PORT in .env file
PORT=5001
```

Can't login?
```bash
# Reset database
rm database.sqlite
npm run server
```

Build errors?
```bash
# Clean install
rm -rf node_modules client/node_modules
npm install
cd client && npm install
```

---

**You're all set! Start searching for property liens! 🎉**

