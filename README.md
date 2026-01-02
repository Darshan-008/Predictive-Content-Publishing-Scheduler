# Predictive Content Publishing Scheduler

A comprehensive AI-powered content scheduling and analytics platform that analyzes past engagement patterns and recommends optimal publishing times and catchy headlines using OpenAI or Claude AI.

## 🚀 Features

### Core Functionality
- **AI-Powered Recommendations**: Uses OpenAI or Claude to analyze engagement patterns and suggest optimal posting times
- **Smart Headline Generation**: AI-generated catchy headlines tailored to each platform
- **Drag-and-Drop Calendar**: FullCalendar.io integration for intuitive post scheduling
- **Real-Time Analytics**: Dashboard showing historical posts, engagement metrics, and performance trends
- **CSV Export**: Export scheduled posts and published posts with engagement data
- **Mock Publishing API**: Simulate publishing posts with automatic engagement generation

### Key Components
- React dashboard with historical posts view
- Engagement metrics visualization (charts and graphs)
- Interactive calendar with drag-and-drop scheduling
- MongoDB storage for posts, engagements, and scheduled posts
- AI service integration (OpenAI/Claude) for recommendations
- Auto-fill headline feature in scheduler
- Sample data generator for testing

## 📋 Prerequisites

- Node.js 18+ and npm/yarn
- MongoDB (local or MongoDB Atlas)
- OpenAI API key OR Anthropic (Claude) API key (optional - falls back to mock)

## 🛠️ Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd content-spark
   ```

2. **Install frontend dependencies**
   ```bash
   npm install
   ```

3. **Install backend dependencies**
   ```bash
   cd server
   npm install
   ```

4. **Set up environment variables**

   Create `server/.env`:
   ```env
   MONGO_URI=mongodb://localhost:27017/content-spark
   # OR for MongoDB Atlas:
   # MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/<dbname>?retryWrites=true&w=majority
   
   JWT_SECRET=your-secret-key-here
   PORT=4000
   
   # AI Configuration (optional)
   AI_PROVIDER=openai  # or 'claude' or 'mock' (default)
   OPENAI_API_KEY=sk-...  # If using OpenAI
   # OR
   ANTHROPIC_API_KEY=sk-ant-...  # If using Claude
   ```

   Create `.env` in root (for frontend):
   ```env
   VITE_API_URL=http://localhost:4000/api
   ```

5. **Start MongoDB** (if using local MongoDB)
   ```bash
   mongod
   ```

6. **Generate sample data** (optional)
   ```bash
   cd server
   npm run generate-sample-data
   ```
   This creates:
   - 25 published posts with engagement metrics
   - 5 draft posts
   - 10 scheduled posts
   - Demo user: `demo@example.com` / `demo123`

7. **Start the backend server**
   ```bash
   cd server
   npm run dev
   ```

8. **Start the frontend** (in a new terminal)
   ```bash
   npm run dev
   ```

9. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:4000

## 📖 Usage Guide

### 1. Dashboard
- View overview of content performance
- See total posts, scheduled posts, and engagement metrics
- Real-time updates every 30 seconds

### 2. Analytics Page
- Deep dive into engagement patterns
- View best posting times (days and hours)
- Platform performance comparison
- Engagement trends over time

### 3. Calendar (Scheduling)
- **Drag and Drop**: Click and drag scheduled posts to reschedule
- **Create New Post**: Click on a date or use "Schedule Post" button
- **AI Recommendations**: 
  - Enter content and click "Generate AI Recommendations"
  - AI suggests optimal posting time based on historical data
  - AI generates catchy headline (auto-fills if title is empty)
- **Export**: Click "Export Scheduled Posts" to download CSV

### 4. Posts Page
- View all posts (published, draft, scheduled)
- Filter by platform
- Search posts
- Export posts with engagement data to CSV

### 5. AI Assistant
- Get AI-powered content recommendations
- Generate headlines for your content
- Analyze optimal posting times

## 🔧 AI Configuration

### Using OpenAI
1. Get API key from https://platform.openai.com/api-keys
2. Set in `server/.env`:
   ```env
   AI_PROVIDER=openai
   OPENAI_API_KEY=sk-your-key-here
   ```

### Using Claude (Anthropic)
1. Get API key from https://console.anthropic.com/
2. Set in `server/.env`:
   ```env
   AI_PROVIDER=claude
   ANTHROPIC_API_KEY=sk-ant-your-key-here
   ```

### Using Mock (Default)
- No API key needed
- Uses intelligent algorithms based on analytics
- Good for testing and development

## 📊 API Endpoints

### Analytics
- `GET /api/analytics` - Get engagement analytics

### Recommendations
- `POST /api/recommendations/headline` - Generate AI headline
- `POST /api/recommendations/idea` - Get AI recommendation (time + headline)
- `POST /api/recommendations/hashtags` - Generate trending hashtags

### Export
- `GET /api/export/scheduled-posts/csv` - Export scheduled posts
- `GET /api/export/posts/csv` - Export all posts with engagement

### Publishing
- `POST /api/publish/scheduled/:id` - Publish a scheduled post
- `POST /api/publish/batch` - Publish multiple posts
- `GET /api/publish/status/:id` - Get publishing status

## 🗂️ Project Structure

```
content-spark/
├── server/                 # Backend (Node.js/Express)
│   ├── src/
│   │   ├── models/         # MongoDB models
│   │   ├── routes/         # API routes
│   │   ├── services/       # AI service, social media services
│   │   ├── middleware/     # Auth middleware
│   │   └── scripts/        # Sample data generator
│   └── package.json
├── src/                    # Frontend (React)
│   ├── components/         # React components
│   │   ├── calendar/       # Calendar components
│   │   ├── dashboard/      # Dashboard components
│   │   └── ui/             # UI components
│   ├── hooks/              # Custom React hooks
│   ├── pages/              # Page components
│   └── integrations/       # API client
└── README.md
```

## 🧪 Sample Dataset

The sample data generator creates:
- **25 Published Posts** with realistic engagement metrics
- **5 Draft Posts** for content planning
- **10 Scheduled Posts** with AI-generated recommendations
- Engagement data spread across different days and times
- Multiple platforms (LinkedIn, Twitter, Instagram)

Run: `cd server && npm run generate-sample-data`

## 🎯 Demo Flow

1. **Login** with demo credentials: `demo@example.com` / `demo123`
2. **View Dashboard** - See overview of content performance
3. **Check Analytics** - Explore engagement patterns and best times
4. **Schedule a Post**:
   - Go to Calendar page
   - Click "Schedule Post"
   - Enter content
   - Click "Generate AI Recommendations"
   - AI suggests optimal time and headline
   - Headline auto-fills if title is empty
   - Schedule the post
5. **Drag and Drop** - Reschedule posts by dragging on calendar
6. **Export** - Download scheduled posts as CSV
7. **Publish** - Use mock API to publish scheduled posts

## 🔐 Authentication

- Register a new account or use demo credentials
- JWT-based authentication
- Protected routes require authentication

## 🚀 Deployment

### Backend
1. Build: `cd server && npm run build`
2. Start: `npm start`
3. Set environment variables in production

### Frontend
1. Build: `npm run build`
2. Serve static files from `dist/` directory
3. Update `VITE_API_URL` to production API URL

## 📝 License

MIT License

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a pull request.

## 📧 Support

For issues or questions, please open an issue on GitHub.

---

**Built with:**
- React.js + TypeScript
- FullCalendar.io
- Node.js + Express.js
- MongoDB + Mongoose
- OpenAI / Claude AI
- Tailwind CSS + shadcn/ui
