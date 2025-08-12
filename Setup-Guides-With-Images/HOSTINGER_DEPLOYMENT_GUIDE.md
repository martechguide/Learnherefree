# 🚀 Complete Hostinger Deployment Guide
## Educational Video Platform - Step by Step Setup

### 📋 What You Need
- **Hostinger hosting account** (any plan with PHP + MySQL)
- **Domain name** (can use Hostinger subdomain)
- **15 minutes** of your time

---

## 🎯 STEP 1: Download & Prepare Files

### Download Package
1. **Download all files** from the `php-version/` folder
2. **Create a ZIP file** containing all these files:
   ```
   ├── index.php
   ├── login.php
   ├── admin.php
   ├── batch-subjects.php
   ├── subject-videos.php
   ├── multi-video-viewer.php
   ├── logout.php
   ├── .htaccess
   ├── config/
   │   ├── database.php
   │   └── create_tables.sql
   ├── includes/
   │   ├── auth.php
   │   └── functions.php
   └── assets/
       └── (add your logo.png here)
   ```

---

## 🎯 STEP 2: Hostinger hPanel Access

### Login to Hostinger
1. **Go to** https://hpanel.hostinger.com
2. **Login** with your Hostinger credentials
3. **Select your domain** from the hosting list

### Access File Manager
1. **Click "File Manager"** in hPanel dashboard
2. **Navigate to** `public_html` folder
3. **This is where** you'll upload your website files

---

## 🎯 STEP 3: Upload Website Files

### Upload Process
1. **In File Manager**, click **"Upload"** button
2. **Select your ZIP file** and upload
3. **Right-click the ZIP** → **"Extract"**
4. **Move all extracted files** to `public_html` root
5. **Delete the ZIP file** (no longer needed)

### Final Structure Should Look Like:
```
public_html/
├── index.php (your homepage)
├── login.php
├── admin.php
├── config/
├── includes/
├── assets/
└── .htaccess
```

---

## 🎯 STEP 4: Create MySQL Database

### Database Creation
1. **In hPanel**, click **"MySQL Databases"**
2. **Create New Database:**
   - Database Name: `u123456789_learning_platform`
   - Click **"Create"**

### Create Database User
1. **Create New User:**
   - Username: `u123456789_dbuser`
   - Password: `YourStrongPassword123!` (save this!)
   - Click **"Create"**

### Assign User to Database
1. **Go to "Assign Users to Databases"**
2. **Select your user** and **database**
3. **Grant ALL PRIVILEGES**
4. **Click "Assign"**

### Note Your Database Details:
```
Host: localhost
Database: u123456789_learning_platform
Username: u123456789_dbuser
Password: YourStrongPassword123!
```

---

## 🎯 STEP 5: Import Database Schema

### Access phpMyAdmin
1. **In hPanel**, click **"phpMyAdmin"**
2. **Login** with your database credentials
3. **Select your database** from left sidebar

### Import Tables
1. **Click "Import" tab**
2. **Choose file** → Select `create_tables.sql`
3. **Click "Go"** to import
4. **Verify** all tables are created (should see 8+ tables)

---

## 🎯 STEP 6: Configure Database Connection

### Edit Database Config
1. **In File Manager**, open `config/database.php`
2. **Update with your details:**
```php
<?php
$host = 'localhost';
$dbname = 'u123456789_learning_platform';  // Your database name
$username = 'u123456789_dbuser';           // Your database user
$password = 'YourStrongPassword123!';       // Your database password

try {
    $db = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>
```
3. **Save the file**

---

## 🎯 STEP 7: Test Your Website

### First Access
1. **Visit your domain** (e.g., `https://yourdomain.com`)
2. **You should see** the login page
3. **If you see errors**, check database connection

### Add Your Admin Email
1. **Go to phpMyAdmin**
2. **Select** `whitelisted_emails` **table**
3. **Click "Insert"**
4. **Add your email:**
   - email: `youremail@domain.com`
   - Click **"Go"**

### Test Login
1. **Go to** `yourdomain.com/login.php`
2. **Enter your whitelisted email**
3. **You should access** the homepage
4. **Test admin panel** at `yourdomain.com/admin.php`

---

## 🎯 STEP 8: SSL Setup (Free)

### Enable SSL
1. **In hPanel**, go to **"SSL"**
2. **Select "Let's Encrypt"** (free)
3. **Enable SSL** for your domain
4. **Force HTTPS redirect:**

