# 🚀 CloudPanel Deployment Guide - Step by Step

## 📋 CloudPanel पर Website Deploy करने का Complete Process

### Prerequisites Check:
✅ CloudPanel installed on VPS  
✅ Node.js support available  
✅ Ubuntu 24.04 running  
✅ Root access available  

---

## Phase 1: CloudPanel में Node.js Site Setup (5 minutes)

### Step 1: Create New Node.js Site
1. **CloudPanel Dashboard** में login करें
2. **"Sites"** section में जाएं
3. **"+ ADD SITE"** button click करें
4. **"Create a Node.js Site"** option select करें

### Step 2: Site Configuration
```
Site Details:
├── Domain Name: yourdomain.com (या IP address)
├── Site User: yourlmssite (कोई भी name)
├── Document Root: /home/yourlmssite/htdocs
└── Node.js Version: 18.x या 20.x (latest)
```

### Step 3: Database Setup
1. **CloudPanel** → **"Databases"** section
2. **"Add Database"** click करें
3. Database details:
   ```
   Database Name: learning_platform_db
   Database User: lms_user
   Database Password: [Strong password generate करें]
   ```
4. **"Create"** click करें

---

## Phase 2: File Upload & Project Setup (10 minutes)

### Step 1: Project Files Upload
**Method A: File Manager (Recommended)**
1. CloudPanel → **"File Manager"** tab
2. Navigate to `/home/yourlmssite/htdocs/`
3. **"Upload"** button click करें
4. Upload आपकी सभी project files:
   ```
   ├── client/ (folder)
   ├── server/ (folder)
   ├── shared/ (folder)
   ├── package.json
   ├── package-lock.json
   ├── tsconfig.json
   ├── vite.config.ts
   ├── tailwind.config.ts
   ├── drizzle.config.ts
   └── .env.example
   ```

**Method B: Terminal Upload (Advanced)**
```bash
# Local machine से upload करें
scp -r your-project-folder/* root@your-vps-ip:/home/yourlmssite/htdocs/

# या Git clone करें
ssh root@your-vps-ip
cd /home/yourlmssite/htdocs/
git clone your-repository-url .
```

### Step 2: Environment Configuration
1. File Manager में `.env` file create करें
2. Content paste करें:
```env
NODE_ENV=production
PORT=3000
DATABASE_URL="postgresql://lms_user:your_db_password@localhost:5432/learning_platform_db"
SESSION_SECRET="$(openssl rand -base64 32)"

# Replit OAuth (get from https://replit.com/account)
REPLIT_CLIENT_ID="your_replit_client_id"
REPLIT_CLIENT_SECRET="your_replit_client_secret"
```

### Step 3: Set File Permissions
CloudPanel Terminal में:
```bash
cd /home/yourlmssite/htdocs/
chown -R yourlmssite:yourlmssite .
chmod -R 755 .
```

---

## Phase 3: Dependencies Installation (5 minutes)

### Step 1: Terminal Access
1. CloudPanel → **"Terminal"** या **"SSH Access"**
2. Navigate to project directory:
```bash
cd /home/yourlmssite/htdocs/
```

### Step 2: Install Dependencies
```bash
# Install Node.js dependencies
npm install

# Check if installation successful
npm list --depth=0
```

### Step 3: Database Schema Setup
```bash
# Push database schema
npm run db:push

# Verify tables created
npm run db:studio
# (Access via browser at generated URL)
```

---

## Phase 4: Build & Start Application (5 minutes)

### Step 1: Build Production Version
```bash
# Build frontend for production
npm run build

# Verify build completed
ls -la dist/
```

### Step 2: Install PM2 (Process Manager)
```bash
# Install PM2 globally
npm install -g pm2

# Start application with PM2
pm2 start npm --name "learning-platform" -- start

# Check status
pm2 status
pm2 logs learning-platform
```

### Step 3: Auto-Start Configuration
```bash
# Save PM2 configuration
pm2 save

# Setup PM2 to start on server restart
pm2 startup
# Follow the command it gives you (copy-paste और run करें)
```

---

## Phase 5: CloudPanel Site Configuration (5 minutes)

### Step 1: Vhost Configuration
1. CloudPanel → **"Sites"** → आपकी site select करें
2. **"Vhost"** tab में जाएं
3. Nginx configuration update करें:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com;
    root /home/yourlmssite/htdocs/dist;
    index index.html;

    # Handle React Router (SPA)
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests to Node.js backend
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header X-Content-Type-Options "nosniff" always;
}
```

### Step 2: Apply Configuration
1. **"Save"** button click करें
2. Nginx automatically reload हो जाएगा

---

## Phase 6: SSL Certificate Setup (5 minutes)

### Step 1: Let's Encrypt SSL
1. CloudPanel → **"SSL/TLS"** tab
2. **"Let's Encrypt"** section में:
   - Domain name enter करें
   - **"Install"** button click करें
3. Certificate automatically install हो जाएगा

### Step 2: Force HTTPS Redirect
Vhost में add करें (automatically होता है):
```nginx
# HTTP to HTTPS redirect
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}
```

---

## Phase 7: Testing & Verification (5 minutes)

### Step 1: Application Testing
1. Browser में अपनी domain open करें: `https://yourdomain.com`
2. Check करें:
   - [ ] Website loads properly
   - [ ] Google login works (Replit OAuth)
   - [ ] Admin panel accessible
   - [ ] Videos play correctly
   - [ ] Mobile version works

