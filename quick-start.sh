#!/bin/bash

echo "================================================"
echo "  Property Lien Lookup System - Quick Start"
echo "================================================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if in correct directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Please run this script from the project root directory"
    exit 1
fi

echo "📦 Step 1: Installing frontend dependencies..."
echo ""
cd client
if npm install; then
    echo ""
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo "❌ Frontend installation failed"
    exit 1
fi

cd ..
echo ""
echo "================================================"
echo ""
echo "🚀 Step 2: Starting development servers..."
echo ""
echo -e "${BLUE}Backend will run on: http://localhost:5000${NC}"
echo -e "${BLUE}Frontend will run on: http://localhost:3000${NC}"
echo ""
echo "================================================"
echo ""
echo "🔑 Default Login Credentials:"
echo "   Username: admin"
echo "   Password: admin123"
echo ""
echo "================================================"
echo ""
echo "Starting servers... (Press Ctrl+C to stop)"
echo ""

npm run dev

