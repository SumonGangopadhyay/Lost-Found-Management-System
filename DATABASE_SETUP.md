# DATABASE SETUP GUIDE - Lost & Found Management System

## 🗄️ Database Architecture Overview

### Database: MongoDB (NoSQL)
**Why MongoDB?**
- Perfect for document-based data (items with images, descriptions)
- Flexible schema for different item types
- Easy to scale and maintain
- Fast querying and indexing

### Collections:
1. **users** - User information
2. **items** - Lost and found items
3. **matches** - Potential item matches

---

## 📊 Database Schema

### Users Collection
```javascript
{
  _id: ObjectId,
  userId: String (unique),
  name: String,
  email: String,
  phone: String,
  createdAt: Date
}
```

### Items Collection
```javascript
{
  _id: ObjectId,
  itemId: String (unique),
  type: "lost" | "found",
  itemName: String,
  category: String,
  location: String,
  date: Date,
  description: String,
  contactName: String,
  contactEmail: String,
  contactPhone: String,
  userId: String,
  status: "active" | "resolved" | "expired",
  imageUrl: String,
  createdAt: Date,
  updatedAt: Date
}
```

### Matches Collection
```javascript
{
  _id: ObjectId,
  lostItemId: String,
  foundItemId: String,
  matchScore: Number (0-100),
  status: "pending" | "confirmed" | "rejected",
  createdAt: Date
}
```

---

## 🚀 INSTALLATION METHODS

## METHOD 1: Local MongoDB Installation (Recommended for Development)

### Step 1: Install MongoDB

#### **Windows:**
```bash
# Download MongoDB Community Server
# Visit: https://www.mongodb.com/try/download/community

# Or use Chocolatey:
choco install mongodb

# Or use Windows Installer (MSI)
1. Download from MongoDB website
2. Run the installer
3. Choose "Complete" installation
4. Install as Windows Service
```

#### **macOS:**
```bash
# Using Homebrew
brew tap mongodb/brew
brew install mongodb-community@7.0

# Start MongoDB
brew services start mongodb-community@7.0
```

#### **Linux (Ubuntu/Debian):**
```bash
# Import MongoDB public key
wget -qO - https://www.mongodb.org/static/pgp/server-7.0.asc | sudo apt-key add -

# Add MongoDB repository
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list

# Update and install
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start MongoDB
sudo systemctl start mongod
sudo systemctl enable mongod
```

### Step 2: Verify Installation
```bash
# Check if MongoDB is running
mongosh

# Or
mongo

# You should see MongoDB shell prompt
```

---

## METHOD 2: MongoDB Atlas (Cloud Database - Recommended for Production)

### Step 1: Create Account
1. Go to: https://www.mongodb.com/cloud/atlas
2. Click "Try Free"
3. Sign up with email or Google

### Step 2: Create Cluster
```
1. Click "Build a Database"
2. Choose "FREE" tier (M0 Sandbox)
3. Select your region (choose closest to you)
4. Name your cluster: "lost-found-cluster"
5. Click "Create Cluster"
```

### Step 3: Create Database User
```
1. Security → Database Access
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Username: lostfound_admin
5. Password: (create a strong password)
6. Set "Read and write to any database"
7. Click "Add User"
```

### Step 4: Configure Network Access
```
1. Security → Network Access
2. Click "Add IP Address"
3. Click "Allow Access from Anywhere" (for development)
   Or add your specific IP address (for production)
4. Click "Confirm"
```

### Step 5: Get Connection String
```
1. Click "Connect" on your cluster
2. Choose "Connect your application"
3. Copy the connection string
4. It looks like:
   mongodb+srv://username:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

### Step 6: Update .env File
```bash
# Replace <password> with your actual password
MONGODB_URI=mongodb+srv://lostfound_admin:YOUR_PASSWORD@lost-found-cluster.xxxxx.mongodb.net/lost-found-db?retryWrites=true&w=majority
```

---

## 🔧 BACKEND SETUP

### Step 1: Install Node.js
```bash
# Check if Node.js is installed
node --version
npm --version

# If not installed, download from: https://nodejs.org/
# Recommended: LTS version (18.x or higher)
```

### Step 2: Project Setup
```bash
# Navigate to your project folder
cd lost-found-system

# Initialize npm (if package.json doesn't exist)
npm init -y

# Install dependencies
npm install express mongoose cors multer dotenv

# Install dev dependencies (optional)
npm install --save-dev nodemon
```

### Step 3: Create .env File
```bash
# Copy the example file
cp .env.example .env

# Edit .env file with your settings
# For Local MongoDB:
MONGODB_URI=mongodb://localhost:27017/lost-found-db
PORT=3000

# For MongoDB Atlas:
MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/lost-found-db
PORT=3000
```

### Step 4: Start the Server
```bash
# Using node
node server.js

# Or using nodemon (auto-restart on changes)
npm run dev

# You should see:
# ✅ MongoDB Connected Successfully
# 🚀 Lost & Found API Server is Running!
```

---

## 🧪 TESTING THE API

### Using Browser (GET requests only)
```
http://localhost:3000/api/health
http://localhost:3000/api/items
http://localhost:3000/api/stats
```

### Using cURL (Command Line)

#### Check Server Health
```bash
curl http://localhost:3000/api/health
```

#### Post Lost Item
```bash
curl -X POST http://localhost:3000/api/items/lost \
  -H "Content-Type: application/json" \
  -d '{
    "itemName": "Blue Backpack",
    "category": "Bags",
    "location": "Library",
    "date": "2024-01-28",
    "description": "Nike blue backpack",
    "contactName": "John Doe",
    "contactEmail": "john@example.com",
    "userId": "user_123"
  }'
