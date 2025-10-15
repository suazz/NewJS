# 🔍 Debug Cross-Device Job Sync

## Quick Diagnostics:

### **Step 1: Check Browser Console**

On **Device 2** (where jobs don't show):

1. Press **F12** to open Developer Tools
2. Go to **Console** tab
3. Look for any errors (red text)
4. **Refresh the page** and watch for new errors

**What to look for:**
- Any errors mentioning "jobs" or "getJobs"
- Any errors mentioning "API"
- Any red error messages at all

---

### **Step 2: Check User ID**

In the **Console** tab on both devices, paste this:

```javascript
const user = JSON.parse(localStorage.getItem('currentUser'));
console.log('User ID:', user.id, 'Username:', user.username);
```

**Expected result:**
```
User ID: 1 Username: HenryS
```

✅ **Both devices should show THE SAME User ID number**

If they're different → That's the problem! You created separate accounts.

---

### **Step 3: Check API Jobs Directly**

In your browser, visit this URL (replace YOUR_USER_ID with the number from Step 2):

```
https://shiftflow.infinityfreeapp.com/api/jobs.php?user_id=YOUR_USER_ID
```

**Example:** If User ID is `1`, visit:
```
https://shiftflow.infinityfreeapp.com/api/jobs.php?user_id=1
```

**What you should see:**
```json
{
  "jobs": [
    {
      "id": "abc123",
      "title": "Test Job",
      "client_name": "Test Client",
      ...
    }
  ]
}
```

**If you see `{"jobs": []}`** → Jobs aren't in the database for that user

**If you see an error** → API is not working properly

---

### **Step 4: Check Database**

Go to **phpMyAdmin** in InfinityFree:

1. Select database: `if0_38527655_epiz_12345678_fieldtech`
2. Click on `users` table → Browse
3. **How many users do you see?** (Should be 1 if you only created "HenryS" once)
4. Click on `jobs` table → Browse
5. **Do you see any jobs?**
6. **Check the `user_id` column** in jobs - does it match the user ID from the users table?

---

## 📝 Please provide:

1. **Console errors** (screenshot or copy/paste)
2. **User IDs** from both devices (the number)
3. **What you see** when visiting the jobs.php URL
4. **How many users** in the database
5. **How many jobs** in the database

This will tell us exactly what's wrong! 🎯

