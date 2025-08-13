# CloudPanel Node.js Educational Platform Deployment Guide

## यह है आपकी actual Node.js website का complete production deployment!

### Files Ready for Upload:
- `node-educational-platform.tar.gz` - Complete production build
- Built React frontend in `dist/public/`
- Compiled Node.js server `dist/index.js`
- Production dependencies in `package.json`

## CloudPanel में Node.js Setup Steps:

### 1. Node.js Site बनाएं (PHP site delete करके)
1. **CloudPanel Dashboard** → **Sites**
2. **Delete existing PHP site** (learnherefree.online)
3. **Add Site** → **Node.js**
4. **Domain:** learnherefree.online
5. **Node.js Version:** Select latest (18+ या 20+)

### 2. Upload Production Files
1. **File Manager** में जाएं
2. **Upload** `node-educational-platform.tar.gz`
3. **Extract** करें - सभी files proper structure में आ जाएंगी:
   ```
   /htdocs/learnherefree.online/
   ├── index.js (Node.js server)
   ├── package.json (production dependencies)
   ├── start.js (startup script)
   ├── .htaccess (reverse proxy config)
   └── public/ (React frontend)
       ├── index.html
       └── assets/
   ```

### 3. Install Dependencies
CloudPanel Terminal में:
```bash
cd /htdocs/learnherefree.online/
npm install --production
```

### 4. Environment Variables Setup
CloudPanel → **Sites** → **learnherefree.online** → **Settings**:
- `NODE_ENV=production`
- `PORT=5000`
- `DATABASE_URL=your_mysql_connection_string`
- `SESSION_SECRET=your_secure_secret_key`

### 5. Database Configuration
- Database already exists: `eduplatform`
- Run the SQL setup script in phpMyAdmin
- Update connection strings to use MySQL instead of PostgreSQL

### 6. Start Node.js Application
CloudPanel → **Node.js** → **Start Application**

## यह Complete Educational Platform है:

✅ **Full React Frontend** - Admin dashboard, course management  
✅ **Express.js Backend** - REST API with authentication  
✅ **Database Integration** - MySQL with Drizzle ORM  
✅ **User Authentication** - Login/register with sessions  
✅ **Video Management** - YouTube integration with courses  
✅ **Admin Panel** - Complete user and content management  
✅ **Responsive Design** - Mobile-first responsive UI  
✅ **Production Ready** - Optimized build with proper caching  

## Login Credentials (after database setup):
- **Admin:** admin@learnherefree.com / admin123
- **User:** student@test.com / student123

## Expected URL:
- **Main Site:** https://learnherefree.online/
- **Admin Dashboard:** https://learnherefree.online/admin
- **API Endpoints:** https://learnherefree.online/api/*

यह आपकी actual Node.js educational platform है जो आपने यहाँ develop की थी!