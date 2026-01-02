import { Router } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import ScheduledPost from "../models/ScheduledPost";
import Post from "../models/Post";
import Engagement from "../models/Engagement";

const router = Router();

/**
 * Mock publishing API - simulates publishing a scheduled post
 */
router.post("/scheduled/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const postId = req.params.id;

    const scheduledPost = await ScheduledPost.findOne({
      _id: postId,
      userId,
    });

    if (!scheduledPost) {
      return res.status(404).json({ error: "Scheduled post not found" });
    }

    // Simulate publishing delay
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Create a published post from scheduled post
    const publishedPost = new Post({
      title: scheduledPost.title,
      content: scheduledPost.content,
      platform: scheduledPost.platform,
      status: "published",
      authorId: userId,
      publishedAt: scheduledPost.scheduledFor || new Date(),
    });

    await publishedPost.save();

    // Create mock engagement data (simulating real engagement)
    const mockEngagement = new Engagement({
      postId: publishedPost._id,
      likes: Math.floor(Math.random() * 100) + 10,
      comments: Math.floor(Math.random() * 30) + 2,
      shares: Math.floor(Math.random() * 50) + 1,
      clicks: Math.floor(Math.random() * 200) + 5,
    });

    await mockEngagement.save();

    // Update scheduled post status
    scheduledPost.status = "published";
    // Note: You may need to add published_post_id field to ScheduledPost schema
    await scheduledPost.save();

    res.json({
      success: true,
      message: "Post published successfully",
      post: {
        id: publishedPost._id,
        title: publishedPost.title,
        platform: publishedPost.platform,
        published_at: publishedPost.publishedAt?.toISOString() || null,
      },
      engagement: {
        likes: mockEngagement.likes,
        comments: mockEngagement.comments,
        shares: mockEngagement.shares,
        clicks: mockEngagement.clicks,
      },
    });
  } catch (error: any) {
    console.error("Publishing error:", error);
    res.status(500).json({ error: error.message || "Failed to publish post" });
  }
});

/**
 * Publish multiple scheduled posts
 */
router.post("/batch", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { postIds } = req.body;

    if (!Array.isArray(postIds) || postIds.length === 0) {
      return res.status(400).json({ error: "postIds array is required" });
    }

    const results = [];

    for (const postId of postIds) {
      try {
        const scheduledPost = await ScheduledPost.findOne({
          _id: postId,
          userId,
        });

        if (!scheduledPost) {
          results.push({ postId, success: false, error: "Not found" });
          continue;
        }

        // Create published post
        const publishedPost = new Post({
          title: scheduledPost.title,
          content: scheduledPost.content,
          platform: scheduledPost.platform,
          status: "published",
          authorId: userId,
          publishedAt: scheduledPost.scheduledFor || new Date(),
        });

        await publishedPost.save();

        // Create mock engagement
        const mockEngagement = new Engagement({
          postId: publishedPost._id,
          likes: Math.floor(Math.random() * 100) + 10,
          comments: Math.floor(Math.random() * 30) + 2,
          shares: Math.floor(Math.random() * 50) + 1,
          clicks: Math.floor(Math.random() * 200) + 5,
        });

        await mockEngagement.save();

        // Update scheduled post
        scheduledPost.status = "published";
        await scheduledPost.save();

        results.push({
          postId,
          success: true,
          post: {
            id: publishedPost._id,
            title: publishedPost.title,
          },
        });
      } catch (error: any) {
        results.push({ postId, success: false, error: error.message });
      }
    }

    res.json({
      success: true,
      results,
      summary: {
        total: postIds.length,
        successful: results.filter((r) => r.success).length,
        failed: results.filter((r) => !r.success).length,
      },
    });
  } catch (error: any) {
    console.error("Batch publishing error:", error);
    res.status(500).json({ error: error.message || "Failed to publish posts" });
  }
});

/**
 * Get publishing status for a scheduled post
 */
router.get("/status/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const postId = req.params.id;

    const scheduledPost = await ScheduledPost.findOne({
      _id: postId,
      userId,
    });

    if (!scheduledPost) {
      return res.status(404).json({ error: "Scheduled post not found" });
    }

    // Find published post by matching title and content
    const publishedPost = await Post.findOne({
      authorId: userId,
      title: scheduledPost.title,
      content: scheduledPost.content,
      status: "published",
    });

    let engagement = null;
    if (publishedPost) {
      engagement = await Engagement.findOne({ postId: publishedPost._id });
    }

    res.json({
      scheduled: {
        id: scheduledPost._id,
        title: scheduledPost.title,
        scheduled_for: scheduledPost.scheduledFor,
        status: scheduledPost.status,
      },
      published: publishedPost
        ? {
            id: publishedPost._id,
            published_at: publishedPost.publishedAt?.toISOString() || null,
          }
        : null,
      engagement: engagement
        ? {
            likes: engagement.likes,
            comments: engagement.comments,
            shares: engagement.shares,
            clicks: engagement.clicks,
          }
        : null,
    });
  } catch (error: any) {
    console.error("Status check error:", error);
    res.status(500).json({ error: error.message || "Failed to get status" });
  }
});

export default router;

