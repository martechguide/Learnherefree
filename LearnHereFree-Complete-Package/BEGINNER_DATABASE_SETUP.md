# 🔰 Beginner's Database Setup Guide
## Step 3 & 4: Complete Database Configuration for Hostinger

---

## 🎯 **STEP 3: DATABASE SETUP**

### **3.1 - Access Hostinger Database Panel**

#### **What to do:**
1. **Go to** your Hostinger hPanel dashboard
2. **Look for** "MySQL Databases" section
3. **Click on** "MySQL Databases"

#### **Where to find it:**
- In hPanel main page, scroll down
- Look for database icon 🗄️
- Section name: "MySQL Databases"

---

### **3.2 - Create New Database**

#### **Step by step:**
1. **Find:** "Create New Database" section
2. **Database Name:** Type `learning_platform`
   - Example: If you see `u123456789_` as prefix, full name will be `u123456789_learning_platform`
3. **Click:** "Create" button

#### **What you'll see:**
```
Database Name: u123456789_learning_platform ✅ Created
```

#### **IMPORTANT:** Write down your full database name:
```
My Database Name: u123456789_learning_platform
```

---

### **3.3 - Create Database User**

#### **Step by step:**
1. **Find:** "Create New User" section  
2. **Username:** Type `dbuser`
   - Full username will be like: `u123456789_dbuser`
3. **Password:** Create strong password
   - Example: `MySecure123!Platform`
   - **Write this down safely!**
4. **Click:** "Create" button

#### **IMPORTANT:** Write down your credentials:
```
Username: u123456789_dbuser
Password: MySecure123!Platform
```

---

### **3.4 - Connect User to Database**

#### **Step by step:**
1. **Find:** "Add User to Database" section
2. **Select User:** Choose your user (`u123456789_dbuser`)
3. **Select Database:** Choose your database (`u123456789_learning_platform`)
4. **Privileges:** Check "ALL PRIVILEGES"
5. **Click:** "Add" button

#### **Success message:**
```
User u123456789_dbuser has been added to database u123456789_learning_platform ✅
```

---

### **3.5 - Open phpMyAdmin**

#### **Step by step:**
1. **In hPanel**, find "phpMyAdmin" 
2. **Click** "Access phpMyAdmin"
3. **New tab opens** with phpMyAdmin interface
4. **Login automatically** (usually no password needed)

#### **What you'll see:**
- Left sidebar with databases
- Your database name in the list
- Click on your database name

---

### **3.6 - Import Database Tables**

#### **Step by step:**
1. **Click** on your database name in left sidebar
2. **Top menu:** Click "Import" tab
3. **Click** "Choose File" button
4. **Find** `create_tables.sql` file from your download
5. **Select** the file
6. **Scroll down:** Click "Go" button

#### **Success indicators:**
```
Import has been successfully finished ✅
8 queries executed ✅
8 tables created ✅
```

#### **Verify tables created:**
Look for these tables in left sidebar:
- ✅ `batches`
- ✅ `courses` 
- ✅ `subjects`
- ✅ `videos`
- ✅ `multi_platform_videos`
- ✅ `users`
- ✅ `whitelisted_emails`
- ✅ `user_progress`

---

### **3.7 - Update Database Configuration**

#### **Step by step:**
1. **Go back** to File Manager in hPanel
2. **Navigate to:** `public_html/config/`
3. **Right-click** `database.php`
4. **Click** "Edit" or "Code Editor"

#### **Replace this code:**
```php
<?php
$host = 'localhost';
$dbname = 'your_database_name_here';  // CHANGE THIS
$username = 'your_username_here';     // CHANGE THIS  
$password = 'your_password_here';     // CHANGE THIS

try {
    $db = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>
```

#### **With your actual details:**
```php
<?php
$host = 'localhost';
$dbname = 'u123456789_learning_platform';  // Your database name
$username = 'u123456789_dbuser';           // Your username
$password = 'MySecure123!Platform';        // Your password

try {
    $db = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8mb4", $username, $password);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $db->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
} catch(PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}
?>
```

#### **Save the file:**
- **Click:** "Save" or "Save & Close"

---

### **3.8 - Add Your Email to Whitelist**

#### **Step by step:**
1. **In phpMyAdmin**, click on `whitelisted_emails` table
2. **Click** "Insert" tab at the top
3. **Fill the form:**
   - `email`: Your email address (example: `john@gmail.com`)
   - Leave other fields empty
4. **Click** "Go" button

#### **Success message:**
```
1 row inserted ✅
```

---

## 🎯 **STEP 4: GO LIVE**

### **4.1 - Test Your Website**