```

#### Get All Items
```bash
curl http://localhost:3000/api/items
```

#### Get Statistics
```bash
curl http://localhost:3000/api/stats
```

### Using Postman (Recommended)
1. Download Postman: https://www.postman.com/downloads/
2. Create new collection "Lost & Found API"
3. Add requests:
   - GET: http://localhost:3000/api/health
   - GET: http://localhost:3000/api/items
   - POST: http://localhost:3000/api/items/lost
   - POST: http://localhost:3000/api/items/found
   - GET: http://localhost:3000/api/stats

---

## 🌐 CONNECTING FRONTEND TO BACKEND

### Option 1: Update script.js
Replace the content of `script.js` with `script-with-backend.js`

### Option 2: Change API URL
In `script-with-backend.js`, line 3:
```javascript
const API_BASE_URL = 'http://localhost:3000/api';
```

### Run Frontend with Backend
```bash
# Terminal 1: Start Backend
cd lost-found-system
node server.js

# Terminal 2: Start Frontend (in new terminal)
cd lost-found-system
# Use Live Server in VS Code
# Or: python -m http.server 5500
```

Access: http://localhost:5500

---

## 📁 FILE STRUCTURE

```
lost-found-system/
│
├── Frontend Files
│   ├── index.html
│   ├── styles.css
│   ├── script.js (local storage version)
│   └── script-with-backend.js (database version)
│
├── Backend Files
│   ├── server.js (main server)
│   ├── package.json
│   ├── .env (your config)
│   └── .env.example (template)
│
└── Database Files
    └── uploads/ (created automatically)
```

---

## 🔍 MONGODB GUI TOOLS

### MongoDB Compass (Official GUI)
```bash
# Download from: https://www.mongodb.com/products/compass
# Install and connect using:
mongodb://localhost:27017

# Or for Atlas:
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/
```

### Studio 3T (Alternative)
```bash
# Download from: https://studio3t.com/download/
# Free version available
```

### View Data in GUI:
1. Open Compass/Studio 3T
2. Connect to your database
3. Browse collections: users, items, matches
4. View, edit, delete documents

---

## 🔐 SECURITY BEST PRACTICES

### Production Checklist:
- [ ] Change default passwords
- [ ] Use strong passwords (min 16 characters)
- [ ] Enable MongoDB authentication
- [ ] Whitelist specific IP addresses
- [ ] Use environment variables
- [ ] Enable HTTPS/SSL
- [ ] Implement rate limiting
- [ ] Add input validation
- [ ] Sanitize user input
- [ ] Regular backups

### Environment Variables (.env)
```bash
# NEVER commit .env to Git
# Add to .gitignore:
echo ".env" >> .gitignore
echo "node_modules/" >> .gitignore
echo "uploads/" >> .gitignore
```

---

## 🐛 TROUBLESHOOTING

### MongoDB Connection Issues

#### Error: "MongoNetworkError"
```bash
# Check if MongoDB is running
# Windows:
net start MongoDB

# Mac/Linux:
brew services start mongodb-community
# or
sudo systemctl start mongod

# Check connection
mongosh
```

#### Error: "Authentication failed"
```bash
# For local MongoDB:
# 1. Start MongoDB without auth
mongod --noauth

# 2. Create admin user in mongo shell
use admin
db.createUser({
  user: "admin",
  pwd: "password123",
  roles: ["root"]
})

# 3. Restart with auth
mongod --auth
```

#### Error: "Connection timeout" (MongoDB Atlas)
```bash
# Check:
1. Network Access settings in Atlas
2. IP whitelist includes your IP
3. Connection string is correct
4. Password doesn't contain special characters
```

### Backend Issues

#### Port already in use
```bash
# Find process using port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <process_id> /F

# Mac/Linux:
lsof -ti:3000 | xargs kill -9
```

#### Module not found
```bash
# Reinstall dependencies
rm -rf node_modules
rm package-lock.json
npm install
```

---

## 📊 DATABASE QUERIES (MongoDB Shell)

### View all items
```javascript
use lost-found-db
db.items.find().pretty()
```

### Find lost items
```javascript
db.items.find({ type: "lost" }).pretty()
```

### Find items by category
```javascript
db.items.find({ category: "Electronics" }).pretty()
```

### Count items
```javascript
db.items.countDocuments()
```

### Delete all data (BE CAREFUL!)
```javascript
db.items.deleteMany({})
db.users.deleteMany({})
db.matches.deleteMany({})
```

---

## 🚀 DEPLOYMENT OPTIONS

### Option 1: Heroku (Easy, Free Tier Available)
```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create lost-found-app

# Set environment variables
heroku config:set MONGODB_URI=your_connection_string

# Deploy
git push heroku main
```

### Option 2: Render (Free, Modern)
1. Go to: https://render.com
2. Connect GitHub repository
3. Select "Web Service"
4. Add environment variables
5. Deploy

### Option 3: Railway (Simple, Free Tier)
1. Go to: https://railway.app
2. Connect GitHub
3. Add MongoDB plugin
4. Deploy

---

## 📈 MONITORING

### View Logs
```bash
# Backend logs
node server.js

# MongoDB logs
# Location varies by OS
# Linux: /var/log/mongodb/mongod.log
# Mac: /usr/local/var/log/mongodb/mongo.log
```

### Monitor Database
- MongoDB Atlas Dashboard
- MongoDB Compass
- Check database size regularly

---

## 💾 BACKUP & RESTORE

### Backup Database
```bash
# Local MongoDB
mongodump --db lost-found-db --out ./backup

# MongoDB Atlas
# Use Atlas UI: Cluster → Backup
```

### Restore Database
```bash
# Local MongoDB
mongorestore --db lost-found-db ./backup/lost-found-db
```

---

**Need Help?** Check the API documentation in server.js or contact support!
