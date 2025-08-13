# CloudPanel Quick Node.js Setup

## Current Status: 502 Bad Gateway Error

यह error इसलिए आ रही है क्योंकि Node.js application अभी start नहीं हुई है।

## Quick Fix Steps:

### 1. Vhost Configuration में Node.js Enable करें
CloudPanel में Vhost tab में:
```nginx
# Add this location block for Node.js app
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection 'upgrade';
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_cache_bypass $http_upgrade;
}
```

### 2. SSH में Node.js App Start करें
```bash
cd /home/learnherefree/htdocs/learnherefree.online
npm install --production
NODE_ENV=production node server/index.js
```

### 3. Alternative: PM2 Process Manager
```bash
npm install -g pm2
pm2 start server/index.js --name "educational-app"
pm2 save
pm2 startup
```

### 4. Database Manual Setup (if needed)
```sql
-- Connect to MySQL directly and run:
USE eduplatform;

CREATE TABLE users (
  id VARCHAR(255) PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('user', 'admin') DEFAULT 'user'
);

CREATE TABLE sessions (
  sid VARCHAR(255) PRIMARY KEY,
  sess JSON NOT NULL,
  expire TIMESTAMP NOT NULL
);
```

### 5. Quick Test with PHP Version
Meanwhile, test PHP version at:
http://learnherefree.online/php-preview.php

This will work immediately as PHP is already configured.