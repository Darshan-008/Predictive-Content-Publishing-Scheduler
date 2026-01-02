import { Router } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import ScheduledPost from "../models/ScheduledPost";
import Post from "../models/Post";

const router = Router();

/**
 * Export scheduled posts to CSV
 */
router.get("/scheduled-posts/csv", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const posts = await ScheduledPost.find({ userId }).lean();

    // CSV headers
    const headers = [
      "Title",
      "Content",
      "Platform",
      "Scheduled Date",
      "Status",
      "AI Generated Headline",
      "AI Recommendation Reason",
      "Created At",
    ];

    // Convert posts to CSV rows
    const rows = posts.map((post) => [
      `"${(post.title || "").replace(/"/g, '""')}"`,
      `"${(post.content || "").replace(/"/g, '""')}"`,
      post.platform || "",
      post.scheduled_for ? new Date(post.scheduled_for).toISOString() : "",
      post.status || "",
      `"${((post.ai_generated_headline as string) || "").replace(/"/g, '""')}"`,
      `"${((post.ai_recommendation_reason as string) || "").replace(/"/g, '""')}"`,
      post.created_at ? new Date(post.created_at).toISOString() : "",
    ]);

    // Combine headers and rows
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    // Set response headers for CSV download
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="scheduled-posts-${new Date().toISOString().split("T")[0]}.csv"`
    );

    res.send(csvContent);
  } catch (error: any) {
    console.error("CSV export error:", error);
    res.status(500).json({ error: error.message || "Failed to export CSV" });
  }
});

/**
 * Export all posts with engagement metrics to CSV
 */
router.get("/posts/csv", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const posts = await Post.find({ authorId: userId })
      .populate("engagement")
      .lean();

    // CSV headers
    const headers = [
      "Title",
      "Content",
      "Platform",
      "Status",
      "Published Date",
      "Likes",
      "Comments",
      "Shares",
      "Clicks",
      "Total Engagement",
      "Created At",
    ];

    // Convert posts to CSV rows
    const rows = posts.map((post: any) => {
      const engagement = post.engagement || {};
      const totalEngagement =
        (engagement.likes || 0) +
        (engagement.comments || 0) +
        (engagement.shares || 0) +
        (engagement.clicks || 0);

      return [
        `"${(post.title || "").replace(/"/g, '""')}"`,
        `"${(post.content || "").replace(/"/g, '""')}"`,
        post.platform || "",
        post.status || "",
        post.published_at ? new Date(post.published_at).toISOString() : "",
        engagement.likes || 0,
        engagement.comments || 0,
        engagement.shares || 0,
        engagement.clicks || 0,
        totalEngagement,
        post.created_at ? new Date(post.created_at).toISOString() : "",
      ];
    });

    // Combine headers and rows
    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\n");

    // Set response headers for CSV download
    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="posts-${new Date().toISOString().split("T")[0]}.csv"`
    );

    res.send(csvContent);
  } catch (error: any) {
    console.error("CSV export error:", error);
    res.status(500).json({ error: error.message || "Failed to export CSV" });
  }
});

export default router;

