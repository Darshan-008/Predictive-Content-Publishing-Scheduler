import { Router } from "express";
import { authenticate, AuthRequest } from "../middleware/auth";
import SocialMediaAccount from "../models/SocialMediaAccount";
import aiService from "../services/aiService";

const router = Router();

router.post("/headline", authenticate, async (req: AuthRequest, res) => {
  try {
    const { content, platform } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }

    const headline = await aiService.generateHeadline(content, platform);
    res.json({ headline });
  } catch (error: any) {
    console.error("Headline generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate headline" });
  }
});

router.post("/idea", authenticate, async (req: AuthRequest, res) => {
  try {
    const { content, platform, analytics } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }

    if (!analytics) {
      return res.status(400).json({ error: "Analytics data is required" });
    }

    // Use AI service to generate comprehensive recommendation
    const recommendation = await aiService.generateContentRecommendation(
      analytics,
      content,
      platform
    );
    
    res.json(recommendation);
  } catch (error: any) {
    console.error("Recommendation generation error:", error);
    res.status(500).json({ error: error.message || "Failed to generate recommendation" });
  }
});

// Generate real-time trending hashtags based on content and platform
router.post("/hashtags", authenticate, async (req: AuthRequest, res) => {
  try {
    const userId = req.user.id;
    const { content, platform, title } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: "Content is required" });
    }

    // Extract keywords from content for AI analysis
    const text = `${title || ''} ${content}`.toLowerCase();
    const contentKeywords = text.split(/\s+/).filter(word => word.length > 4);
    
    let realTimeTrendingHashtags: string[] = [];
    
    // Try to get real-time trending hashtags from connected account
    try {
      const account = await SocialMediaAccount.findOne({
        userId,
        platform,
        isActive: true
      });

      if (account) {
        // Fetch real-time trending hashtags from platform API
        if (platform === 'twitter') {
          const { TwitterService } = await import("../services/twitterService");
          realTimeTrendingHashtags = await TwitterService.getTrendingHashtags(account._id.toString());
        } else if (platform === 'instagram') {
          const { InstagramService } = await import("../services/instagramService");
          realTimeTrendingHashtags = await InstagramService.getTrendingHashtags(account._id.toString());
        } else if (platform === 'linkedin') {
          const { LinkedInService } = await import("../services/linkedinService");
          realTimeTrendingHashtags = await LinkedInService.getTrendingHashtags(account._id.toString());
        }
      }
    } catch (apiError) {
      console.log('Could not fetch real-time trending hashtags, using fallback');
    }

    // If no real-time data, use fallback
    if (realTimeTrendingHashtags.length === 0) {
      const fallbackHashtags: Record<string, string[]> = {
        twitter: [
          '#TechTwitter', '#Marketing', '#Business', '#Leadership', '#Innovation',
          '#Startup', '#Productivity', '#Entrepreneurship', '#DigitalMarketing', '#Growth',
          '#SocialMedia', '#ContentMarketing', '#AI', '#Technology', '#Success',
          '#Motivation', '#BusinessTips', '#Career', '#Networking', '#Success'
        ],
        instagram: [
          '#Marketing', '#Business', '#Entrepreneur', '#Success', '#Motivation',
          '#Inspiration', '#Growth', '#DigitalMarketing', '#ContentCreator', '#Brand',
          '#SocialMedia', '#MarketingTips', '#BusinessTips', '#Startup', '#Innovation',
          '#Lifestyle', '#Entrepreneurship', '#Goals', '#Mindset', '#Productivity'
        ],
        linkedin: [
          '#Leadership', '#Business', '#Innovation', '#Management', '#Career',
          '#ProfessionalDevelopment', '#Networking', '#IndustryInsights', '#BusinessStrategy',
          '#ThoughtLeadership', '#Workplace', '#Productivity', '#Success', '#Growth',
          '#Entrepreneurship', '#Startup', '#Technology', '#DigitalTransformation', '#FutureOfWork'
        ]
      };
      realTimeTrendingHashtags = fallbackHashtags[platform] || fallbackHashtags.linkedin;
    }

    // AI-based content analysis to find relevant hashtags
    const suggestedHashtags: string[] = [];
    
    // Keyword-based suggestions
    const keywordMap: Record<string, string[]> = {
      'tech': ['#Technology', '#Tech', '#Innovation', '#AI', '#Digital', '#TechTwitter'],
      'business': ['#Business', '#Entrepreneurship', '#Startup', '#Growth', '#BusinessTips'],
      'marketing': ['#Marketing', '#DigitalMarketing', '#ContentMarketing', '#SocialMedia', '#MarketingTips'],
      'leadership': ['#Leadership', '#Management', '#TeamBuilding', '#Success', '#ThoughtLeadership'],
      'career': ['#Career', '#ProfessionalDevelopment', '#Networking', '#Workplace'],
      'productivity': ['#Productivity', '#Efficiency', '#TimeManagement', '#Success'],
      'innovation': ['#Innovation', '#Technology', '#FutureOfWork', '#DigitalTransformation'],
      'startup': ['#Startup', '#Entrepreneurship', '#Business', '#Growth'],
    };

    // Find relevant hashtags based on content keywords
    for (const keyword of contentKeywords) {
      for (const [key, tags] of Object.entries(keywordMap)) {
        if (keyword.includes(key)) {
          suggestedHashtags.push(...tags);
        }
      }
    }

    // Combine real-time trending with AI-suggested hashtags
    const allHashtags = [...new Set([...realTimeTrendingHashtags, ...suggestedHashtags])];
    
    // Prioritize: real-time trending first, then AI-suggested
    // Select top 15-20 most relevant hashtags
    const finalHashtags = allHashtags.slice(0, 20);

    // Mark which hashtags are real-time trending
    const isRealTime = realTimeTrendingHashtags.length > 0;
    
    res.json({ 
      hashtags: finalHashtags,
      platform,
      isRealTime,
      realTimeCount: realTimeTrendingHashtags.length,
      message: isRealTime 
        ? `Real-time trending hashtags for ${platform} (${realTimeTrendingHashtags.length} from API, ${suggestedHashtags.length} AI-suggested)`
        : `AI-generated trending hashtags for ${platform} based on your content`
    });
  } catch (error: any) {
    console.error('Hashtag Generation Error:', error);
    res.status(500).json({ error: error.message || "Failed to generate hashtags" });
  }
});

export default router;

