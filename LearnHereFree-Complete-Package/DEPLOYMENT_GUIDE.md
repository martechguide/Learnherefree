# 🚀 PHP Website Deployment Guide
## Easy Shared Hosting / WordPress / cPanel Deployment

This guide will help you deploy your educational video platform on **ANY shared hosting** with PHP and MySQL support.

## 📋 Requirements
- **PHP 7.4+** (most shared hosting has this)
- **MySQL 5.7+** or **MariaDB 10.3+**
- **Web hosting with cPanel** or file manager
- **Domain name** (optional, can use subdomain)

## 🎯 Step-by-Step Deployment

### Step 1: Upload Files
1. **Download all files** from `php-version/` folder
2. **Zip the files** if needed
3. **Login to your hosting cPanel**
4. **Go to File Manager**
5. **Navigate to** `public_html/` (or your domain folder)
6. **Upload and extract** all files

### Step 2: Create Database
1. **Go to MySQL Databases** in cPanel
2. **Create new database**: `your_site_learning_platform`
3. **Create database user**: `your_site_user`
4. **Set strong password** and note it down
5. **Add user to database** with all privileges

### Step 3: Import Database Schema
1. **Go to phpMyAdmin** in cPanel
2. **Select your database**
3. **Import** → **Choose file** → Upload `config/create_tables.sql`
4. **Click Go** to create all tables

### Step 4: Configure Database Connection
1. **Edit** `config/database.php`
2. **Update connection details**:
```php
$host = 'localhost';  // Usually localhost
$dbname = 'your_site_learning_platform';  // Your database name
$username = 'your_site_user';  // Your database user
$password = 'your_strong_password';  // Your database password
```

### Step 5: Set Permissions
1. **Set folder permissions** to `755`
2. **Set file permissions** to `644`
3. **Make sure PHP can write** to uploads folder (if you add one)

### Step 6: Test Your Website
1. **Visit your domain** (e.g., `https://yourdomain.com`)
2. **You should see the login page**
3. **Try logging in with whitelisted email**

## 🔧 Configuration Options

### Default Admin Email
The default admin emails are:
- `admin@medquest360.com`
- `admin@yourdomain.com` (replace with your domain)

### Add Your Admin Email
1. **Go to phpMyAdmin**
2. **Select your database**
3. **Open** `whitelisted_emails` **table**
4. **Insert new record**:
```sql
INSERT INTO whitelisted_emails (email) VALUES ('your-email@domain.com');
```

### Enable HTTPS (SSL)
1. **In cPanel**, go to **SSL/TLS**
2. **Enable Let's Encrypt** free SSL
3. **Force HTTPS redirect** in .htaccess:
```apache
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```

## 🎨 Customization

### Logo and Branding
1. **Replace** `assets/logo.png` with your logo
2. **Update site name** in all PHP files (search for "Learn Here Free")

### Colors and Styling
1. **Edit the CSS** in each PHP file's `<style>` section
2. **Use Tailwind classes** for quick styling changes
3. **Customize color schemes** by changing Tailwind color classes

### Adsterra Integration
1. **Sign up at** https://publishers.adsterra.com
2. **Create ad zones** for Banner, Native, Video, Social Bar
3. **Copy Zone IDs** to admin panel → Adsterra tab
4. **Replace placeholder code** with your actual ad codes

## 📊 Features Included

### ✅ Complete Feature Set
- **User Authentication** with email whitelist
- **Batch Management** (courses/programs)
- **Subject Organization** with icons and colors  
- **YouTube Video Player** with protection system
- **Multi-Platform Video Support** (Vimeo, Facebook, DailyMotion, Twitch)
- **Video Protection Overlays** to prevent downloads
- **Progress Tracking** for users
- **Admin Panel** with full management
- **Adsterra Ad Integration** (4 ad types)
- **Responsive Design** (mobile, tablet, desktop)
- **SEO Optimized** with proper meta tags

### 🛡️ Security Features
- **SQL Injection Protection** with prepared statements
- **XSS Protection** with HTML escaping
- **Session Management** with secure cookies
- **Access Control** with email whitelisting
- **Video Protection** system to prevent unauthorized sharing

## 🚨 Common Issues & Solutions

### Issue: Database Connection Error
**Solution**: Check database credentials in `config/database.php`

### Issue: Permission Denied
**Solution**: Set correct file permissions (644 files, 755 folders)

### Issue: PHP Errors
**Solution**: Ensure PHP 7.4+ is enabled in cPanel → Select PHP Version

### Issue: Videos Not Loading
**Solution**: Check internet connection and YouTube access

### Issue: Admin Panel Access Denied  
**Solution**: Add your email to whitelist via phpMyAdmin

## 📞 Support

### Need Help?
1. **Check error logs** in cPanel → Error Logs
2. **Verify PHP version** is 7.4 or higher
3. **Ensure MySQL** connection is working
4. **Contact your hosting provider** for server-specific issues

### Adding Content
1. **Login as admin**
2. **Go to Admin Panel**
3. **Add Batches** → **Add Subjects** → **Add Videos**
4. **Use YouTube URLs** for video content
5. **Configure Adsterra ads** for monetization

## 🎉 Congratulations!
Your educational video platform is now deployed and ready to use!

**Next Steps:**
1. Add your content (batches, subjects, videos)
2. Customize branding and colors  
3. Set up Adsterra ads for revenue
4. Invite users by whitelisting their emails
5. Share your platform with learners

**Revenue Potential:** With proper Adsterra setup, you can earn $30-60 per 1,000 video views!