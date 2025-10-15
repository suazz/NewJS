# 🔧 Fixing "Failed to load users - Check API connection"

## ✅ **Good News!**
Your site loads! This means:
- ✅ Files uploaded correctly
- ✅ `.htaccess` working
- ✅ React app running

## ❌ **The Problem**
The API can't connect to the database.

---

## 🛠️ **Step-by-Step Fix**

### **Step 1: Find Your EXACT Database Name**

1. Go to InfinityFree Control Panel
2. Click "MySQL Databases"
3. Look for your database name - it will look like:
   ```
   if0_38527655_XXXXXXXX
   ```
   Where `XXXXXXXX` is a unique suffix

4. **Copy the ENTIRE database name** (including `if0_38527655_`)

---

### **Step 2: Update config.php**

You have TWO options:

#### **Option A: Edit via FTP (Recommended)**

1. Open FileZilla
2. Connect to your FTP
3. Navigate to `htdocs/api/config.php`
4. Right-click → View/Edit
5. Find line 6:
   ```php
   define('DB_NAME', 'if0_38527655_epiz_12345678_fieldtech');
   ```
6. Replace with your ACTUAL database name from Step 1:
   ```php
   define('DB_NAME', 'if0_38527655_YOURDBNAME');
   ```
7. **Also check line 8** - Make sure password is correct:
   ```php
   define('DB_PASS', 'TWlJoxzROB');
   ```
   If you changed your MySQL password, update it here!

8. Save the file
9. FileZilla will ask to upload - click YES

#### **Option B: Edit Locally and Re-upload**

1. On your computer, open:
   ```
   C:\Users\henry\OneDrive\Desktop\CODE\New SST Tool\deploy\api\config.php
   ```
2. Update line 6 with your real database name
3. Update line 8 with your real password (if different)
4. Save the file
5. Re-upload ONLY the `api/config.php` file via FTP

---

### **Step 3: Verify Database Details**

In your `config.php`, make sure these match InfinityFree:

```php
define('DB_HOST', 'sql101.infinityfree.com');     // ← Check this!
define('DB_NAME', 'if0_38527655_YOURDBNAME');     // ← Your REAL db name
define('DB_USER', 'if0_38527655');                // ← Should match username
define('DB_PASS', 'TWlJoxzROB');                  // ← Your REAL password
```

**To find these:**
1. InfinityFree Control Panel
2. MySQL Databases section
3. You'll see all the details there

---

### **Step 4: Test the API Directly**

Open your browser and go to:
```
https://YOUR-DOMAIN.infinityfreeapp.com/api/auth.php
```

**Expected Results:**

✅ **SUCCESS - You should see:**
```json
{"users":[]}
```
or
```json
{"users":[{"id":1,"username":"test","email":"test@example.com"}]}
```

❌ **ERROR - If you see:**
- "Database connection failed" → Wrong credentials in config.php
- "404 Not Found" → api folder not uploaded
- "500 Internal Server Error" → Check PHP error logs

---

### **Step 5: Check Database Was Imported**

1. InfinityFree Control Panel → phpMyAdmin
2. Select your database
3. Click "Structure" tab
4. You should see these tables:
   - `users`
   - `jobs`
   - `lock_tracker_data`
   - `lock_tracker_history`
   - `lock_tracker_notes`
   - `sst_job_data`
   - `invoice_generator_data`
   - `pdf_templates_data`

**If you DON'T see these tables:**
1. Click "Import" tab
2. Choose file: `database/schema.sql` from your computer
3. Click "Go"
4. Wait for success message

---

### **Step 6: Refresh Your Site**

After fixing `config.php`:
1. Go back to your site
2. Press Ctrl+F5 to hard refresh
3. The error should be gone!

---

## 🎯 **Most Common Issues**

### Issue 1: Wrong Database Name
**Symptom:** "Database connection failed"
**Fix:** Double-check database name in InfinityFree matches config.php exactly

### Issue 2: Wrong Password
**Symptom:** "Access denied for user"
**Fix:** Update `DB_PASS` in config.php with correct password

### Issue 3: Tables Not Created
**Symptom:** "Table 'users' doesn't exist"
**Fix:** Import `database/schema.sql` via phpMyAdmin

### Issue 4: Wrong Database Host
**Symptom:** "Can't connect to MySQL server"
**Fix:** Check `DB_HOST` - should be `sql101.infinityfree.com` or similar

---

## 📋 **Quick Checklist**

- [ ] Found my exact database name from InfinityFree
- [ ] Updated `api/config.php` line 6 with real database name
- [ ] Verified password in `api/config.php` line 8 is correct
- [ ] Verified database host in line 5 is correct
- [ ] Re-uploaded `api/config.php` via FTP
- [ ] Imported `database/schema.sql` via phpMyAdmin
- [ ] Tested API directly: `https://mydomain.com/api/auth.php`
- [ ] Refreshed my site (Ctrl+F5)

---

## 🆘 **Still Not Working?**

### Enable Error Display

Temporarily add this to the TOP of `api/config.php` (after `<?php`):

```php
<?php
error_reporting(E_ALL);
ini_set('display_errors', 1);
```

This will show you the exact error message. Then:
1. Re-upload `config.php`
2. Visit your site
3. Check what error appears
4. Fix based on the error message

**Don't forget to remove these lines after debugging!**

---

## 📝 **What Your config.php Should Look Like**

Here's a template with YOUR actual InfinityFree credentials:

```php
<?php
// Database Configuration for InfinityFree

define('DB_HOST', 'sql101.infinityfree.com');           // ← From InfinityFree MySQL page
define('DB_NAME', 'if0_38527655_XXXXX');                // ← REPLACE XXXXX with your actual suffix
define('DB_USER', 'if0_38527655');                      // ← Should match your account
define('DB_PASS', 'YOUR_ACTUAL_PASSWORD');              // ← REPLACE with your MySQL password

// CORS Headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

// ... rest of the file ...
```

---

## 🎯 **Your Next Steps**

1. **Go to InfinityFree → MySQL Databases**
2. **Copy your exact database name**
3. **Edit `api/config.php` via FTP or File Manager**
4. **Update line 6 with the real database name**
5. **Save and test!**

**Once you fix the database name, everything will work!** 🚀

