# Fix Your MongoDB Connection String

## Current Issue

Your `.env` file has a connection string with placeholders or incorrect format. Here's how to fix it:

## Step-by-Step Fix

### Option 1: Get Connection String from MongoDB Atlas (Easiest)

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
2. Click **"Database"** in the left menu
3. Click **"Connect"** button on your cluster
4. Select **"Connect your application"**
5. Copy the connection string shown (it will have `<password>` placeholder)
6. Replace `<password>` with your actual database user password
7. Add `/content-spark` before the `?` in the connection string
8. Replace `?appName=Cluster0` with `?retryWrites=true&w=majority`

### Option 2: Manual Format

Your connection string should follow this exact format:

```
mongodb+srv://USERNAME:PASSWORD@cluster0.mr2oqmx.mongodb.net/content-spark?retryWrites=true&w=majority
```

**Replace:**
- `USERNAME` - Your MongoDB Atlas database username
- `PASSWORD` - Your database user password (URL-encode special characters)
- `cluster0.mr2oqmx` - Your cluster address (keep as is if this is yours)

### Important: URL-Encoding Passwords

If your password contains special characters, encode them:

| Character | Encoded |
|-----------|---------|
| @         | %40     |
| #         | %23     |
| $         | %24     |
| %         | %25     |
| &         | %26     |
| +         | %2B     |
| =         | %3D     |
| ?         | %3F     |
| /         | %2F     |
| :         | %3A     |
| space     | %20     |

**Example:**
- Password: `MyP@ss#123`
- URL-encoded: `MyP%40ss%23123`
- Full URI: `mongodb+srv://myuser:MyP%40ss%23123@cluster0.mr2oqmx.mongodb.net/content-spark?retryWrites=true&w=majority`

### Your .env File Should Look Like:

```env
MONGO_URI=mongodb+srv://your-username:your-password@cluster0.mr2oqmx.mongodb.net/content-spark?retryWrites=true&w=majority
JWT_SECRET=supersecret
PORT=4000
```

**Make sure:**
- No spaces around the `=` sign
- Password is URL-encoded if it has special characters
- Database name `/content-spark` is included before the `?`
- Query parameters are `?retryWrites=true&w=majority`

### Quick Test

After updating your `.env` file:

1. Save the file
2. Run: `npm run dev`
3. You should see: `MongoDB connected` (without errors)

If you still get authentication errors, double-check:
- Username and password are correct
- Password special characters are URL-encoded
- Database user exists in MongoDB Atlas → Database Access



