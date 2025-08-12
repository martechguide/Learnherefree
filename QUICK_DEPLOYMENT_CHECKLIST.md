# ⚡ Quick Deployment Checklist

## 🚀 30-Minute Deployment Guide

### Phase 1: Pre-Deployment (5 minutes)
- [ ] **Get Replit OAuth keys** from [Replit Developer Console](https://replit.com/account)
- [ ] **Register Adsterra account** at [adsterra.com](https://adsterra.com)
- [ ] **Purchase VPS** (DigitalOcean $5/month recommended)
- [ ] **Buy domain** (optional, can use IP initially)

### Phase 2: VPS Setup (10 minutes)
```bash
# Connect to VPS
ssh root@YOUR_VPS_IP

# Install everything at once
curl -fsSL https://raw.githubusercontent.com/nodesource/distributions/main/deb/setup_18.x | sudo -E bash -
apt update && apt install -y nodejs postgresql postgresql-contrib nginx git
npm install -g pm2

# Setup database
sudo -u postgres createdb learning_platform
sudo -u postgres createuser --superuser root
```

### Phase 3: Deploy App (10 minutes)
```bash
# Upload your project files (use git clone या scp)
git clone YOUR_REPO_URL
cd your-project

# Create environment file
cat > .env << EOF
NODE_ENV=production
PORT=5000
DATABASE_URL="postgresql://root@localhost:5432/learning_platform"
SESSION_SECRET="$(openssl rand -base64 32)"
REPLIT_CLIENT_ID="your_replit_client_id"
REPLIT_CLIENT_SECRET="your_replit_client_secret"
EOF

# Install and start
npm install
npm run db:push
pm2 start npm --name "app" -- start
pm2 save && pm2 startup
```

### Phase 4: Nginx & Domain (5 minutes)
```bash
# Create Nginx config
cat > /etc/nginx/sites-available/default << EOF
server {
    listen 80 default_server;
    location / {
        proxy_pass http://localhost:5000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
EOF

systemctl restart nginx

# Get free SSL
apt install certbot python3-certbot-nginx -y
# certbot --nginx -d yourdomain.com (if you have domain)
```

### Phase 5: Configure Ads (After live)
1. **Get Adsterra approval** for your domain
2. **Admin Panel** → Standalone Adsterra tab
3. **Enter your Zone IDs** और Website ID
4. **Select placements** और copy codes
5. **Test ads** are showing

---

## 🎯 Essential Environment Variables

```env
# Required - Get from Replit Account Settings
REPLIT_CLIENT_ID="your_client_id_here"
REPLIT_CLIENT_SECRET="your_client_secret_here"

# Required - Database connection
DATABASE_URL="postgresql://user:pass@localhost:5432/db_name"

# Required - Session security (generate random 32+ chars)
SESSION_SECRET="your-super-secret-session-key-minimum-32-characters"

# Optional - Server config
NODE_ENV="production"
PORT=5000
```

---

## 🔧 Common Fixes

**Can't connect to database?**
```bash
sudo systemctl start postgresql
sudo -u postgres psql -c "ALTER USER root CREATEDB;"
```

**Port 5000 busy?**
```bash
sudo lsof -i :5000
sudo kill -9 <PID>
```

**Nginx not working?**
```bash
sudo nginx -t
sudo systemctl restart nginx
```

**App not starting?**
```bash
pm2 logs
pm2 restart app
```

---

## 💰 Revenue Setup Priority

1. **High Priority**: Header Banner + Bottom Social Bar
2. **Medium Priority**: Native in content area
3. **Low Priority**: Sidebar और footer ads

**Expected**: $2-8 per 1,000 visitors daily with proper placement

---

## 📱 Test Everything

- [ ] Website loads on `http://your-ip:80`
- [ ] Google login works
- [ ] Admin panel accessible
- [ ] Can create batches/subjects/videos
- [ ] Videos play correctly
- [ ] Ads show properly (after Adsterra approval)
- [ ] Mobile responsive design works

---

**Time Investment**: 30 minutes setup + 24-48 hours Adsterra approval  
**Monthly Cost**: $5-10 VPS + domain cost  
**Revenue Potential**: $50-500+ monthly depending on traffic

**Ready to go live!** 🚀