import { Router } from "express";
import ScheduledPost from "../models/ScheduledPost";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// Transform MongoDB document to API response format
function transformScheduledPost(post: any) {
  return {
    id: post._id.toString(),
    user_id: post.userId.toString(),
    title: post.title,
    content: post.content,
    platform: post.platform,
    scheduled_for: post.scheduledFor.toISOString(),
    ai_generated_headline: post.aiGeneratedHeadline || null,
    ai_recommendation_reason: post.aiRecommendationReason || null,
    status: post.status,
    created_at: post.createdAt.toISOString(),
    updated_at: post.updatedAt.toISOString(),
  };
}

router.get("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const scheduled = await ScheduledPost.find({ userId })
      .sort({ scheduledFor: 1 });
    
    res.json(scheduled.map(transformScheduledPost));
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const {
      title,
      content,
      platform,
      scheduled_for,
      ai_generated_headline,
      ai_recommendation_reason,
      status,
    } = req.body;
    
    const sp = await ScheduledPost.create({
      userId,
      title,
      content,
      platform: platform || "linkedin",
      scheduledFor: new Date(scheduled_for),
      aiGeneratedHeadline: ai_generated_headline || null,
      aiRecommendationReason: ai_recommendation_reason || null,
      status: status || "scheduled",
    });
    
    res.json(transformScheduledPost(sp));
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.put("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const scheduledPost = await ScheduledPost.findById(req.params.id);
    if (!scheduledPost) return res.status(404).json({ error: "Not found" });
    
    // Check if user owns this scheduled post
    if (scheduledPost.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    const {
      title,
      content,
      platform,
      scheduled_for,
      ai_generated_headline,
      ai_recommendation_reason,
      status,
    } = req.body;
    
    const updateData: any = {};
    if (title !== undefined) updateData.title = title;
    if (content !== undefined) updateData.content = content;
    if (platform !== undefined) updateData.platform = platform;
    if (scheduled_for !== undefined) updateData.scheduledFor = new Date(scheduled_for);
    if (ai_generated_headline !== undefined) updateData.aiGeneratedHeadline = ai_generated_headline;
    if (ai_recommendation_reason !== undefined) updateData.aiRecommendationReason = ai_recommendation_reason;
    if (status !== undefined) updateData.status = status;
    
    const updated = await ScheduledPost.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(transformScheduledPost(updated));
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.delete("/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const scheduledPost = await ScheduledPost.findById(req.params.id);
    if (!scheduledPost) return res.status(404).json({ error: "Not found" });
    
    // Check if user owns this scheduled post
    if (scheduledPost.userId.toString() !== req.user.id) {
      return res.status(403).json({ error: "Forbidden" });
    }
    
    await ScheduledPost.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