### Step 2: API Testing
Terminal में test करें:
```bash
# Test API endpoints
curl https://yourdomain.com/api/auth/user
curl https://yourdomain.com/api/batches

# Check application logs
pm2 logs learning-platform
```

### Step 3: Database Verification
```bash
# Connect to database
psql -h localhost -U lms_user -d learning_platform_db

# Check tables exist
\dt

# Exit
\q
```

---

## Phase 8: Adsterra Ads Configuration (After Live)

### Step 1: Domain Approval
1. [Adsterra.com](https://adsterra.com) पर login करें
2. **"Add Website"** में आपकी domain add करें
3. 24-48 hours में approval आएगा

### Step 2: Admin Panel Configuration
1. `https://yourdomain.com/admin` पर जाएं
2. **"Standalone Adsterra"** tab
3. Zone IDs और Website ID enter करें
4. Ad placements select करें
5. Generated codes implement करें

---

## 🔧 Troubleshooting Common Issues

### Issue 1: Site Not Loading
**Check:**
```bash
# Check PM2 status
pm2 status

# Check logs
pm2 logs learning-platform

# Restart if needed
pm2 restart learning-platform
```

### Issue 2: Database Connection Failed
**Fix:**
```bash
# Check PostgreSQL service
systemctl status postgresql

# Start if stopped
systemctl start postgresql

# Test connection
psql -h localhost -U lms_user -d learning_platform_db
```

### Issue 3: Nginx Configuration Error
**Fix:**
```bash
# Test Nginx configuration
nginx -t

# Reload if needed
systemctl reload nginx
```

### Issue 4: SSL Certificate Issues
**Fix:**
1. CloudPanel → SSL/TLS tab
2. **"Renew"** button click करें
3. या manually renew:
```bash
certbot renew --nginx
```

### Issue 5: Environment Variables Not Loading
**Check:**
```bash
cd /home/yourlmssite/htdocs/
cat .env

# Restart application
pm2 restart learning-platform
```

---

## 📊 Performance Monitoring

### CloudPanel Monitoring:
1. **Dashboard** → Server stats check करें
2. **Sites** → आपकी site का traffic monitor करें
3. **Logs** → Error logs regularly check करें

### Application Monitoring:
```bash
# PM2 monitoring
pm2 monit

# System resources
htop

# Disk space
df -h

# Memory usage
free -h
```

---

## 🚀 Post-Deployment Checklist

### Essential Tasks:
- [ ] **SSL Certificate**: Working और auto-renewal enabled
- [ ] **Database Backup**: Setup automatic backups
- [ ] **Monitoring**: Setup uptime monitoring
- [ ] **Security**: Update server packages
- [ ] **Performance**: Enable Gzip compression
- [ ] **Analytics**: Setup Google Analytics (optional)

### Regular Maintenance:
- **Weekly**: Check error logs और performance
- **Monthly**: Update dependencies (`npm update`)
- **Quarterly**: Server security updates
- **As needed**: PM2 restart if memory leaks

---

## 💰 Revenue Setup Priority

### After Adsterra Approval:
1. **High Revenue**: Header Banner + Bottom Social Bar
2. **Medium Revenue**: Native ads in content
3. **Test Placements**: A/B test different positions

### Expected Revenue:
- **1,000 daily visitors**: $10-50/day
- **5,000 daily visitors**: $50-250/day
- **10,000 daily visitors**: $100-500/day

---

## 📞 Support Resources

### CloudPanel Specific Help:
- **CloudPanel Docs**: [docs.cloudpanel.io](https://docs.cloudpanel.io)
- **Community Forum**: CloudPanel forums
- **Video Tutorials**: YouTube CloudPanel guides

### Application Issues:
- **Node.js Errors**: Check PM2 logs
- **Database Issues**: PostgreSQL logs
- **Nginx Problems**: `/var/log/nginx/error.log`

---

**Deployment Time**: 30-45 minutes  
**Cost**: $5-20/month (VPS) + Domain cost  
**Revenue Potential**: $50-500+/month depending on traffic

**Your Learning Platform is Ready! 🎉**

---

*CloudPanel का interface user-friendly है, तो यह process WordPress से भी आसान होगी। अगर कोई step में problem आए तो specific error message share करें।*