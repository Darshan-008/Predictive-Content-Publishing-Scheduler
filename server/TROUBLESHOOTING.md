# MongoDB Connection Troubleshooting

## Common Error: "bad auth : authentication failed"

This error means your MongoDB Atlas credentials are incorrect. Here's how to fix it:

### Step 1: Check Your MongoDB Atlas Credentials

1. Go to [MongoDB Atlas Dashboard](https://cloud.mongodb.com/)
2. Click "Database Access" in the left menu
3. Find your database user
4. Click the "Edit" button (pencil icon)
5. If you forgot the password, click "Edit Password" and create a new one
6. **Save the username and password** (you'll need them for the connection string)

### Step 2: URL-Encode Special Characters

If your password contains special characters, they must be URL-encoded in the connection string.

**Common special characters that need encoding:**
- `@` becomes `%40`
- `#` becomes `%23`
- `$` becomes `%24`
- `%` becomes `%25`
- `&` becomes `%26`
- `+` becomes `%2B`
- `=` becomes `%3D`
- `?` becomes `%3F`
- `/` becomes `%2F`
- `:` becomes `%3A`
- ` ` (space) becomes `%20`

**Example:**
- Password: `MyP@ss#123`
- URL-encoded: `MyP%40ss%23123`

### Step 3: Update Your .env File

Your `server/.env` file should look like this:

```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/content-spark?retryWrites=true&w=majority
JWT_SECRET=your-secret-key-change-this-in-production
PORT=4000
```

**Important:**
- Replace `username` with your MongoDB Atlas database username
- Replace `password` with your password (URL-encoded if it has special characters)
- Replace `cluster0.xxxxx` with your actual cluster address
- Make sure there are NO spaces around the `=` sign

### Step 4: Get Your Connection String from MongoDB Atlas

The easiest way to get the correct connection string:

1. Go to MongoDB Atlas Dashboard
2. Click "Database" → "Connect"
3. Choose "Connect your application"
4. Select "Node.js" as the driver
5. Copy the connection string (it will look like: `mongodb+srv://<username>:<password>@...`)
6. Replace `<username>` with your actual username
7. Replace `<password>` with your actual password (URL-encoded if needed)
8. Add `/content-spark` before the `?` in the connection string

**Example:**
```
mongodb+srv://myuser:mypass123@cluster0.abc123.mongodb.net/content-spark?retryWrites=true&w=majority
```

### Step 5: Test the Connection

1. Save your `.env` file
2. Stop the server (Ctrl+C if it's running)
3. Start it again: `npm run dev`
4. You should see: `MongoDB connected` (without any errors)

### Step 6: Alternative - Create a New Database User

If you're still having issues, create a new database user with a simple password:

1. Go to MongoDB Atlas → "Database Access"
2. Click "Add New Database User"
3. Choose "Password" authentication
4. Create a username (e.g., `content-spark-user`)
5. Generate a password or create one **without special characters** (e.g., `SimplePass123`)
6. Set privileges: "Atlas admin" or "Read and write to any database"
7. Click "Add User"
8. Use these credentials in your connection string

### Quick Test Command

To test if your connection string works, you can use this Node.js script:

```javascript
// test-connection.js
require('dotenv').config();
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ Connection successful!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ Connection failed:', err.message);
    process.exit(1);
  });
```

Run it with: `node test-connection.js`

### Still Having Issues?

- Make sure your IP address is whitelisted in MongoDB Atlas → "Network Access"
- Verify you're using the correct cluster (check the cluster name in Atlas)
- Try creating a new database user with a simple password (no special characters)
- Check MongoDB Atlas status page for any service issues



