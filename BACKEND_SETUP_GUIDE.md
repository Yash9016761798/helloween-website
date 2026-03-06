# 🎃 Horror Website Backend Setup Guide

## 📋 **What You Need to Install**

### **1. Prerequisites**
```bash
# Install Node.js (v16 or higher)
# Download from: https://nodejs.org/

# Install MongoDB
# Option A: Local Installation
# Download from: https://www.mongodb.com/try/download/community

# Option B: MongoDB Atlas (Cloud - Recommended for beginners)
# Sign up at: https://www.mongodb.com/atlas

# Option C: Docker (if you have Docker)
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### **2. Verify Installations**
```bash
# Check Node.js
node --version  # Should show v16+ 

# Check npm
npm --version

# Check MongoDB (if installed locally)
mongod --version
```

## 🚀 **Step-by-Step Setup**

### **Step 1: Backend Setup**
```bash
# Navigate to your project directory
cd your-horror-website-project

# Install backend dependencies
cd backend
npm install

# Create environment file
cp .env.example .env
```

### **Step 2: Configure Environment**
Edit the `.env` file:
```bash
# Basic Configuration
PORT=3000
NODE_ENV=development

# Database - Choose ONE option:

# Option A: Local MongoDB
MONGODB_URI=mongodb://localhost:27017/horror_website

# Option B: MongoDB Atlas (Cloud)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/horror_website

# Security
JWT_SECRET=your_super_secret_key_make_it_long_and_random_123456789

# Frontend URL
FRONTEND_URL=http://localhost:8080
```

### **Step 3: Start MongoDB**
```bash
# Option A: Local MongoDB
sudo systemctl start mongod
# OR on Windows: Start MongoDB service from Services

# Option B: MongoDB Atlas
# No action needed - it's cloud-based

# Option C: Docker
docker start mongodb
```

### **Step 4: Start Backend Server**
```bash
# In the backend directory
npm run dev

# You should see:
# 🎃 Connected to MongoDB
# 🕷️ Horror Backend running on port 3000
```

### **Step 5: Test Backend**
```bash
# Test health endpoint
curl http://localhost:3000/api/health

# Should return:
# {"status":"OK","message":"👻 Horror Backend is alive!"}
```

## 🔗 **Frontend Integration**

### **Update Your Frontend JavaScript**

Replace your current `js/core/auth.js` with backend integration:

```javascript
// js/core/auth.js - Updated for Backend Integration
class HorrorAuth {
    constructor() {
        this.baseURL = 'http://localhost:3000/api';
        this.token = localStorage.getItem('horror_token');
        this.currentUser = null;
        this.init();
    }

    async init() {
        if (this.token) {
            try {
                await this.getCurrentUser();
            } catch (error) {
                this.logout();
            }
        }
    }

    // Register new user
    async register(username, email, password) {
        try {
            const response = await fetch(`${this.baseURL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Registration failed');
            }

            this.token = data.token;
            this.currentUser = data.user;
            localStorage.setItem('horror_token', this.token);
            
            this.emitAuthEvent('register', this.currentUser);
            return data;

        } catch (error) {
            console.error('Registration error:', error);
            throw error;
        }
    }

    // Login user
    async login(email, password) {
        try {
            const response = await fetch(`${this.baseURL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Login failed');
            }

            this.token = data.token;
            this.currentUser = data.user;
            localStorage.setItem('horror_token', this.token);
            
            this.emitAuthEvent('login', this.currentUser);
            return data;

        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    }

    // Get current user
    async getCurrentUser() {
        if (!this.token) return null;

        try {
            const response = await fetch(`${this.baseURL}/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${this.token}`
                }
            });

            if (!response.ok) {
                throw new Error('Failed to get user');
            }

            const data = await response.json();
            this.currentUser = data.user;
            return this.currentUser;

        } catch (error) {
            console.error('Get user error:', error);
            this.logout();
            throw error;
        }
    }

