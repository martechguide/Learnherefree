# Learn Here Free - Educational Video Platform

## Hostinger Deployment Guide

यह educational video platform PHP में बना है जो Hostinger shared hosting पर perfectly काम करता है।

### Features ✨

1. **Automatic User Signup** - कोई भी email से automatically account बना सकता है
2. **Admin Panel** - Complete user management system
3. **Video Protection System** - YouTube videos के साथ comprehensive protection
4. **Batch → Subject → Video Structure** - Organized learning content
5. **MySQL Database** - Hostinger के MySQL database के साथ compatible
6. **Responsive Design** - Mobile और desktop दोनों पर perfect

### Database Setup 🗃️

1. Hostinger cPanel में जाएं
2. MySQL Databases section खोलें
3. `database_setup.sql` file को run करें
4. Database credentials check करें:
   - **Database Name**: `u693225584_learning_new`
   - **Username**: `u693225584_webadmin`
   - **Password**: `Admin@91700`

### Deployment Steps 📁

1. **सभी files को download करें** इस LearnHereFree-Complete-Package folder से
2. **Hostinger File Manager** में जाएं या FTP use करें
3. **Root directory** (public_html) में सभी files को copy paste करें
4. **Database setup** करें `database_setup.sql` को run करके
5. **Permissions** check करें (755 for folders, 644 for files)

### File Structure 📂

```
public_html/
├── config/
│   └── database.php          # Database configuration
├── includes/
│   ├── functions.php         # Core functions
│   └── auth.php             # Authentication logic
├── admin/
│   ├── dashboard.php        # Admin dashboard
│   ├── users.php           # User management
│   └── batches.php         # Batch management
├── index.php               # Homepage
├── login.php              # Login/Signup page
├── .htaccess             # Apache configuration
└── database_setup.sql    # Database creation script
```

### Admin Access 👨‍💼

- **Admin Email**: `spguide4you@gmail.com`
- यह email automatically admin बन जाएगा
- Admin Panel access: `/admin/dashboard.php`

### Key Features Explained 🔧

#### 1. Automatic Signup
- कोई भी valid email address से signup कर सकता है
- Manual approval की जरूरत नहीं
- Instant account activation

#### 2. User Management
- Admin panel से users को view, block, या delete कर सकते हैं
- User status tracking (active, blocked, pending)
- Role-based access control

#### 3. Content Management
- Batches create करें (जैसे "JEE 2025", "NEET 2025")
- Subjects add करें batches के अंदर
- YouTube videos embed करें with protection

#### 4. Video Protection
- YouTube video IDs hidden
- Right-click protection
- Mobile responsive protection patches
- Hover-based visibility controls

### Database Tables 📊

1. **users** - User accounts और authentication
2. **sessions** - PHP session storage
3. **batches** - Learning batches/courses
4. **subjects** - Subjects within batches
5. **videos** - Video content with YouTube links
6. **user_progress** - Watch time tracking

### Security Features 🔐

- SQL injection protection with prepared statements
- XSS prevention with htmlspecialchars()
- Session-based authentication
- Admin role verification
- File access restrictions via .htaccess

### Troubleshooting 🔧

#### Database Connection Issues
- Check credentials in `config/database.php`
- Verify database exists in cPanel
- Ensure user has proper permissions

#### File Permissions
- Folders: 755
- PHP files: 644
- .htaccess: 644

#### Login Issues
- Clear browser cache
- Check if database tables exist
- Verify admin email in functions.php

### Support 📞

यदि कोई problem आए तो:
- **Email**: spguide4you@gmail.com
- **Check database_setup.sql** for table structure
- **Verify .htaccess** is working properly

### Version Info ℹ️

- **Platform**: PHP 7.4+ compatible
- **Database**: MySQL 5.7+
- **Hosting**: Optimized for Hostinger shared hosting
- **Framework**: Pure PHP with Bootstrap UI

---

**Note**: यह system production-ready है और Hostinger पर directly deploy हो सकता है। सभी files को root directory में copy करने के बाद, database setup करके तुरंत use कर सकते हैं।