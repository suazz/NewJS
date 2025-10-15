# 🔐 PIN Authentication - Upload Instructions

## ✅ What Was Added:
- **4-digit PIN authentication** for all user accounts
- Users must create a PIN when registering
- Users must enter their PIN when logging in
- Beautiful PIN entry modal with numeric keypad support
- Server-side PIN validation

---

## 📤 Files to Upload via FTP

### 1. **Update Database First** (IMPORTANT!)

Go to **phpMyAdmin** in InfinityFree and run this SQL:

```sql
ALTER TABLE `users` ADD COLUMN `pin` VARCHAR(4) DEFAULT NULL AFTER `email`;
```

Or import the file: `database/add-pin-column.sql`

---

### 2. **Upload These Files to InfinityFree**

Connect to FTP and upload these files from your `deploy/` folder:

#### **Upload to `htdocs/`** (overwrite existing files):
```
deploy/index.html
deploy/asset-manifest.json
deploy/static/css/*  (all CSS files)
deploy/static/js/*   (all JS files)
```

#### **Upload to `htdocs/api/`** (overwrite existing):
```
deploy/api/auth.php
deploy/api/config.php  (already has correct credentials)
```

---

## 🚀 Quick Upload Steps:

### **Method 1: Upload Everything (Easiest)**
1. Open FileZilla
2. Connect to InfinityFree FTP
3. Navigate to `htdocs/` on right side
4. Select ALL files in `deploy/` folder on left side
5. Drag to right side (overwrite all)
6. Wait for upload to complete

### **Method 2: Upload Only Changed Files**
1. Open FileZilla
2. Upload to `htdocs/`:
   - `index.html`
   - `asset-manifest.json`
   - `static/css/main.4aa6849e.css`
   - `static/css/main.4aa6849e.css.map`
   - `static/js/main.6d739402.js`
   - `static/js/main.6d739402.js.map`

3. Upload to `htdocs/api/`:
   - `auth.php`

---

## 🧪 Testing After Upload:

1. Go to: https://shiftflow.infinityfreeapp.com/
2. **Hard refresh**: Press `Ctrl + Shift + R` (or `Cmd + Shift + R` on Mac)
3. Click **"Create New Account"**
4. You should now see a **"Create 4-Digit PIN"** field! ✅
5. Create an account with username, email, and 4-digit PIN
6. Log out and try logging back in
7. You should be prompted to enter your PIN! 🔐

---

## 🎯 What Users Will Experience:

### **Creating Account:**
- Username field
- Email field
- **4-Digit PIN field** (new!)
- PIN must be exactly 4 numbers

### **Logging In:**
1. Click on their username
2. **PIN modal appears**
3. Enter 4-digit PIN
4. Access granted! ✅

---

## ⚠️ Important Notes:

1. **Existing users without PINs** won't be able to log in (database column is NULL)
   - Solution: Either have them create new accounts, or manually update their PIN in phpMyAdmin

2. **PINs are stored as plain text** (4 digits only)
   - For production, consider hashing PINs for better security

3. **Make sure to run the SQL update** before uploading the new files!

---

## 📁 All Updated Files:

**Backend:**
- `api/auth.php` - Added PIN validation
- `database/add-pin-column.sql` - Database update script

**Frontend:**
- `src/pages/LoginPage.tsx` - Added PIN input fields and modal
- `src/contexts/AuthContext.tsx` - Updated to handle PIN
- `src/services/ApiService.ts` - Updated API calls with PIN

**Ready to Deploy:**
- `deploy/` folder contains all ready-to-upload files

---

## 🎉 You're Done!

After uploading, your users will have a secure 4-digit PIN authentication system!

Questions? Just ask! 😊

