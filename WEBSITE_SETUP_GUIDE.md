# 🚀 Complete Website Setup & Deployment Guide

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Prerequisites](#prerequisites) 
3. [Local Development Setup](#local-development-setup)
4. [Admin Panel Configuration](#admin-panel-configuration)
5. [Adsterra Ads Setup](#adsterra-ads-setup)
6. [Deployment to Own Hosting](#deployment-to-own-hosting)
7. [Domain Configuration](#domain-configuration)
8. [SSL Certificate Setup](#ssl-certificate-setup)
9. [Database Migration](#database-migration)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 Project Overview

यह एक **full-stack educational video learning platform** है जो React, Express, और PostgreSQL के साथ बनाया गया है। इसमें:

- **Video Learning System**: Batches → Subjects → Videos structure
- **Replit OAuth Authentication**: Google sign-in के साथ
- **Email Whitelist Access Control**: सिर्फ approved emails access कर सकती हैं
- **Advanced Ad Monetization**: Adsterra network integration
- **Multi-Platform Video Support**: YouTube, Vimeo, Facebook, आदि
- **Admin Dashboard**: Complete content management system

---

## ✅ Prerequisites

### Required Software:
- **Node.js** (v18 या newer) - [Download here](https://nodejs.org/)
- **PostgreSQL** (v14 या newer) - [Download here](https://www.postgresql.org/download/)
- **Git** - [Download here](https://git-scm.com/downloads)
- **Code Editor** - VS Code recommended

### Required Accounts:
- **Replit Account** - OAuth के लिए
- **Adsterra Publisher Account** - Ads के लिए  
- **Hosting Provider Account** - Deployment के लिए (VPS/Shared hosting)
- **Domain Name** (optional)

---

## 🏗️ Local Development Setup

### Step 1: Project Download & Setup
```bash
# Clone or download project
cd your-project-directory

# Install dependencies
npm install

# Check if all packages installed correctly
npm list
```

### Step 2: Database Setup
```bash
# Start PostgreSQL service
# Windows: Start from Services
# Mac: brew services start postgresql
# Linux: sudo service postgresql start

# Create database
createdb your_learning_platform

# Set environment variable
DATABASE_URL="postgresql://username:password@localhost:5432/your_learning_platform"
```

### Step 3: Environment Configuration
Create `.env` file:
```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/your_learning_platform"

# Session Secret (generate random string)
SESSION_SECRET="your-super-secret-key-here-min-32-characters"

# Replit OAuth (get from Replit Developer Console)
REPLIT_CLIENT_ID="your-replit-client-id"
REPLIT_CLIENT_SECRET="your-replit-client-secret"

# Server Configuration
NODE_ENV="development"
PORT=5000
```

### Step 4: Database Migration
```bash
# Push schema to database
npm run db:push

# Verify tables created
npm run db:studio
```

### Step 5: Start Development Server
```bash
# Start the application
npm run dev

# Application will be available at:
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
```

---

## ⚙️ Admin Panel Configuration

### Step 1: Access Admin Panel
1. Start your application (`npm run dev`)
2. Go to `http://localhost:5173`
3. Login with Google (Replit OAuth)
4. Click **"Admin"** button in header
5. You'll see admin dashboard with tabs

### Step 2: Email Whitelist Setup
**Important**: Only whitelisted emails can access content

1. Go to admin panel
2. Add approved email addresses to whitelist
3. Users with non-whitelisted emails will see access denied

### Step 3: Content Management

#### Creating Batches (Learning Categories):
1. Admin Panel → **"Content Management"** tab
2. Click **"Create New Batch"**
3. Fill details:
   - **Name**: "Web Development Basics"  
   - **Description**: Course description
   - **Thumbnail URL**: Image link
   - **Active**: Toggle on/off
4. Click **"Create Batch"**

#### Creating Subjects (Under Batches):
1. Click on created batch
2. Click **"Create New Subject"**
3. Fill details:
   - **Name**: "HTML Fundamentals"
   - **Description**: Subject description  
   - **Order Index**: Display order (0, 1, 2...)
4. Click **"Create Subject"**

#### Adding Videos (Under Subjects):
1. Click on created subject
2. Click **"Create New Video"**
3. Fill details:
   - **Title**: "HTML Tags Introduction"
   - **Description**: Video description
   - **YouTube Video ID**: Just ID or full URL
   - **Duration**: In seconds (optional)
   - **Order Index**: Display order
4. Click **"Create Video"**

#### Multi-Platform Videos:
1. Admin Panel → **"Multi-Platform Videos"** tab
2. Click **"Add Platform Video"**
3. Select platform: Vimeo, Facebook, Dailymotion, etc.
4. Enter video details and URL
5. Assign to subjects

---

## 💰 Adsterra Ads Setup

### Step 1: Get Adsterra Publisher Account
1. Go to [Adsterra.com](https://adsterra.com)
2. Click **"Become a Publisher"**
3. Sign up और account verify करें
4. Add your website for approval

### Step 2: Get Publisher IDs
After approval, आपको मिलेगा:
- **Website ID**: Same for all ads (e.g., `12345`)
- **Zone IDs**: Different for each ad type:
  - Banner Zone ID: `67890`
  - Native Zone ID: `67891` 
  - Video Zone ID: `67892`
  - Social Bar Zone ID: `67893`

### Step 3: Configure Ads in Admin Panel

#### Method 1: Using Admin Panel (Recommended)
1. Admin Panel → **"Standalone Adsterra"** tab
2. Enter your **Website ID** (same for all)
3. Enter individual **Zone IDs** for each ad type
4. Select **placement** for each ad:
   - **Banner**: Header, Sidebar, Content, Footer
   - **Native**: Content, Sidebar, After Post, Before Post
   - **Social Bar**: Bottom Fixed, Top Fixed, Left/Right Side
5. Click **"Generate Codes"**
6. Copy generated code for each ad type

#### Method 2: Direct Implementation
1. Admin Panel → **"Standalone Adsterra"** tab  
2. Go to **"दो Methods"** tab
3. Select **"Method 2 (Manual)"**
4. Paste your complete Adsterra ad codes
5. Click **"Implement Manual Code"**

### Step 4: Ad Placement Guidelines

#### Best Revenue Positions:
- **Header Banner**: Highest CPM (सबसे ज्यादा पैसा)
- **Content Native**: High engagement
- **Bottom Social Bar**: Always visible

#### Website Type Recommendations:
- **Blog/News**: Header Banner + After Post Native + Bottom Social Bar
- **E-commerce**: Sidebar Banner + After Category Native  
- **Entertainment**: All positions work well

#### Pro Tips:
- A/B test करें different positions
- Analytics check करें revenue comparison
- Mobile responsive रखें (60% traffic mobile से)
- Loading speed monitor करें

---

## 🌐 Deployment to Own Hosting

### Option 1: VPS Deployment (Recommended)

#### Step 1: VPS Selection
Popular providers:
- **DigitalOcean**: $5-20/month
- **Linode**: $5-10/month  
- **Vultr**: $2.50-10/month
- **AWS EC2**: Variable pricing

#### Step 2: VPS Setup
```bash
# Connect to your VPS
ssh root@your-vps-ip

# Update system
apt update && apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
apt-get install -y nodejs

# Install PostgreSQL
apt install postgresql postgresql-contrib -y

# Install PM2 (Process Manager)
npm install -g pm2

# Install Nginx (Reverse Proxy)
apt install nginx -y
```

#### Step 3: Database Setup on VPS
```bash
# Switch to postgres user
sudo -i -u postgres

# Create database
createdb your_learning_platform

# Create user
createuser --interactive your_db_user

# Set password
psql -c "ALTER USER your_db_user PASSWORD 'your_secure_password';"

# Grant permissions
psql -c "GRANT ALL PRIVILEGES ON DATABASE your_learning_platform TO your_db_user;"

# Exit postgres user
exit
```

#### Step 4: Deploy Application
```bash
# Clone your project
git clone your-repository-url
cd your-project-name

# Install dependencies
npm install

# Build production version
npm run build

# Create production environment file
nano .env.production
```

Production `.env.production`:
```env
NODE_ENV=production
PORT=5000
DATABASE_URL="postgresql://your_db_user:your_secure_password@localhost:5432/your_learning_platform"
SESSION_SECRET="your-super-long-secret-key-min-32-chars"
REPLIT_CLIENT_ID="your-replit-client-id"
REPLIT_CLIENT_SECRET="your-replit-client-secret"
```

#### Step 5: Database Migration
```bash
# Push schema to production database
npm run db:push
```

#### Step 6: Start with PM2
```bash
# Start application with PM2
pm2 start npm --name "learning-platform" -- run "start"

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
```

### Option 2: Shared Hosting Deployment

#### Compatible Shared Hosting Providers:
- **Hostinger**: Node.js support available
- **A2 Hosting**: Node.js hosting plans
- **InMotion Hosting**: VPS plans with Node.js
- **SiteGround**: Cloud hosting with Node.js

#### Shared Hosting Setup:
1. **Upload Files**: Use cPanel File Manager या FTP
2. **Database**: Create PostgreSQL database in cPanel
3. **Environment Variables**: Set in hosting control panel
4. **Node.js**: Enable in hosting control panel
5. **Start Application**: Usually automatic या manual start option

---

## 🌍 Domain Configuration

### Step 1: Domain Purchase
Popular registrars:
- **Namecheap**: Good pricing और support
- **GoDaddy**: Popular choice
- **Cloudflare**: Free DNS management

### Step 2: DNS Configuration
Point your domain to your server:

**For VPS (A Record)**:
```
Type: A
Name: @
Value: your-vps-ip-address
TTL: 3600
```

**For Subdomain**:
```
Type: A  
Name: app
Value: your-vps-ip-address
TTL: 3600
```

### Step 3: Nginx Configuration
```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/your-domain.com
```

Nginx config:
```nginx
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/your-domain.com /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

## 🔒 SSL Certificate Setup

### Free SSL with Let's Encrypt:
```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# Test automatic renewal
sudo certbot renew --dry-run
```

### Verify SSL:
1. Visit `https://your-domain.com`
2. Check for green lock icon
3. Certificate should be valid

---

## 🗄️ Database Migration

### From Development to Production:
```bash
# Export development data (optional)
pg_dump your_dev_database > backup.sql

# On production server
psql your_production_database < backup.sql

# Or use fresh schema
npm run db:push
```

### Backup Strategy:
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump your_learning_platform > backup_$DATE.sql

# Add to crontab for daily backups
0 2 * * * /path/to/backup-script.sh
```

---

## 🔧 Troubleshooting

### Common Issues:

#### 1. Database Connection Failed
**Problem**: Cannot connect to PostgreSQL
**Solution**:
```bash
# Check if PostgreSQL is running
sudo systemctl status postgresql

# Start PostgreSQL if stopped
sudo systemctl start postgresql

# Check connection
psql -h localhost -U your_user -d your_database
```

#### 2. Port Already in Use
**Problem**: Port 5000 already occupied
**Solution**:
```bash
# Find process using port
lsof -i :5000

# Kill process
kill -9 PID_NUMBER

# Or change port in .env file
PORT=3000
```

#### 3. Replit OAuth Not Working
**Problem**: OAuth redirect errors
**Solution**:
1. Check Replit Developer Console
2. Update redirect URLs:
   - Development: `http://localhost:5000/api/auth/callback`
   - Production: `https://your-domain.com/api/auth/callback`

#### 4. Ads Not Showing
**Problem**: Adsterra ads not displaying
**Solutions**:
1. **Check Website Approval**: Ensure Adsterra approved your domain
2. **Verify Zone IDs**: Double-check all Zone IDs are correct
3. **Test with Simple HTML**: Create test page with just ad code
4. **Check Console Errors**: Look for JavaScript errors
5. **Ad Blocker**: Test without ad blocker enabled

#### 5. Build Fails
**Problem**: `npm run build` fails
**Solutions**:
```bash
# Clear cache
npm cache clean --force

# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check Node.js version
node --version  # Should be 18+
```

#### 6. Permission Errors
**Problem**: File permission issues on server
**Solution**:
```bash
# Fix ownership
sudo chown -R $USER:$USER /path/to/your/app

# Fix permissions
chmod -R 755 /path/to/your/app
```

### Performance Optimization:

#### 1. Enable Gzip Compression
Add to Nginx config:
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml text/javascript;
```

#### 2. Database Optimization
```sql
-- Create indexes for better performance
CREATE INDEX idx_videos_subject_id ON videos(subject_id);
CREATE INDEX idx_subjects_batch_id ON subjects(batch_id);
```

#### 3. Monitor Resources
```bash
# Check system resources
htop

# Check disk space
df -h

# Check memory usage
free -h

# Monitor PM2 processes
pm2 monit
```

---

## 📞 Support & Maintenance

### Regular Maintenance:
- **Weekly**: Check error logs और performance
- **Monthly**: Update dependencies (`npm update`)
- **Quarterly**: Database backup verification
- **As needed**: Security updates

### Monitoring Tools:
- **PM2 Monitoring**: Real-time process monitoring
- **Nginx Logs**: Access और error logs
- **Database Logs**: Query performance monitoring

### Backup Strategy:
1. **Database**: Daily automated backups
2. **Code**: Git repository backup
3. **Files**: Weekly full server backup

---

## 🎉 Final Checklist

Before going live:
- [ ] Domain pointing to server
- [ ] SSL certificate installed
- [ ] Database migrated
- [ ] Environment variables set
- [ ] Adsterra ads configured और testing
- [ ] Email whitelist populated
- [ ] Admin access working
- [ ] Video upload/playback testing
- [ ] Mobile responsiveness verified
- [ ] Performance optimization completed
- [ ] Backup systems configured

---

## 📊 Revenue Optimization Tips

### Adsterra Revenue Maximization:
1. **Tier 1 Countries**: Target US, UK, Canada traffic (300-500% higher CPMs)
2. **Ad Placement Testing**: A/B test different positions weekly
3. **Mobile Optimization**: 60% traffic comes from mobile
4. **Content Quality**: Higher engagement = higher CPMs
5. **Traffic Sources**: Organic search traffic has highest value

### Expected Revenue (Realistic):
- **1,000 daily visitors**: $10-50/day
- **5,000 daily visitors**: $50-250/day  
- **10,000 daily visitors**: $100-500/day

*Note: Revenue depends on traffic quality, geography, और optimization*

---

**Created by**: Learning Platform Team  
**Last Updated**: January 2025  
**Version**: 1.0

---

*यह guide comprehensive है लेकिन अगर कोई specific problem आए तो documentation check करें या support contact करें।*