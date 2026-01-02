import { Router } from "express";
import SocialMediaAccount from "../models/SocialMediaAccount";
import Post from "../models/Post";
import Engagement from "../models/Engagement";
import { authenticate, AuthRequest } from "../middleware/auth";
import axios from "axios";

const router = Router();

// Get connected social media accounts
router.get("/accounts", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const accounts = await SocialMediaAccount.find({ userId, isActive: true }).lean();

    const formattedAccounts = accounts.map((acc) => ({
      id: acc._id.toString(),
      platform: acc.platform,
      accountName: acc.accountName,
      accountUsername: acc.accountUsername,
      isActive: acc.isActive,
    }));

    res.json(formattedAccounts);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Disconnect a social media account
router.delete("/accounts/:id", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const accountId = req.params.id;

    const account = await SocialMediaAccount.findOne({ _id: accountId, userId });
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }

    await SocialMediaAccount.findByIdAndUpdate(accountId, { isActive: false });
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// LinkedIn OAuth callback (manual implementation)
// Note: Full OAuth flow requires proper setup with redirect URIs
router.post("/linkedin/callback", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { accessToken, accountId, accountName, accountUsername } = req.body;

    if (!accessToken || !accountId) {
      return res.status(400).json({ error: "Missing required fields: accessToken and accountId are required" });
    }

    // Validate access token by making a test API call
    try {
      const profileResponse = await axios.get("https://api.linkedin.com/v2/me", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      
      // If accountId is not in URN format, try to construct it
      let linkedInAccountId = accountId;
      if (!accountId.startsWith("urn:li:")) {
        // Try to get the person ID from the profile
        const personId = profileResponse.data.id || accountId;
        linkedInAccountId = `urn:li:person:${personId}`;
      }

      // Update accountName if not provided
      const finalAccountName = accountName || profileResponse.data.localizedFirstName + " " + profileResponse.data.localizedLastName || "LinkedIn User";

      // Check if account already exists
      const existing = await SocialMediaAccount.findOne({ userId, platform: "linkedin" });

      if (existing) {
        existing.accessToken = accessToken;
        existing.accountId = linkedInAccountId;
        existing.accountName = finalAccountName;
        existing.accountUsername = accountUsername;
        existing.isActive = true;
        await existing.save();
        return res.json({ success: true, account: existing });
      }

      const account = await SocialMediaAccount.create({
        userId,
        platform: "linkedin",
        accessToken,
        accountId: linkedInAccountId,
        accountName: finalAccountName,
        accountUsername,
        isActive: true,
      });

      res.json({ success: true, account });
    } catch (apiError: any) {
      console.error("LinkedIn API validation error:", apiError.response?.data || apiError.message);
      if (apiError.response?.status === 401) {
        return res.status(400).json({ error: "Invalid access token. Please check your credentials." });
      }
      throw apiError;
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to connect LinkedIn account" });
  }
});

// Twitter OAuth callback
router.post("/twitter/callback", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { accessToken, accountId, accountName, accountUsername } = req.body;

    if (!accessToken || !accountId) {
      return res.status(400).json({ error: "Missing required fields: accessToken and accountId are required" });
    }

    // Validate access token by making a test API call
    try {
      const profileResponse = await axios.get("https://api.twitter.com/2/users/me?user.fields=name,username", {
        headers: { Authorization: `Bearer ${accessToken}` },
      });

      const twitterData = profileResponse.data?.data;
      const finalAccountId = accountId || twitterData?.id || accountId;
      const finalAccountName = accountName || twitterData?.name || "Twitter User";
      const finalAccountUsername = accountUsername || twitterData?.username || undefined;

      const existing = await SocialMediaAccount.findOne({ userId, platform: "twitter" });

      if (existing) {
        existing.accessToken = accessToken;
        existing.accountId = finalAccountId;
        existing.accountName = finalAccountName;
        existing.accountUsername = finalAccountUsername;
        existing.isActive = true;
        await existing.save();
        return res.json({ success: true, account: existing });
      }

      const account = await SocialMediaAccount.create({
        userId,
        platform: "twitter",
        accessToken,
        accountId: finalAccountId,
        accountName: finalAccountName,
        accountUsername: finalAccountUsername,
        isActive: true,
      });

      res.json({ success: true, account });
    } catch (apiError: any) {
      console.error("Twitter API validation error:", apiError.response?.data || apiError.message);
      if (apiError.response?.status === 401) {
        return res.status(400).json({ error: "Invalid access token. Please check your credentials." });
      }
      throw apiError;
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to connect Twitter account" });
  }
});