#### **Step by step:**
1. **Open new browser tab**
2. **Type your domain:** `https://yourdomain.com`
   - Or subdomain: `https://yoursite.hostinger.site`
3. **Press Enter**

#### **What you should see:**
- **Login page** with email input field
- **"Learn Here Free"** heading
- **Clean, professional design**

#### **If you see errors:**
- Check database connection in `config/database.php`
- Verify all files uploaded correctly
- Check file permissions

---

### **4.2 - Test Login System**

#### **Step by step:**
1. **On login page**, enter your whitelisted email
2. **Click** "Continue with Email" button
3. **You should be redirected** to homepage
4. **See batch listings** or "No batches available yet"

#### **Success indicators:**
- ✅ Login works without errors
- ✅ Homepage loads properly  
- ✅ Navigation menu appears
- ✅ "Add Content" or "Admin" options visible

---

### **4.3 - Test Admin Panel**

#### **Step by step:**
1. **Go to:** `yourdomain.com/admin.php`
2. **Should automatically log you in**
3. **See admin dashboard** with tabs:
   - Batches
   - Subjects  
   - Videos
   - Users
   - Adsterra

#### **Success indicators:**
- ✅ Admin panel loads
- ✅ All tabs clickable
- ✅ Database connection working
- ✅ Ready to add content

---

### **4.4 - Add Your First Batch**

#### **Step by step:**
1. **In Admin Panel**, click "Batches" tab
2. **Fill form:**
   - Name: `JEE Main 2025`
   - Description: `Complete preparation for JEE Main exam`
3. **Click** "Add Batch"
4. **Should see success message**

#### **Test on homepage:**
1. **Go to** `yourdomain.com`
2. **Should see your batch** listed
3. **Click on batch** - should work

---

### **4.5 - Enable SSL (Security)**

#### **Step by step:**
1. **In hPanel**, find "SSL" section
2. **Click** "Manage SSL"
3. **Select** your domain
4. **Choose** "Let's Encrypt" (free)
5. **Click** "Enable"
6. **Wait 5-10 minutes** for activation

#### **Force HTTPS redirect:**
1. **Edit** `.htaccess` file in File Manager
2. **Uncomment these lines** (remove #):
```apache
RewriteEngine On
RewriteCond %{HTTPS} off  
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
```
3. **Save file**

---

## 🎉 **SUCCESS CHECKLIST**

### **✅ Database Setup Complete:**
- [ ] MySQL database created
- [ ] Database user created with strong password
- [ ] User connected to database with full privileges
- [ ] 8 tables imported successfully via phpMyAdmin
- [ ] `config/database.php` updated with correct credentials
- [ ] Your email added to whitelist

### **✅ Website Live:**
- [ ] Domain/subdomain loads without errors
- [ ] Login system working with your email
- [ ] Homepage displays properly
- [ ] Admin panel accessible and functional
- [ ] SSL certificate enabled (https://)

### **✅ Ready for Next Steps:**
- [ ] First batch created successfully
- [ ] Platform ready for content addition
- [ ] Ready for Adsterra ad setup
- [ ] Mobile responsiveness working

---

## 🚨 **Troubleshooting Common Issues**

### **Database Connection Error:**
```
Error: Connection failed: Access denied
```
**Solution:**
1. Double-check username/password in `database.php`
2. Verify database user has correct privileges
3. Check database name spelling

### **500 Internal Server Error:**
```
Internal Server Error - The website is temporarily unable
```
**Solution:**
1. Check `.htaccess` file syntax
2. Verify file permissions (644 for files, 755 for folders)
3. Check PHP error logs in hPanel

### **Blank White Page:**
```
Nothing displays, just blank page
```
**Solution:**
1. Check `config/database.php` file exists
2. Verify database connection details
3. Enable error reporting temporarily

### **Login Not Working:**
```
Email not recognized or access denied
```
**Solution:**
1. Verify your email in `whitelisted_emails` table
2. Check spelling exactly matches
3. Clear browser cache and try again

---

## 🎯 **Your Platform is Now Live!**

### **What you have accomplished:**
- ✅ **Professional educational platform** running on shared hosting
- ✅ **Secure authentication system** with email whitelist
- ✅ **Complete admin panel** for content management
- ✅ **Database properly configured** and tested
- ✅ **SSL security** enabled
- ✅ **Ready for monetization** with Adsterra

### **Next steps:**
1. **Add educational content** (subjects, videos)
2. **Setup Adsterra ads** for revenue generation
3. **Customize branding** (logo, colors)
4. **Share with students** and start earning!

**🎉 Congratulations! Your educational video platform is successfully deployed and ready to generate revenue!**