import { Router } from "express";
import Post from "../models/Post";
import Engagement from "../models/Engagement";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// Transform MongoDB document to API response format
function transformPost(post: any) {
  return {
    id: post._id.toString(),
    user_id: post.authorId.toString(),
    title: post.title,
    content: post.content || "",
    platform: post.platform,
    published_at: post.publishedAt ? post.publishedAt.toISOString() : null,
    status: post.status,
    created_at: post.createdAt.toISOString(),
    updated_at: post.updatedAt.toISOString(),
  };
}

router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const posts = await Post.find({ authorId: userId }).sort({ createdAt: -1 });
    
    // Get engagements for each post
    const postsWithEngagement = await Promise.all(
      posts.map(async (post) => {
        const engagement = await Engagement.findOne({ postId: post._id })
          .sort({ recordedAt: -1 })
          .lean();
        
        const transformed = transformPost(post);
        return {
          ...transformed,
          engagement: engagement
            ? {
                id: engagement._id.toString(),
                post_id: engagement.postId.toString(),
                likes: engagement.likes,
                comments: engagement.comments,
                shares: engagement.shares,
                clicks: engagement.clicks,
                impressions: engagement.impressions,
                recorded_at: engagement.recordedAt.toISOString(),
              }
            : undefined,
        };
      })
    );
    
    res.json(postsWithEngagement);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { title, content, platform, published_at, status } = req.body;
    
    const post = await Post.create({
      title,
      content: content || "",
      platform: platform || "linkedin",
      authorId: userId,
      publishedAt: published_at ? new Date(published_at) : null,
      status: status || "draft",
    });
    
    res.json(transformPost(post));
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Not found" });
    
    // Check if user owns this post
    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    res.json(transformPost(post));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.put("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Not found" });
    
    // Check if user owns this post
    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const { title, content, platform, published_at, status } = req.body;
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (platform !== undefined) updateData.platform = platform;
    if (published_at !== undefined) updateData.publishedAt = published_at ? new Date(published_at) : null;
    if (status !== undefined) updateData.status = status;
    
    const updatedPost = await Post.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(transformPost(updatedPost));
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ error: "Not found" });
    
    // Check if user owns this post
    if (post.authorId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    await Post.findByIdAndDelete(req.params.id);
    await Engagement.deleteMany({ postId: req.params.id });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
