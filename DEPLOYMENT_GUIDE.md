# Hostinger Deployment Guide

## Files to Upload to Hostinger

### 1. Core Application Files
- `/server/` - All server files
- `/client/dist/` - Built frontend files (after running npm run build)
- `/shared/` - Shared schema files
- `package.json` - Dependencies list
- `package-lock.json` - Exact dependency versions

### 2. Required Environment Variables (Add in Hostinger Panel)
```
NODE_ENV=production
DATABASE_URL=mysql://username:password@localhost:3306/database_name
SESSION_SECRET=your_super_secure_random_string_here
PORT=3000
```

### 3. Database Setup Commands (Run in Hostinger MySQL)
```sql
-- Create database
CREATE DATABASE learning_platform;

-- Create users table
CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY DEFAULT (UUID()),
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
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

-- Create multi_platform_videos table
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

-- Insert default admin user
INSERT INTO users (id, email, password, first_name, last_name, role, status) 
VALUES ('admin-001', 'admin@yoursite.com', '$2b$10$hashedpasswordhere', 'Admin', 'User', 'admin', 'active');
```

### 4. Hostinger Upload Steps
1. Login to Hostinger control panel
2. Go to File Manager
3. Navigate to public_html folder
4. Upload all application files
5. Install Node.js app from hosting panel
6. Set environment variables
7. Create MySQL database
8. Run SQL commands above
9. Start the application

### 5. Domain & SSL
- Point your domain to the hosting
- Enable SSL certificate (free with Hostinger)
- Test the website

### 6. Post-Deployment Checklist
- ✅ Website loads properly
- ✅ Login/Signup works
- ✅ Admin panel accessible
- ✅ Database operations work
- ✅ File uploads functional
- ✅ SSL certificate active

## Support
For any deployment issues, contact: spguide4you@gmail.com