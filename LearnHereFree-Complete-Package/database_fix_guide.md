# Database Connection Fix Guide

## Problem: Password Authentication Failed

The error shows: `Access denied for user 'u693225584_dbuser'@'localhost'`

This means the password in database.php doesn't match the actual database user password.

## Solution: Create New Database User

### Step 1: Go to Database Creation Form
1. In Hostinger hPanel, go to "Databases" → "Management"
2. Scroll up to find "Create a New MySQL Database And Database User" section
3. You'll see a form like this:

```
MySQL database name: [u693225584_] [           ]
MySQL username:      [u693225584_] [           ]  
Password:            [           ] [👁]
                     [Create]
```

### Step 2: Create New User Only
Since database already exists, we only need new user:

1. Database name: Leave empty (we'll use existing)
2. Username field: Type `webuser`
3. Password field: Type `Golu@917008`
4. Click "Create"

### Step 3: Assign New User to Existing Database
After creation:
1. Find your database `u693225584_learning_platform` in the list
2. Click "+ Assign" next to it
3. Select user: `u693225584_webuser`  
4. Grant: ALL PRIVILEGES
5. Click "Assign"

### Step 4: Update database.php
Change this line in config/database.php:
```php
$username = 'u693225584_webuser';  // New username
```

### Alternative: Password Reset
If you remember creating the original password differently:
1. Try common passwords you might have used
2. Or create completely new user as above

## Expected Result
After fixing, website should load properly at learnherefree.online