    // Record activity
    async recordActivity(activityType, activityData = {}) {
        if (!this.token) return;

        try {
            const response = await fetch(`${this.baseURL}/profile/activity`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.token}`
                },
                body: JSON.stringify({ activityType, activityData })
            });

            if (response.ok) {
                const data = await response.json();
                
                // Show level up notification if applicable
                if (data.levelResult.leveledUp) {
                    HorrorUtils.showNotification(
                        `🎉 Level Up! You are now ${data.currentStats.levelName}!`,
                        'achievement',
                        5000
                    );
                }

                return data;
            }

        } catch (error) {
            console.error('Record activity error:', error);
        }
    }

    // Logout
    async logout() {
        try {
            if (this.token) {
                await fetch(`${this.baseURL}/auth/logout`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${this.token}`
                    }
                });
            }
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            this.token = null;
            this.currentUser = null;
            localStorage.removeItem('horror_token');
            this.emitAuthEvent('logout', null);
        }
    }

    // Utility methods
    isAuthenticated() {
        return !!this.token && !!this.currentUser;
    }

    getAuthHeaders() {
        return this.token ? { 'Authorization': `Bearer ${this.token}` } : {};
    }

    emitAuthEvent(event, user) {
        document.dispatchEvent(new CustomEvent('horrorAuthStateChange', {
            detail: { event, user }
        }));
    }
}

// Initialize global auth instance
const horrorAuth = new HorrorAuth();
```

### **Update Profile Integration**

Add this to your `js/core/profile.js`:

```javascript
// Add to HorrorProfile class
async syncWithBackend() {
    if (!horrorAuth.isAuthenticated()) return;

    try {
        const response = await fetch('http://localhost:3000/api/profile/stats', {
            headers: horrorAuth.getAuthHeaders()
        });

        if (response.ok) {
            const data = await response.json();
            this.updateProfileDisplay(data);
        }
    } catch (error) {
        console.error('Sync error:', error);
    }
}

// Record activity with backend
async recordActivity(activityType, activityData = {}) {
    // Record locally first
    this.addActivity(activityType, activityData);
    
    // Sync with backend
    await horrorAuth.recordActivity(activityType, activityData);
}
```

## 🗄️ **Database Setup Options**

### **Option 1: Local MongoDB (Advanced)**
```bash
# Install MongoDB Community Edition
# Ubuntu/Debian:
sudo apt-get install mongodb

# macOS with Homebrew:
brew install mongodb-community

# Windows: Download installer from mongodb.com

# Start MongoDB
sudo systemctl start mongod
```

### **Option 2: MongoDB Atlas (Recommended)**
1. Go to https://www.mongodb.com/atlas
2. Create free account
3. Create new cluster (free tier)
4. Get connection string
5. Add to `.env` file

### **Option 3: Docker (If you have Docker)**
```bash
# Run MongoDB in Docker
docker run -d \
  --name mongodb \
  -p 27017:27017 \
  -v mongodb_data:/data/db \
  mongo:latest

# Start existing container
docker start mongodb
```

## 🔧 **Troubleshooting**

### **Common Issues:**

1. **"Cannot connect to MongoDB"**
   ```bash
   # Check if MongoDB is running
   sudo systemctl status mongod
   
   # Start MongoDB
   sudo systemctl start mongod
   ```

2. **"Port 3000 already in use"**
   ```bash
   # Change port in .env file
   PORT=3001
   ```

3. **"JWT Secret not set"**
   ```bash
   # Add to .env file
   JWT_SECRET=your_very_long_secret_key_here
   ```

4. **CORS errors in browser**
   ```bash
   # Update FRONTEND_URL in .env
   FRONTEND_URL=http://localhost:8080
   ```

## 🚀 **Production Deployment**

### **Hosting Options:**
1. **Heroku** (Easy, free tier available)
2. **DigitalOcean** (VPS, more control)
3. **AWS/Google Cloud** (Scalable)
4. **Vercel/Netlify** (For frontend + serverless functions)

### **Environment Variables for Production:**
```bash
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_super_secure_production_secret
FRONTEND_URL=https://your-domain.com
```

## 📱 **Testing the Integration**

1. **Start backend**: `npm run dev` in backend folder
2. **Open your horror website** in browser
3. **Try registering** a new user
4. **Check browser console** for any errors
5. **Test profile features** (should now sync with database)

## 🎯 **Next Steps**

1. ✅ Set up backend server
2. ✅ Configure database
3. ✅ Update frontend integration
4. 🔄 Test user registration/login
5. 🔄 Test activity tracking
6. 🔄 Test profile synchronization
7. 🚀 Deploy to production

Your horror website now has a full backend system with user profiles, activity tracking, achievements, and real-time updates! 🎃👻