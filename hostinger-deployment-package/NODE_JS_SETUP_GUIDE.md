# 🛠️ Complete Node.js Setup Guide for Hostinger

## 📋 Pre-Deployment Checklist

### 1. Local Development Requirements
```bash
# Check Node.js version (must be 18+)
node --version

# Check npm version
npm --version

# Install dependencies locally first
npm install

# Build the frontend
npm run build
```

### 2. Database Preparation
```sql
-- Create database in Hostinger MySQL
CREATE DATABASE learning_platform CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create user (if needed)
CREATE USER 'your_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON learning_platform.* TO 'your_user'@'localhost';
FLUSH PRIVILEGES;
```

### 3. Environment Configuration
Create `.env` file with these exact values:
```env
# Production Environment
NODE_ENV=production
PORT=3000

# Database (Update with your Hostinger details)
DATABASE_URL=mysql://username:password@localhost:3306/learning_platform
DB_HOST=localhost
DB_USER=your_hostinger_db_user
DB_PASSWORD=your_hostinger_db_password
DB_NAME=learning_platform
DB_PORT=3306

# Security
SESSION_SECRET=generate_random_64_character_string_here

# Application
REPL_ID=hostinger-production
REPLIT_DOMAINS=yourdomain.com
```

## 🚀 Hostinger Node.js Setup Steps

### Step 1: Create Node.js Application
1. **Login** to Hostinger control panel
2. **Navigate** to Node.js section
3. **Click** "Create Node.js App"
4. **Select** Node.js version 18 or higher
5. **Set** application root: `public_html`
6. **Set** startup file: `server/index.js`

### Step 2: Upload Application Files
```bash
# Upload these folders/files via File Manager:
public_html/
├── server/           # Backend code
├── client/dist/      # Built frontend (from npm run build)
├── shared/           # Database schemas
├── package.json      # Dependencies
├── .env             # Environment variables
└── node_modules/    # Will be created automatically
```

### Step 3: Install Dependencies
```bash
# Hostinger will automatically run:
npm install --production

# Or manually via SSH/Terminal:
cd public_html
npm install
```

### Step 4: Database Migration
```sql
-- Run these SQL commands in Hostinger MySQL:

-- Users table
CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY DEFAULT (UUID()),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(255),
  last_name VARCHAR(255),
  profile_image_url VARCHAR(500),
  role ENUM('user', 'admin') DEFAULT 'user',
  status ENUM('active', 'blocked', 'pending') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Sessions table (required for authentication)
CREATE TABLE sessions (
  sid VARCHAR(255) PRIMARY KEY,
  sess JSON NOT NULL,
  expire TIMESTAMP NOT NULL,
  INDEX IDX_session_expire (expire)
);

-- Batches table
CREATE TABLE batches (
  id VARCHAR(255) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  thumbnail_url VARCHAR(500),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Courses table
CREATE TABLE courses (
  id VARCHAR(255) PRIMARY KEY DEFAULT (UUID()),
  batch_id VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  thumbnail_url VARCHAR(500),
  order_index INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

-- Subjects table
CREATE TABLE subjects (
  id VARCHAR(255) PRIMARY KEY DEFAULT (UUID()),
  course_id VARCHAR(255),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  order_index INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
);

-- Videos table
CREATE TABLE videos (
  id VARCHAR(255) PRIMARY KEY DEFAULT (UUID()),
  subject_id VARCHAR(255),
  batch_id VARCHAR(255),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  youtube_video_id VARCHAR(255),
  duration INT DEFAULT 0,
  order_index INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
  FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE
);

-- Multi-platform videos table
CREATE TABLE multi_platform_videos (
  id VARCHAR(255) PRIMARY KEY DEFAULT (UUID()),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  platform ENUM('youtube', 'vimeo', 'facebook', 'dailymotion', 'twitch', 'instagram', 'tiktok') NOT NULL,
  video_id VARCHAR(255) NOT NULL,
  video_url VARCHAR(500) NOT NULL,
  duration INT DEFAULT 0,
  order_index INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert default admin user (password: admin123)
INSERT INTO users (id, email, password, first_name, last_name, role, status) 
VALUES (
  'admin-001', 
  'admin@yoursite.com', 
  '$2b$10$rQqpkrppZICJXaqGr4ctLuKbN.lzKVKM5R7IWXDkfOmgDHWvDnOSu', 
  'Admin', 
  'User', 
  'admin', 
  'active'
);
```

### Step 5: Start Application
1. **Go to** Node.js Apps in Hostinger
2. **Click** "Start" button
3. **Wait** for green status indicator
4. **Test** the application URL

## 🔧 Troubleshooting Common Issues

### Issue 1: Module Not Found
```bash
# Solution: Install missing modules
npm install express mysql2 bcrypt express-session

# Or install all dependencies
npm install
```

### Issue 2: Database Connection Error
```javascript
// Check your .env file format:
DATABASE_URL=mysql://username:password@localhost:3306/database_name

// Make sure no spaces around = sign
// Use actual values, not placeholders
```

### Issue 3: Permission Denied
```bash
# Set correct file permissions
chmod 755 server/
chmod 644 server/*.js
chmod 644 package.json
```

### Issue 4: Port Already in Use
```javascript
// In server/index.js, use environment PORT
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
```

### Issue 5: SSL/HTTPS Issues
1. **Enable** SSL in Hostinger panel
2. **Force HTTPS** redirect
3. **Update** any hardcoded HTTP URLs to HTTPS

## 📊 Performance Optimization

### 1. Enable Gzip Compression
```javascript
// Add to server/index.js
const compression = require('compression');
app.use(compression());
```

### 2. Static File Serving
```javascript
// Serve static files efficiently
app.use(express.static('client/dist', {
  maxAge: '1d',
  etag: true
}));
```

### 3. Database Connection Pooling
```javascript
// In production-db.js
const connection = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  acquireTimeout: 60000,
  timeout: 60000
});
```

## 🔒 Security Checklist

- [ ] Strong SESSION_SECRET (64+ random characters)
- [ ] Database user with limited privileges
- [ ] HTTPS enabled with valid SSL certificate
- [ ] Environment variables properly set
- [ ] No sensitive data in code
- [ ] Password hashing working (bcrypt)
- [ ] SQL injection protection (prepared statements)

## 🌐 Domain Configuration

### Custom Domain Setup:
1. **Add** domain in Hostinger panel
2. **Point** domain to hosting server
3. **Enable** SSL certificate
4. **Test** domain accessibility

### Subdomain Setup:
1. **Create** subdomain (e.g., learn.yourdomain.com)
2. **Point** to same hosting directory
3. **Update** environment variables with new domain

## 📞 Support Resources

- **Hostinger Documentation**: https://support.hostinger.com
- **Node.js Docs**: https://nodejs.org/docs
- **MySQL Docs**: https://dev.mysql.com/doc
- **Project Support**: spguide4you@gmail.com

## ✅ Final Verification

After deployment, verify these URLs work:
- `https://yourdomain.com` - Main website
- `https://yourdomain.com/login` - Login page  
- `https://yourdomain.com/signup` - Registration page
- `https://yourdomain.com/admin` - Admin dashboard
- `https://yourdomain.com/api/health` - API health check

**Your educational platform is now live! 🎉**