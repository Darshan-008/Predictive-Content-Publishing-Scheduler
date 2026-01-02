# How to Connect Social Media Accounts

This guide will walk you through connecting your Instagram, LinkedIn, and Twitter accounts to Content Spark.

## 📱 Quick Start

1. **Go to Social Accounts Page** - Click "Social Accounts" in the sidebar
2. **Click "Connect"** on the platform you want to connect
3. **Get your credentials** (see detailed instructions below)
4. **Paste credentials** in the connection dialog
5. **Click "Connect"** - Done! ✅

---

## 📸 Instagram Connection

### Prerequisites
- ✅ Instagram Business Account (not personal)
- ✅ Facebook Page connected to your Instagram account
- ✅ Facebook Developer Account

### Step-by-Step:

#### Step 1: Get Access Token

1. **Open Facebook Graph API Explorer**
   - Go to: https://developers.facebook.com/tools/explorer/

2. **Select Your App**
   - Click the "Meta App" dropdown at the top
   - Select your Instagram/Facebook app

3. **Generate Access Token**
   - Click "Generate Access Token" button
   - Select these permissions:
     - `instagram_basic`
     - `instagram_content_publish`
     - `pages_read_engagement`
   - Click "Generate Access Token"
   - **Copy the token** (you'll need this!)

#### Step 2: Get Instagram Business Account ID

1. **In Graph API Explorer**, run this query:
   ```
   GET /me/accounts
   ```

2. **Find Your Page**
   - Look for the Facebook Page connected to your Instagram
   - Copy the `id` field (this is your Account ID)

#### Step 3: Connect in App

1. Click "Connect Instagram" button
2. Paste your **Access Token**
3. Paste your **Account ID** (from Step 2)
4. (Optional) Add Account Name and Username
5. Click "Connect"

**Done!** Your Instagram account is now connected.

---

## 🐦 Twitter Connection

### Prerequisites
- ✅ Twitter Developer Account
- ✅ Twitter App created

### Step-by-Step:

#### Step 1: Get Bearer Token

1. **Go to Twitter Developer Portal**
   - Visit: https://developer.twitter.com/en/portal/dashboard

2. **Create/Select App**
   - Create a new project and app (or use existing)
   - Go to your app settings

3. **Get Bearer Token**
   - Navigate to "Keys and tokens" tab
   - Generate a "Bearer Token" (OAuth 2.0)
   - **Copy the Bearer Token**

#### Step 2: Get User ID (Optional - Auto-detected)

The User ID will be automatically fetched when you connect, but you can also get it manually:

1. Use your Bearer Token to call:
   ```
   GET /2/users/me
   ```
2. The response includes your User ID

#### Step 3: Connect in App

1. Click "Connect Twitter" button
2. Paste your **Bearer Token** (from Step 1)
3. (Optional) Add Account ID, Name, or Username
4. Click "Connect"

**Done!** Your Twitter account is now connected.

---

## 💼 LinkedIn Connection

### Prerequisites
- ✅ LinkedIn Developer Account
- ✅ LinkedIn App created

### Step-by-Step:

#### Step 1: Get Access Token

1. **Go to LinkedIn Developers**
   - Visit: https://www.linkedin.com/developers/apps

2. **Create/Select App**
   - Create a new app or select existing
   - Note your Client ID and Client Secret

3. **Get Access Token via OAuth**
   - Use OAuth 2.0 flow to get an access token
   - Required permission: `w_member_social`
   - You can use tools like Postman or OAuth 2.0 Playground
   - **Copy the access token**

#### Step 2: Get Person ID (Optional - Auto-detected)

1. Call this endpoint with your access token:
   ```
   GET /v2/me
   ```
2. The response includes your Person ID
3. We'll automatically convert it to URN format if needed

#### Step 3: Connect in App

1. Click "Connect LinkedIn" button
2. Paste your **Access Token**
3. (Optional) Add Person ID, Account Name, or Username
4. Click "Connect"

**Done!** Your LinkedIn account is now connected.

---

## ✅ Verify Connection

After connecting, you should see:

1. ✅ **Green "Connected" badge** on the platform card
2. ✅ **Account name/username** displayed
3. ✅ **Statistics and Best Times** tabs appear (if you have published posts)

---

## 🔍 Troubleshooting

### "Invalid access token" error
- **Solution:** Generate a new token - tokens expire after 1-2 hours
- Make sure you selected the correct permissions

### "Account not found" error
- **Instagram:** Make sure you're using the Instagram Business Account ID (not Page ID)
- **Twitter:** Verify your User ID is correct
- **LinkedIn:** Check that your Person ID is in the correct format

### "Permission denied" error
- **Solution:** Make sure you selected all required permissions when generating the token
- For Instagram: Verify your account is a Business account connected to a Facebook Page

### Token expired
- **Solution:** Tokens expire after 1-2 hours (short-lived) or 60 days (long-lived)
- Simply reconnect your account with a new token

---

## 📊 After Connecting

Once connected, you can:

1. **View Statistics** - See followers, posts, engagement metrics
2. **See Best Times** - Get recommendations for optimal posting times
3. **Publish Posts** - Post directly to your connected accounts
4. **Schedule Posts** - Schedule content for future publishing

---

## 🔐 Security Notes

- ⚠️ **Never share your access tokens** publicly
- ⚠️ Tokens are stored securely in the database
- ⚠️ For production, implement full OAuth 2.0 flow
- ⚠️ Consider implementing token refresh for long-term use

---

## 💡 Quick Reference

| Platform | Access Token Source | Account ID Source |
|----------|-------------------|-------------------|
| **Instagram** | Facebook Graph API Explorer | `/me/accounts` → Page ID |
| **Twitter** | Twitter Developer Portal | Auto-detected from token |
| **LinkedIn** | OAuth 2.0 flow | `/v2/me` → Person ID |

---

**Need Help?** Check the detailed instructions in the app's "How to Connect" section on the Social Accounts page.