// Instagram OAuth callback (uses Facebook Graph API)
router.post("/instagram/callback", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { accessToken, accountId, accountName, accountUsername } = req.body;

    if (!accessToken || !accountId) {
      return res.status(400).json({ error: "Missing required fields: accessToken and accountId are required" });
    }

    // Validate access token and get Instagram account info
    try {
      // First, verify the access token with Facebook Graph API
      const tokenResponse = await axios.get(`https://graph.facebook.com/v18.0/me?access_token=${accessToken}`);
      
      // Get Instagram Business Account info
      // The accountId should be the Instagram Business Account ID
      const instagramResponse = await axios.get(
        `https://graph.facebook.com/v18.0/${accountId}?fields=id,username,name&access_token=${accessToken}`
      );

      const instagramData = instagramResponse.data;
      const finalAccountId = accountId;
      const finalAccountName = accountName || instagramData?.name || "Instagram Account";
      const finalAccountUsername = accountUsername || instagramData?.username || undefined;

      const existing = await SocialMediaAccount.findOne({ userId, platform: "instagram" });

      if (existing) {
        existing.accessToken = accessToken;
        existing.accountId = finalAccountId;
        existing.accountName = finalAccountName;
        existing.accountUsername = finalAccountUsername;
        existing.isActive = true;
        await existing.save();
        return res.json({ success: true, account: existing });
      }

      const account = await SocialMediaAccount.create({
        userId,
        platform: "instagram",
        accessToken,
        accountId: finalAccountId,
        accountName: finalAccountName,
        accountUsername: finalAccountUsername,
        isActive: true,
      });

      res.json({ success: true, account });
    } catch (apiError: any) {
      console.error("Instagram API validation error:", apiError.response?.data || apiError.message);
      const errorData = apiError.response?.data?.error || {};
      
      if (apiError.response?.status === 401 || errorData.code === 190) {
        return res.status(400).json({ 
          error: "Invalid access token. Please check your credentials. Make sure you have a valid Facebook access token with Instagram permissions." 
        });
      }
      
      if (errorData.code === 100) {
        return res.status(400).json({ 
          error: `Invalid account ID. Please check your Instagram Business Account ID. Error: ${errorData.message}` 
        });
      }
      
      return res.status(400).json({ 
        error: `Failed to validate Instagram account: ${errorData.message || apiError.message}` 
      });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || "Failed to connect Instagram account" });
  }
});

// Publish a post to a platform
router.post("/publish", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { platform, content, title, accountId } = req.body;

    if (!platform || !content) {
      return res.status(400).json({ error: "Missing platform or content" });
    }

    // Get the social media account
    const account = await SocialMediaAccount.findOne({
      userId,
      platform,
      isActive: true,
      ...(accountId && { _id: accountId }),
    });

    if (!account) {
      return res.status(404).json({ error: `${platform} account not connected` });
    }

    // Import the appropriate service
    let result;
    if (platform === "linkedin") {
      const { LinkedInService } = await import("../services/linkedinService");
      result = await LinkedInService.postContent(account._id.toString(), content, title);
    } else if (platform === "twitter") {
      const { TwitterService } = await import("../services/twitterService");
      result = await TwitterService.postTweet(account._id.toString(), content);
    } else if (platform === "instagram") {
      const { InstagramService } = await import("../services/instagramService");
      result = await InstagramService.postContent(account._id.toString(), content);
    } else {
      return res.status(400).json({ error: "Unsupported platform" });
    }

    res.json({ success: true, result });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get account statistics for a connected account
router.get("/accounts/:id/statistics", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const accountId = req.params.id;

    const account = await SocialMediaAccount.findOne({ _id: accountId, userId, isActive: true });
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }

    let statistics;
    if (account.platform === "linkedin") {
      const { LinkedInService } = await import("../services/linkedinService");
      statistics = await LinkedInService.getAccountStatistics(account._id.toString());
    } else if (account.platform === "twitter") {
      const { TwitterService } = await import("../services/twitterService");
      statistics = await TwitterService.getAccountStatistics(account._id.toString());
    } else if (account.platform === "instagram") {
      const { InstagramService } = await import("../services/instagramService");
      statistics = await InstagramService.getAccountStatistics(account._id.toString());
    } else {
      return res.status(400).json({ error: "Unsupported platform" });
    }

    res.json(statistics);
  } catch (error: any) {
    console.error("Statistics Error:", error);
    res.status(500).json({ error: error.message || "Failed to fetch statistics" });
  }
});

