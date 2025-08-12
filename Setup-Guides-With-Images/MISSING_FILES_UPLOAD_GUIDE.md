# 📂 Missing Files Upload Guide

## 🚨 **Critical Issue**
The website is showing "Fatal error: Call to undefined function getBatches()" because **includes/functions.php** file is missing on the hosting server.

## ✅ **Files Currently on Server**
- ✅ index.php
- ✅ login.php (fixed with inline CSS)
- ✅ config/database.php (updated credentials)
- ✅ Database with all tables and data

## ❌ **Files Missing on Server**
- ❌ **includes/auth.php**
- ❌ **includes/functions.php** ← THIS IS CAUSING THE ERROR
- ❌ **assets/logo.png**
- ❌ Other PHP files (admin.php, batch.php, etc.)

## 🎯 **Quick Fix Solution**

### **Option 1: Upload via File Manager (Recommended)**

#### **Step 1: Create includes/ folder**
1. Login to **Hostinger File Manager**
2. Navigate to **public_html/**
3. Click **"+ New Folder"**
4. Name it **"includes"**

#### **Step 2: Upload Critical Files**
1. Open **includes/** folder
2. Click **"Upload Files"**
3. Upload these 2 files:
   - **includes/auth.php**
   - **includes/functions.php**

#### **Step 3: Create assets/ folder**
1. Go back to **public_html/**
2. Create **"assets"** folder
3. Upload **assets/logo.png**

### **Option 2: Upload All Files at Once**

#### **Download Complete Package**
1. Download entire **LearnHereFree-Complete-Package/** folder
2. Extract all files
3. Upload everything to **public_html/**

#### **Complete File List to Upload:**
```
public_html/
├── index.php
├── login.php
├── admin.php
├── batch.php
├── subject.php
├── video.php
├── multi-platform-video.php
├── monetization.php
├── progress.php
├── logout.php
├── config/
│   └── database.php
├── includes/
│   ├── auth.php
│   └── functions.php
└── assets/
    └── logo.png
```

## 🔍 **Verify Upload Success**

### **1. Check File Structure**
In File Manager, verify this structure exists:
```
public_html/
├── includes/ ← Must exist
│   ├── auth.php ← Must exist
│   └── functions.php ← Must exist
└── assets/ ← Must exist
    └── logo.png ← Must exist
```

### **2. Test Website**
1. Visit: `https://learnherefree.online/`
2. Should redirect to login page
3. Should NOT show "Fatal error" anymore

### **3. Test Login**
1. Visit: `https://learnherefree.online/login.php`
2. Enter email: `spguide4you@gmail.com`
3. Should login successfully and redirect to home

## 🚀 **Expected Results After Upload**

### **✅ Success Indicators:**
- ✅ No more "Fatal error" messages
- ✅ Login page shows properly with email input
- ✅ Successful login redirects to home page
- ✅ Home page shows batch listings

### **❌ If Still Error:**
- Check file permissions (should be 644 for PHP files)
- Verify all files are in correct folders
- Check database connection in config/database.php

## 📞 **Need Help?**

### **File Manager Help:**
1. Login to **Hostinger Control Panel**
2. Go to **Files** → **File Manager**
3. Navigate to **public_html/**
4. Use **Upload** button for files
5. Use **New Folder** for directories

### **Database Connection:**
- Host: `localhost`
- Database: `u693225584_learning_new`
- User: `u693225584_webadmin`
- Password: `Admin@917008`

## 🎯 **Priority Action**
**IMMEDIATELY UPLOAD:**
1. **includes/auth.php**
2. **includes/functions.php**

**These two files will fix the current error and make the website functional.**