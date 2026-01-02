# Environment Variables Setup

## Location

Add your Instagram (and other platform) credentials to the **`server/.env`** file.

## File Location

```
content-spark/
  └── server/
      └── .env    ← ADD YOUR CREDENTIALS HERE
```

## How to Create/Edit the File

1. Navigate to the `server` folder in your project
2. Create a file named `.env` (if it doesn't exist)
3. Add your credentials following the format below

## Complete .env File Example

Your `server/.env` file should look like this:

```env
# MongoDB Atlas Connection String
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/content-spark?retryWrites=true&w=majority

# JWT Secret for authentication
JWT_SECRET=your-secret-key-change-this-in-production

# Server Port (optional, defaults to 4000)
PORT=4000

# LinkedIn OAuth Credentials (optional - if you want LinkedIn integration)
LINKEDIN_CLIENT_ID=your_linkedin_client_id
LINKEDIN_CLIENT_SECRET=your_linkedin_client_secret

# Twitter OAuth Credentials (optional - if you want Twitter integration)
TWITTER_CLIENT_ID=your_twitter_client_id
TWITTER_CLIENT_SECRET=your_twitter_client_secret

# Instagram OAuth Credentials (optional - if you want Instagram integration)
INSTAGRAM_APP_ID=your_instagram_app_id_here
INSTAGRAM_APP_SECRET=your_instagram_app_secret_here
```

## Instagram Credentials Format

Add these two lines to your `server/.env` file:

```env
INSTAGRAM_APP_ID=123456789012345
INSTAGRAM_APP_SECRET=abc123def456ghi789jkl012mno345pqr
```

**Replace:**
- `123456789012345` with your actual Instagram App ID
- `abc123def456ghi789jkl012mno345pqr` with your actual Instagram App Secret

## Steps to Add Instagram Credentials

1. **Open or create the file:**
   - Go to `server` folder
   - Open `.env` file in a text editor (or create it if it doesn't exist)

2. **Add the credentials:**
   - Add these two lines at the end of the file:
     ```
     INSTAGRAM_APP_ID=your_actual_app_id
     INSTAGRAM_APP_SECRET=your_actual_app_secret
     ```
   - Replace `your_actual_app_id` and `your_actual_app_secret` with your real values

3. **Save the file**

4. **Restart your server:**
   - Stop the server (Ctrl+C)
   - Start it again: `npm run dev`

## Important Notes

- ✅ The `.env` file should be in the `server` folder, NOT in the root folder
- ✅ Never share your `.env` file or commit it to Git (it should be in `.gitignore`)
- ✅ Use exact values from Facebook Developer Portal (no spaces, no quotes)
- ✅ Restart the server after changing `.env` file

## Where to Get Instagram Credentials

1. Go to https://developers.facebook.com/apps/
2. Create a new app or select existing app
3. Go to **Settings** → **Basic**
4. Find:
   - **App ID** (this is your `INSTAGRAM_APP_ID`)
   - **App Secret** (click "Show" to reveal, this is your `INSTAGRAM_APP_SECRET`)

## Example

If your App ID is `987654321012345` and App Secret is `xyz789abc456def123`, your `.env` file should have:

```env
INSTAGRAM_APP_ID=987654321012345
INSTAGRAM_APP_SECRET=xyz789abc456def123
```

**No quotes, no spaces, just the values directly!**

## Verify It's Working

After adding credentials and restarting the server, check that:
- Server starts without errors
- No "undefined" errors related to Instagram credentials
- You can use Instagram-related API endpoints



