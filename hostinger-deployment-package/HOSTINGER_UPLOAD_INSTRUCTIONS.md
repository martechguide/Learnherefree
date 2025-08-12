# 📁 Hostinger Upload Instructions

## 🗂️ Files to Upload (Exact Structure)

### Upload these folders/files to your `public_html` directory:

```
public_html/
├── server/
│   ├── index.js (main server file)
│   ├── routes.js (API routes)
│   ├── storage.js (database operations)
│   ├── simpleAuth.js (authentication)
│   └── production-db.js (MySQL config)
├── client/dist/ (built frontend - create by running 'npm run build')
│   ├── index.html
│   ├── assets/
│   └── static files
├── shared/
│   └── schema.js (database schemas)
├── package.json (use production-package.json)
├── .env (use hostinger-production.env template)
└── node_modules/ (will be created by hosting)
```

## 📋 Step-by-Step Upload Process

### Step 1: Prepare Files Locally
```bash
# Build the frontend
npm run build

# This creates client/dist/ folder with built files
```

### Step 2: Hostinger File Manager Upload
1. **Login** to Hostinger control panel
2. **Go to** File Manager
3. **Navigate** to `public_html` folder
4. **Upload** these folders:
   - `server/` (complete folder)
   - `client/dist/` (rename to just `dist`)
   - `shared/` (complete folder)
5. **Upload** these files:
   - `package.json` (use production-package.json content)
   - `.env` (use hostinger-production.env template)

### Step 3: Database Setup
1. **Go to** MySQL Databases in Hostinger panel
2. **Create** new database (e.g., `learning_platform`)
3. **Create** database user with all privileges
4. **Copy** the database credentials
5. **Run** the SQL commands from DEPLOYMENT_GUIDE.md

### Step 4: Environment Variables
1. **Go to** Node.js section in Hostinger
2. **Add** environment variables:
   ```
   NODE_ENV=production
   DATABASE_URL=mysql://username:password@localhost:3306/dbname
   SESSION_SECRET=your_random_secure_string
   PORT=3000
   ```

### Step 5: Node.js App Setup
1. **Create** Node.js app in Hostinger panel
2. **Set** startup file as: `server/index.js`
3. **Set** Node.js version: 18 or higher
4. **Install** dependencies (Hostinger will run npm install)
5. **Start** the application

### Step 6: Domain & SSL
1. **Point** your domain to the hosting
2. **Enable** SSL certificate (free)
3. **Test** the website: `https://yourdomain.com`

## 🔧 Configuration Files

### Update these files before upload:

#### 1. `.env` file:
```env
NODE_ENV=production
DATABASE_URL=mysql://your_user:your_pass@localhost:3306/your_db
SESSION_SECRET=generate_random_string_here
PORT=3000
```

#### 2. `server/production-db.js`:
```javascript
// Update MySQL connection details
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'your_hostinger_db_user',
  password: 'your_hostinger_db_password',
  database: 'your_hostinger_db_name',
  port: 3306
});
```

## ✅ Post-Upload Checklist

After upload, test these:
- [ ] Website loads: `https://yourdomain.com`
- [ ] Login page works: `https://yourdomain.com/login`
- [ ] Admin panel accessible: `https://yourdomain.com/admin`
- [ ] Database operations work
- [ ] File uploads functional
- [ ] SSL certificate active

## 🆘 Troubleshooting

### Common Issues:
1. **500 Error**: Check Node.js logs in Hostinger panel
2. **Database Error**: Verify connection string in .env
3. **Module Not Found**: Run `npm install` in File Manager terminal
4. **Permission Error**: Set folder permissions to 755

### Support:
- Hostinger Live Chat
- Email: spguide4you@gmail.com

## 📞 Final Step
Once uploaded successfully, your educational platform will be live at your domain!