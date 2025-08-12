# HOSTINGER DEPLOYMENT INSTRUCTIONS

## Step-by-Step Deployment Guide

### Phase 1: Database Setup (5 minutes)

1. **Login to Hostinger cPanel**
   - Go to your domain's cPanel
   - Navigate to "MySQL Databases"

2. **Verify Database Details**
   - Database Name: `u693225584_learning_new`
   - Username: `u693225584_webadmin`
   - Password: `Admin@91700`

3. **Run Database Setup**
   - Open phpMyAdmin from cPanel
   - Select your database `u693225584_learning_new`
   - Click "SQL" tab
   - Copy and paste entire content of `database_setup.sql`
   - Click "Go" to execute

### Phase 2: File Upload (10 minutes)

1. **Download All Files**
   - Download complete `LearnHereFree-Complete-Package` folder
   - Extract if compressed

2. **Upload to Hostinger**
   - Option A: Use File Manager in cPanel
   - Option B: Use FTP client (like FileZilla)

3. **File Placement**
   ```
   public_html/
   ├── config/database.php
   ├── includes/functions.php
   ├── includes/auth.php
   ├── admin/dashboard.php
   ├── admin/users.php
   ├── index.php
   ├── login.php
   ├── .htaccess
   └── [all other files]
   ```

### Phase 3: Verification (2 minutes)

1. **Test Database Connection**
   - Visit: `yourdomain.com/login.php`
   - Try to login with any email

2. **Test Admin Access**
   - Login with: `spguide4you@gmail.com`
   - Should automatically get admin role
   - Visit: `yourdomain.com/admin/dashboard.php`

3. **Test User Management**
   - Create a test account
   - Check if it appears in admin panel

### Phase 4: Content Setup (Optional)

1. **Add Sample Batches**
   - Go to Admin Panel → Batch Management
   - Create your first batch (e.g., "JEE 2025")

2. **Add Subjects**
   - Inside batch, add subjects (e.g., "Physics", "Chemistry")

3. **Add Videos**
   - Add YouTube video URLs
   - Test video protection system

## Quick Verification Checklist ✅

- [ ] Database tables created successfully
- [ ] Login page loads without errors
- [ ] Can create new account via email
- [ ] Admin email gets admin privileges
- [ ] Admin panel accessible
- [ ] User management works
- [ ] File permissions correct (755/644)

## Common Issues & Solutions

### Database Connection Failed
**Problem**: "Connection failed" error on login page
**Solution**: 
- Verify database credentials in `config/database.php`
- Check if database exists in cPanel
- Ensure database user has proper permissions

### 404 Errors
**Problem**: Pages show 404 error
**Solution**:
- Check if `.htaccess` file uploaded correctly
- Verify Apache mod_rewrite is enabled
- Ensure files are in correct directory structure

### Login Not Working
**Problem**: Can't login with email
**Solution**:
- Check if database tables exist
- Verify `database_setup.sql` ran completely
- Clear browser cache and cookies

### Admin Access Denied
**Problem**: Admin panel shows "Access Denied"
**Solution**:
- Check if email is in admin list (`includes/functions.php`)
- Logout and login again
- Verify user role in database

## File Permissions (If needed)

```bash
find public_html -type d -exec chmod 755 {} \;
find public_html -type f -exec chmod 644 {} \;
chmod 644 public_html/.htaccess
```

## Final Test URL Structure

After deployment, these URLs should work:

- **Homepage**: `yourdomain.com`
- **Login**: `yourdomain.com/login`
- **Admin**: `yourdomain.com/admin/dashboard`
- **User Management**: `yourdomain.com/admin/users`

## Success Indicators

✅ **Deployment Successful** if:
1. Login page loads without PHP errors
2. Can create account with any email
3. `spguide4you@gmail.com` gets admin access
4. Admin panel shows user statistics
5. Can view/manage users from admin panel

## Support Contact

If any step fails:
- **Email**: spguide4you@gmail.com  
- **Include**: Error message screenshot
- **Include**: Which step failed
- **Include**: Your domain name

---

**Estimated Total Time**: 15-20 minutes
**Technical Level**: Beginner friendly
**Hosting Compatibility**: Hostinger shared hosting optimized