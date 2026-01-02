import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/auth";
import postsRoutes from "./routes/posts";
import scheduledRoutes from "./routes/scheduledPosts";
import analyticsRoutes from "./routes/analytics";
import recommendationsRoutes from "./routes/recommendations";
import socialAuthRoutes from "./routes/socialAuth";
import settingsRoutes from "./routes/settings";
import exportRoutes from "./routes/export";
import publishRoutes from "./routes/publish";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || "";
const PORT = process.env.PORT || 4000;

if (!MONGO_URI || (!(MONGO_URI.startsWith("mongodb://") || MONGO_URI.startsWith("mongodb+srv://")))) {
  console.error("Invalid or missing MONGO_URI. It must start with 'mongodb://' or 'mongodb+srv://'.\n\nPlease copy server/.env.example to server/.env and set a valid MongoDB Atlas connection string. Example:\n  mongodb+srv://<user>:<password>@cluster0.mongodb.net/<dbname>?retryWrites=true&w=majority\n");
  process.exit(1);
}

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

app.use("/api/auth", authRoutes);
app.use("/api/posts", postsRoutes);
app.use("/api/scheduled-posts", scheduledRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/recommendations", recommendationsRoutes);
app.use("/api/social", socialAuthRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/export", exportRoutes);
app.use("/api/publish", publishRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