// Get best time to post based on historical engagement data
router.get("/accounts/:id/best-time", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const accountId = req.params.id;

    const account = await SocialMediaAccount.findOne({ _id: accountId, userId, isActive: true });
    if (!account) {
      return res.status(404).json({ error: "Account not found" });
    }

    // Get all posts for this platform by this user
    const posts = await Post.find({ 
      authorId: userId, 
      platform: account.platform,
      status: "published",
      publishedAt: { $exists: true, $ne: null }
    }).lean();

    if (posts.length === 0) {
      return res.json({
        bestDays: [],
        bestHours: [],
        message: "Not enough data to determine best posting times. Post more content to see recommendations."
      });
    }

    const postIds = posts.map(p => p._id);
    const engagements = await Engagement.find({ postId: { $in: postIds } }).lean();

    // Calculate engagement by day of week
    const dayEngagement: Record<string, { total: number; count: number; avgEngagement: number }> = {};
    const hourEngagement: Record<number, { total: number; count: number; avgEngagement: number }> = {};

    posts.forEach(post => {
      const engagement = engagements.find(e => e.postId.toString() === post._id.toString());
      const totalEngagement = engagement 
        ? engagement.likes + engagement.comments + engagement.shares + engagement.clicks
        : 0;

      if (post.publishedAt) {
        const publishedDate = new Date(post.publishedAt);
        const dayName = publishedDate.toLocaleDateString("en-US", { weekday: "long" });
        const hour = publishedDate.getHours();

        // Aggregate by day
        if (!dayEngagement[dayName]) {
          dayEngagement[dayName] = { total: 0, count: 0, avgEngagement: 0 };
        }
        dayEngagement[dayName].total += totalEngagement;
        dayEngagement[dayName].count += 1;

        // Aggregate by hour
        if (!hourEngagement[hour]) {
          hourEngagement[hour] = { total: 0, count: 0, avgEngagement: 0 };
        }
        hourEngagement[hour].total += totalEngagement;
        hourEngagement[hour].count += 1;
      }
    });

    // Calculate averages
    Object.keys(dayEngagement).forEach(day => {
      dayEngagement[day].avgEngagement = dayEngagement[day].total / dayEngagement[day].count;
    });

    Object.keys(hourEngagement).forEach(hour => {
      hourEngagement[parseInt(hour)].avgEngagement = hourEngagement[parseInt(hour)].total / hourEngagement[parseInt(hour)].count;
    });

    // Sort and get top 3
    const bestDays = Object.entries(dayEngagement)
      .map(([day, data]) => ({ day, avgEngagement: Math.round(data.avgEngagement), count: data.count }))
      .sort((a, b) => b.avgEngagement - a.avgEngagement)
      .slice(0, 3);

    const bestHours = Object.entries(hourEngagement)
      .map(([hour, data]) => ({ 
        hour: parseInt(hour), 
        avgEngagement: Math.round(data.avgEngagement),
        count: data.count,
        displayTime: formatHour(parseInt(hour))
      }))
      .sort((a, b) => b.avgEngagement - a.avgEngagement)
      .slice(0, 5);

    res.json({
      bestDays,
      bestHours,
      totalPosts: posts.length,
      platform: account.platform
    });
  } catch (error: any) {
    console.error("Best Time Error:", error);
    res.status(500).json({ error: error.message || "Failed to calculate best posting times" });
  }
});

// Helper function to format hour
function formatHour(hour: number): string {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period}`;
}

export default router;