### Add to .htaccess:
```apache
# Add this at the top of your .htaccess file
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

---

## 💰 STEP 9: Adsterra Ads Setup

### Create Adsterra Account
1. **Go to** https://publishers.adsterra.com
2. **Sign up** as a publisher
3. **Verify your email** and complete profile
4. **Add your website** for approval

### Create Ad Zones
After approval, create these 4 ad zones:

#### 1. Banner Ad Zone
- **Format:** Banner
- **Size:** 728x90 (Leaderboard)
- **Placement:** Header/Top of page
- **Copy Zone ID** (e.g., `abcd1234`)

#### 2. Native Ad Zone  
- **Format:** Native
- **Size:** 300x250 or responsive
- **Placement:** Content area
- **Copy Zone ID** (e.g., `efgh5678`)

#### 3. Video Ad Zone (Optional)
- **Format:** Video
- **Placement:** Pre-roll before videos
- **Copy Zone ID** (e.g., `ijkl9012`)

#### 4. Social Bar Zone
- **Format:** Social Bar
- **Placement:** Bottom of page
- **Copy Zone ID** (e.g., `mnop3456`)

---

## 🎯 STEP 10: Configure Ads in Admin Panel

### Login as Admin
1. **Go to** `yourdomain.com/admin.php`
2. **Login** with your whitelisted email
3. **Click "Adsterra" tab**

### Add Zone IDs
1. **Banner Ads:**
   - Zone ID: `abcd1234`
   - Check "Active"
   - Click "Update Banner Config"

2. **Native Ads:**
   - Zone ID: `efgh5678`
   - Check "Active"  
   - Click "Update Native Config"

3. **Video Ads:**
   - Zone ID: `ijkl9012`
   - Check "Active"
   - Click "Update Video Config"

4. **Social Bar:**
   - Zone ID: `mnop3456`
   - Check "Active"
   - Click "Update Social Bar Config"

### Verify Ads
1. **Visit your homepage**
2. **Check if ads appear** (may take few minutes)
3. **Test on mobile** as well

---

## 🎯 STEP 11: Add Your Content

### Add Batches
1. **In Admin Panel**, go to **"Batches" tab**
2. **Add new batch:**
   - Name: "JEE Main 2025"
   - Description: "Complete JEE preparation course"
   - Click "Add Batch"

### Add Subjects
1. **Go to "Subjects" tab**
2. **Add subjects for your batch:**
   - Name: "Physics"
   - Description: "Mechanics, Thermodynamics, Modern Physics"
   - Icon: "fas fa-atom"
   - Color: "blue"
   - Select Batch: "JEE Main 2025"
   - Click "Add Subject"

### Add Videos
1. **Go to "Videos" tab**
2. **Add YouTube videos:**
   - Title: "Introduction to Physics"
   - YouTube URL: `https://youtube.com/watch?v=VIDEO_ID`
   - Select Subject and Batch
   - Click "Add Video"

---

## 🎯 STEP 12: Customization

### Upload Your Logo
1. **Create logo.png** (64x64 pixels recommended)
2. **Upload to** `assets/` folder
3. **Replace existing logo references**

### Customize Branding
1. **Edit files** to replace "Learn Here Free" with your brand name
2. **Update colors** using Tailwind CSS classes
3. **Modify homepage content** as needed

---

## 📊 Expected Results

### Revenue Potential
- **Educational traffic:** Higher CPM rates
- **Adsterra CPM:** $15-25 per 1,000 impressions
- **Monthly earnings:** 1,000 views = $30-60

### Performance
- **Fast loading:** Optimized for shared hosting
- **Mobile friendly:** Responsive design
- **SEO optimized:** Proper meta tags included

### User Experience
- **Clean interface:** Professional appearance
- **Video protection:** Prevents unauthorized downloads
- **Progress tracking:** Users can track learning

---

## 🚨 Troubleshooting

### Common Issues

#### Database Connection Error
- **Check** database credentials in `config/database.php`
- **Verify** database name and user permissions

#### 500 Internal Server Error
- **Check** file permissions (644 for files, 755 for folders)
- **Review** error logs in hPanel

#### Ads Not Showing
- **Wait 24-48 hours** for Adsterra approval
- **Check** Zone IDs are correct
- **Verify** website is approved by Adsterra

#### Videos Not Loading
- **Check** YouTube URLs are valid
- **Ensure** internet connection is stable
- **Verify** embed permissions

---

## ✅ Success Checklist

- [ ] Files uploaded to Hostinger
- [ ] Database created and configured
- [ ] SSL certificate enabled
- [ ] Admin email whitelisted
- [ ] Login working properly
- [ ] Adsterra account created
- [ ] Ad zones configured
- [ ] Content added (batches/subjects/videos)
- [ ] Logo uploaded and customized
- [ ] Mobile responsiveness tested

---

## 🎉 Congratulations!

Your educational video platform is now live on Hostinger with:
- ✅ **Professional appearance**
- ✅ **Monetization ready**
- ✅ **Mobile optimized**
- ✅ **Secure authentication**
- ✅ **Video protection**

**Start sharing your platform and earning revenue!**

---

## 📞 Support

### If You Need Help:
1. **Check Hostinger documentation**
2. **Review error logs** in hPanel
3. **Test database connection**
4. **Contact Hostinger support** for hosting issues
5. **Contact Adsterra support** for ad-related questions

**Your platform is ready to scale and earn revenue!**