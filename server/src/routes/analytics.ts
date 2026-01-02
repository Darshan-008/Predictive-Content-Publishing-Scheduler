import { Router } from "express";
import Post from "../models/Post";
import Engagement from "../models/Engagement";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;

    // Get all posts for this user with their engagements
    const posts = await Post.find({ authorId: userId }).lean();
    const postIds = posts.map((p) => p._id);

    // If no posts, return empty analytics
    if (postIds.length === 0) {
      return res.json({
        bestDays: [],
        bestHours: [],
        topPlatforms: [],
        engagementTrend: [],
      });
    }

    const engagements = await Engagement.find({ postId: { $in: postIds } })
      .populate("postId")
      .lean();

    // Calculate analytics
    const dayEngagement: Record<string, { total: number; count: number }> = {};
    const hourEngagement: Record<number, { total: number; count: number }> = {};
    const platformEngagement: Record<string, number> = {
      linkedin: 0,
      twitter: 0,
      instagram: 0,
    };
    const dailyEngagement: Record<string, number> = {};

    engagements.forEach((e: any) => {
      const post = posts.find((p) => p._id.toString() === e.postId.toString());
      if (!post) return;

      const totalEngagement = e.likes + e.comments + e.shares + e.clicks;
      const publishedAt = post.publishedAt ? new Date(post.publishedAt) : new Date(post.createdAt);
      const dayName = publishedAt.toLocaleDateString("en-US", { weekday: "long" });
      const hour = publishedAt.getHours();
      const dateKey = publishedAt.toISOString().split("T")[0];

      // Aggregate by day
      if (!dayEngagement[dayName]) {
        dayEngagement[dayName] = { total: 0, count: 0 };
      }
      dayEngagement[dayName].total += totalEngagement;
      dayEngagement[dayName].count += 1;

      // Aggregate by hour
      if (!hourEngagement[hour]) {
        hourEngagement[hour] = { total: 0, count: 0 };
      }
      hourEngagement[hour].total += totalEngagement;
      hourEngagement[hour].count += 1;

      // Aggregate by platform
      if (post.platform && platformEngagement[post.platform] !== undefined) {
        platformEngagement[post.platform] += totalEngagement;
      }

      // Aggregate daily trend
      dailyEngagement[dateKey] = (dailyEngagement[dateKey] || 0) + totalEngagement;
    });

    const bestDays = Object.entries(dayEngagement)
      .map(([day, data]) => ({
        day,
        avgEngagement: Math.round(data.total / data.count),
      }))
      .sort((a, b) => b.avgEngagement - a.avgEngagement);

    const bestHours = Object.entries(hourEngagement)
      .map(([hour, data]) => ({
        hour: parseInt(hour),
        avgEngagement: Math.round(data.total / data.count),
      }))
      .sort((a, b) => b.avgEngagement - a.avgEngagement);

    const topPlatforms = Object.entries(platformEngagement)
      .map(([platform, total]) => ({
        platform,
        totalEngagement: total,
      }))
      .sort((a, b) => b.totalEngagement - a.totalEngagement);

    const engagementTrend = Object.entries(dailyEngagement)
      .map(([date, engagement]) => ({ date, engagement }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30);

    // Return analytics (may be empty if no engagements)
    res.json({
      bestDays: bestDays || [],
      bestHours: bestHours || [],
      topPlatforms: topPlatforms || [],
      engagementTrend: engagementTrend || [],
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;

