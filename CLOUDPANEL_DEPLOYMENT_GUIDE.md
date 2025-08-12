# 🌩️ CloudPanel Deployment Guide for Educational Platform

## 📋 CloudPanel Requirements

CloudPanel is a modern server control panel that supports:
- ✅ Node.js applications (version 16, 18, 20)
- ✅ MySQL/PostgreSQL databases
- ✅ SSL certificates (Let's Encrypt)
- ✅ Domain management
- ✅ Git deployments

## 🚀 Step-by-Step CloudPanel Deployment

### Step 1: Create New Site in CloudPanel

1. **Login** to your CloudPanel dashboard
2. **Click** "ADD SITE" button (blue button on top right)
3. **Select** "Node.js" as site type
4. **Fill** site details:
   - **Domain Name**: yourdomain.com (या subdomain)
   - **Node.js Version**: Select 18 या 20
   - **Document Root**: /home/clp/htdocs/yourdomain.com

### Step 2: Upload Application Files

#### Method 1: Via File Manager
1. **Go to** Files section in CloudPanel
2. **Navigate** to your domain folder
3. **Upload** ये files/folders:
   ```
   /home/clp/htdocs/yourdomain.com/
   ├── server/              # Backend code
   ├── client/dist/         # Built frontend (npm run build से)
   ├── shared/              # Database schemas
   ├── package.json         # Production dependencies
   ├── .env                 # Environment variables
   └── node_modules/        # Auto-generated
   ```

#### Method 2: Via Git (Recommended)
1. **Go to** Git section in CloudPanel
2. **Add** repository URL
3. **Set** branch (main/master)
4. **Deploy** automatically

### Step 3: Database Setup

1. **Go to** Databases section
2. **Create** new MySQL database:
   - **Database Name**: `learning_platform`
   - **Username**: `db_user` (auto-generated)
   - **Password**: Strong password
3. **Copy** database credentials

### Step 4: Environment Configuration

Create `.env` file in your site root:
```env
# Production Environment
NODE_ENV=production
PORT=3000

# Database Configuration (CloudPanel MySQL)
DATABASE_URL=mysql://db_user:your_password@localhost:3306/learning_platform
DB_HOST=localhost
DB_USER=your_cloudpanel_db_user
DB_PASSWORD=your_cloudpanel_db_password
DB_NAME=learning_platform
DB_PORT=3306

# Security
SESSION_SECRET=your_super_secure_64_character_random_string

# Application
REPL_ID=cloudpanel-production
REPLIT_DOMAINS=yourdomain.com
```

### Step 5: Install Dependencies

#### Via CloudPanel Terminal:
1. **Go to** Terminal section
2. **Navigate** to site directory:
   ```bash
   cd /home/clp/htdocs/yourdomain.com
   ```
3. **Install** dependencies:
   ```bash
   npm install --production
   ```

### Step 6: Database Migration

1. **Access** MySQL via CloudPanel
2. **Run** these SQL commands:

```sql
-- Create users table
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

-- Create sessions table
CREATE TABLE sessions (
  sid VARCHAR(255) PRIMARY KEY,
  sess JSON NOT NULL,
  expire TIMESTAMP NOT NULL,
  INDEX IDX_session_expire (expire)
);

-- Create batches table
CREATE TABLE batches (
  id VARCHAR(255) PRIMARY KEY DEFAULT (UUID()),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  thumbnail_url VARCHAR(500),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Create courses table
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

-- Create subjects table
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

-- Create videos table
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

-- Create multi-platform videos table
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

### Step 7: Configure Node.js App

1. **Go to** Node.js section in CloudPanel
2. **Set** startup script:
   ```
   Startup File: server/index.js
   ```
3. **Set** environment variables in CloudPanel:
   - NODE_ENV = production
   - DATABASE_URL = (your MySQL connection string)
   - SESSION_SECRET = (your secure string)

### Step 8: Start Application

1. **Click** "Start" button in Node.js section
2. **Monitor** logs for any errors
3. **Test** application URL

### Step 9: SSL Certificate Setup

1. **Go to** SSL section
2. **Click** "Issue SSL Certificate"
3. **Select** Let's Encrypt (free)
4. **Enable** "Force HTTPS Redirect"

### Step 10: Domain Configuration

1. **Point** your domain's DNS to CloudPanel server IP
2. **Wait** for DNS propagation (up to 24 hours)
3. **Test** domain accessibility

## 🔧 CloudPanel-Specific Configuration

### Node.js App Settings:
```json
{
  "name": "educational-platform",
  "version": "1.0.0",
  "main": "server/index.js",
  "scripts": {
    "start": "node server/index.js"
  }
}
```

### Nginx Configuration (Auto-handled by CloudPanel):
CloudPanel automatically configures Nginx as reverse proxy for Node.js apps.

## 🎯 Performance Optimization for CloudPanel

### 1. Enable Gzip Compression
CloudPanel automatically enables this for static files.

### 2. Database Connection Pooling
```javascript
// In server/production-db.js
const connection = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  connectionLimit: 10,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true
});
```

### 3. Static File Caching
```javascript
// In server/index.js
app.use(express.static('client/dist', {
  maxAge: '1d',
  etag: true,
  lastModified: true
}));
```

## 🔍 Troubleshooting CloudPanel Issues

### Issue 1: Node.js App Won't Start
```bash
# Check logs in CloudPanel Terminal
cd /home/clp/htdocs/yourdomain.com
npm install
node server/index.js
```

### Issue 2: Database Connection Failed
- Verify database credentials in CloudPanel
- Check `.env` file formatting
- Test connection manually

### Issue 3: SSL Certificate Issues
- Ensure domain points to correct IP
- Wait for DNS propagation
- Try manual certificate generation

### Issue 4: File Upload Issues
```bash
# Set correct permissions
chown -R clp:clp /home/clp/htdocs/yourdomain.com
chmod -R 755 /home/clp/htdocs/yourdomain.com
```

## 📊 CloudPanel Monitoring

### 1. Application Logs
- Check Node.js logs in CloudPanel dashboard
- Monitor error rates and performance

### 2. Database Monitoring
- Track database connections
- Monitor query performance

### 3. Server Resources
- CPU usage monitoring
- Memory consumption tracking
- Disk space management

## ✅ Post-Deployment Checklist

- [ ] Website loads: `https://yourdomain.com`
- [ ] Login functionality works
- [ ] Admin panel accessible
- [ ] Database operations successful
- [ ] SSL certificate active
- [ ] Domain pointing correctly
- [ ] Node.js app running
- [ ] File uploads working
- [ ] API endpoints responding

## 🆘 CloudPanel Support Resources

- **CloudPanel Docs**: https://www.cloudpanel.io/docs/
- **Community Forum**: CloudPanel community support
- **Node.js Troubleshooting**: CloudPanel-specific Node.js guides
- **Project Support**: spguide4you@gmail.com

## 🎉 Success!

Your educational platform is now live on CloudPanel with:
- Professional server management
- Automatic SSL certificates
- Database management
- Git deployment support
- Performance monitoring

**Happy Learning Platform Hosting! 🎓**