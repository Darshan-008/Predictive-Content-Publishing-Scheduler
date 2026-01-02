import { Router } from "express";
import bcrypt from "bcrypt";
import User from "../models/User";
import Post from "../models/Post";
import ScheduledPost from "../models/ScheduledPost";
import Engagement from "../models/Engagement";
import SocialMediaAccount from "../models/SocialMediaAccount";
import { authenticate, AuthRequest } from "../middleware/auth";

const router = Router();

// Update user email
router.put("/email", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { email } = req.body;

    if (!email || !email.includes("@")) {
      return res.status(400).json({ error: "Invalid email address" });
    }

    // Check if email is already taken
    const existing = await User.findOne({ email, _id: { $ne: userId } });
    if (existing) {
      return res.status(400).json({ error: "Email already in use" });
    }

    const user = await User.findByIdAndUpdate(userId, { email }, { new: true });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({ success: true, user: { id: user._id.toString(), email: user.email, name: user.name } });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Update user password
router.put("/password", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Verify current password
    const isValid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isValid) {
      return res.status(400).json({ error: "Current password is incorrect" });
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await User.findByIdAndUpdate(userId, { passwordHash });

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Delete user account
router.delete("/account", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;

    // Delete all user data
    await Post.deleteMany({ authorId: userId });
    await ScheduledPost.deleteMany({ userId });
    await Engagement.deleteMany({ postId: { $in: await Post.find({ authorId: userId }).distinct("_id") } });
    await SocialMediaAccount.deleteMany({ userId });
    await User.findByIdAndDelete(userId);

    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;



