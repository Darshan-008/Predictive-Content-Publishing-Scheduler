# Quick Start Guide

Follow these steps to run the Content Spark application.

## Prerequisites

- Node.js 18+ installed ([Download](https://nodejs.org/))
- MongoDB Atlas account (free tier works) ([Sign up](https://cloud.mongodb.com/))

## Step 1: Set up MongoDB Atlas

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/) and sign up/login
2. Create a new cluster (free tier M0 is fine)
3. Create a database user:
   - Go to "Database Access" → "Add New Database User"
   - Choose "Password" authentication
   - Create a username and password (save these!)
4. Allow network access:
   - Go to "Network Access" → "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0) for development
5. Get your connection string:
   - Go to "Database" → "Connect" → "Connect your application"
   - Copy the connection string (it looks like: `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/...`)

## Step 2: Install Dependencies

Open a terminal in the project root and run:

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

## Step 3: Configure Environment Variables

### Backend Configuration

Create a file named `.env` in the `server` folder:

```bash
cd server
```

Create `.env` file with this content (replace with your MongoDB connection string):

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/content-spark?retryWrites=true&w=majority
JWT_SECRET=your-secret-key-change-this-in-production-use-random-string
PORT=4000
```

**Important:** 
- Replace `<username>` and `<password>` with your MongoDB Atlas database user credentials
- Replace `cluster0.xxxxx` with your actual cluster address
- Use a strong random string for `JWT_SECRET` in production (you can generate one with: `openssl rand -base64 32`)

### Frontend Configuration (Optional)

Create a `.env` file in the root directory (only if you want to change the API URL):

```env
VITE_API_URL=http://localhost:4000/api
```

The frontend defaults to `http://localhost:4000/api` if this is not set.

## Step 4: Start the Application

You need **two terminal windows** - one for the backend and one for the frontend.

### Terminal 1: Start Backend Server

```bash
cd server
npm run dev
```

You should see:
```
MongoDB connected
Server listening on port 4000
```

### Terminal 2: Start Frontend

Open a new terminal window in the project root:

```bash
npm run dev
```

You should see:
```
  VITE v5.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## Step 5: Access the Application

1. Open your browser and go to: `http://localhost:5173`
2. You'll see the login page
3. Click "Sign Up" to create a new account
4. After registration, you'll be logged in automatically

## Troubleshooting

### Backend won't start

- **"Invalid or missing MONGO_URI"**: Make sure the `.env` file exists in the `server` folder and has the correct `MONGO_URI`
- **"MongoDB connection error"**: 
  - Check your MongoDB Atlas connection string
  - Verify your IP address is allowed in MongoDB Atlas Network Access
  - Make sure your database user password is correct
- **Port already in use**: Change the `PORT` in `server/.env` to a different port (e.g., 4001)

### Frontend can't connect to backend

- Make sure the backend is running on port 4000
- Check that `VITE_API_URL` in frontend `.env` matches your backend URL
- Check browser console for CORS errors (the backend should handle CORS, but verify it's enabled)

### "Module not found" errors

- Run `npm install` in both root and `server` directories
- Delete `node_modules` folders and reinstall:
  ```bash
  rm -rf node_modules server/node_modules
  npm install
  cd server && npm install
  ```

## Development Commands

### Backend
- `npm run dev` - Start development server with auto-reload
- `npm run build` - Build for production
- `npm start` - Start production server (after build)

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## Stopping the Application

- Press `Ctrl+C` in both terminal windows to stop the servers

## Next Steps

Once the application is running:
1. Create an account
2. Explore the dashboard
3. Create your first post
4. Schedule posts using the calendar
5. View analytics
6. Try AI recommendations

Enjoy using Content Spark! 🚀



