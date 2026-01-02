# Instagram Integration - Quick Setup Guide

## ✅ Step 1: Credentials Added (DONE!)

You've already added your Instagram credentials to `server/.env`:
- ✅ INSTAGRAM_APP_ID
- ✅ INSTAGRAM_APP_SECRET

## 📋 Step 2: Get Instagram Access Token

To connect your Instagram account, you need an **Access Token**. Here's how:

### Option A: Using Facebook Graph API Explorer (Easiest for Testing)

1. **Go to Graph API Explorer:**
   - Visit: https://developers.facebook.com/tools/explorer/

2. **Select Your App:**
   - Click "Meta App" dropdown at the top
   - Select your Instagram app

3. **Get User Access Token:**
   - Click "Generate Access Token" button
   - Select permissions:
     - `instagram_basic`
     - `instagram_content_publish`
     - `pages_read_engagement`
   - Click "Generate Access Token"
   - **Copy the token** (you'll need it in Step 3)

4. **Get Your Instagram Business Account ID:**
   - In Graph API Explorer, use this query:
     ```
     GET /me/accounts
     ```
   - This shows your Facebook Pages
   - Find the page connected to your Instagram account
   - Use the Page ID as your Account ID

### Option B: Using Facebook Graph API (Programmatic)

For production, you'll need to implement full OAuth flow, but for testing, use Graph API Explorer.

## 🚀 Step 3: Connect Instagram in the App

1. **Start your servers:**
   ```bash
   # Terminal 1 - Backend
   cd server
   npm run dev
   
   # Terminal 2 - Frontend
   npm run dev
   ```

2. **Open the app:**
   - Go to: http://localhost:5173
   - Login to your account

3. **Go to Social Accounts page:**
   - Click "Social Accounts" in the sidebar (or go to `/social-accounts`)
   - You'll see Instagram card with "Connect Instagram" button

4. **Click "Connect Instagram"**

5. **Fill in the form:**
   - **Access Token:** Paste the token from Step 2
   - **Account ID:** Enter your Instagram Business Account ID
   - **Account Name:** (Optional) Your account display name
   - **Username:** (Optional) Your Instagram username

6. **Click "Connect"**

7. **Success!** Your Instagram account is now connected ✅

## 📤 Step 4: Test Publishing

Once connected, you can publish posts:

### Method 1: Using the API directly

```javascript
// In browser console or your code
const response = await fetch('http://localhost:4000/api/social/publish', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${your_token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    platform: 'instagram',
    content: 'Hello from Content Spark! 📱✨'
  })
});
```

### Method 2: Through Scheduled Posts (Coming Soon)

- Schedule a post in the Calendar
- When the time comes, it will automatically publish to Instagram

## 🔍 Step 5: Verify It's Working

1. **Check connected accounts:**
   - Go to Social Accounts page
   - Instagram should show "Connected" badge
   - You should see your account name/username

2. **Test publish:**
   - Try publishing a test post
   - Check your Instagram account to see if it posted

## ⚠️ Important Notes

### Instagram Requirements:
- ✅ You need an **Instagram Business Account** (not personal)
- ✅ Your Instagram must be connected to a **Facebook Page**
- ✅ The app needs proper permissions approved by Facebook

### Token Expiration:
- User Access Tokens expire (usually 1-2 hours)
- For production, implement token refresh
- Long-lived tokens last 60 days

### Production Setup:
For production use, you need:
1. Full OAuth 2.0 flow implementation
2. Facebook App Review approval
3. HTTPS endpoints for callbacks
4. Token refresh mechanism

## 🐛 Troubleshooting

**"Account not found" error:**
- Make sure you're using the correct Account ID (Instagram Business Account ID)
- Verify the access token is valid

**"Token expired" error:**
- Generate a new token from Graph API Explorer
- Reconnect your account

**"Permission denied" error:**
- Check that you selected the right permissions
- Make sure your app has Instagram product added
- Verify your Instagram account is a Business account

## 📚 Next Steps

1. ✅ Credentials added to .env
2. ✅ Get access token from Graph API Explorer
3. ✅ Connect account in the app
4. ✅ Test publishing
5. 🔄 Implement automatic publishing from scheduled posts
6. 🔄 Add engagement data fetching

## 🎯 Quick Test Checklist

- [ ] Server running (`npm run dev` in server folder)
- [ ] Frontend running (`npm run dev` in root)
- [ ] Logged into the app
- [ ] Instagram credentials in `server/.env`
- [ ] Access token from Graph API Explorer
- [ ] Instagram Business Account ID
- [ ] Connected Instagram in Social Accounts page
- [ ] Tested publishing a post

You're all set! 🎉



