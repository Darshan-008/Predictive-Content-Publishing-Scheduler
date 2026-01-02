import axios from 'axios';
import SocialMediaAccount from '../models/SocialMediaAccount';

export class InstagramService {
  private static readonly API_BASE = 'https://graph.facebook.com/v18.0';

  /**
   * Post content to Instagram (requires Facebook Graph API)
   */
  static async postContent(accountId: string, content: string, imageUrl?: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'instagram') {
      throw new Error('Instagram account not found');
    }

    if (!account.isActive) {
      throw new Error('Instagram account is not active');
    }

    // Instagram requires a media container first, then publish
    // This is a simplified version - full implementation requires image handling
    try {
      // Step 1: Create media container (for text-only posts, use CAPTION)
      // Note: Instagram API typically requires an image, text-only posts have limitations
      const containerResponse = await axios.post(
        `${this.API_BASE}/${account.accountId}/media`,
        {
          caption: content.substring(0, 2200), // Instagram caption limit
          access_token: account.accessToken,
        }
      );

      const creationId = containerResponse.data.id;

      // Step 2: Publish the media container
      const publishResponse = await axios.post(
        `${this.API_BASE}/${account.accountId}/media_publish`,
        {
          creation_id: creationId,
          access_token: account.accessToken,
        }
      );

      return publishResponse.data;
    } catch (error: any) {
      console.error('Instagram API Error:', error.response?.data || error.message);
      throw new Error(`Instagram API error: ${error.response?.data?.error?.message || error.message}`);
    }
  }

  /**
   * Get user profile information
   */
  static async getProfile(accountId: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'instagram') {
      throw new Error('Instagram account not found');
    }

    try {
      const response = await axios.get(
        `${this.API_BASE}/${account.accountId}?fields=id,username,account_type&access_token=${account.accessToken}`
      );

      return response.data;
    } catch (error: any) {
      console.error('Instagram Profile Error:', error.response?.data || error.message);
      throw new Error(`Failed to fetch Instagram profile: ${error.message}`);
    }
  }

  /**
   * Get post engagement metrics
   */
  static async getPostEngagement(mediaId: string, accountId: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'instagram') {
      throw new Error('Instagram account not found');
    }

    try {
      const response = await axios.get(
        `${this.API_BASE}/${mediaId}?fields=like_count,comments_count&access_token=${account.accessToken}`
      );

      return {
        likes: response.data.like_count || 0,
        comments: response.data.comments_count || 0,
        shares: 0, // Not available in Instagram API
        clicks: 0,
        impressions: 0, // Requires Instagram Insights API
      };
    } catch (error: any) {
      console.error('Instagram Engagement Error:', error.response?.data || error.message);
      return {
        likes: 0,
        comments: 0,
        shares: 0,
        clicks: 0,
        impressions: 0,
      };
    }
  }

  /**
   * Get account statistics (followers, posts, engagement rate)
   */
  static async getAccountStatistics(accountId: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'instagram') {
      throw new Error('Instagram account not found');
    }

    try {
      // Get basic account info
      const profileResponse = await axios.get(
        `${this.API_BASE}/${account.accountId}?fields=id,username,account_type&access_token=${account.accessToken}`
      );

      // Try to get insights (requires Instagram Insights API access)
      let followers = 0;
      let postsCount = 0;
      let avgEngagement = 0;

      try {
        // Get account insights - this requires Instagram Business Account with Insights API
        const insightsResponse = await axios.get(
          `${this.API_BASE}/${account.accountId}/insights?metric=impressions,reach,follower_count&period=day&access_token=${account.accessToken}`
        );
        
        if (insightsResponse.data?.data) {
          const followerMetric = insightsResponse.data.data.find((m: any) => m.name === 'follower_count');
          followers = followerMetric?.values?.[0]?.value || 0;
        }
      } catch (insightsError) {
        // Insights API might not be available, use fallback
        console.log('Instagram Insights not available, using fallback data');
      }

      // Get recent media to calculate engagement
      try {
        const mediaResponse = await axios.get(
          `${this.API_BASE}/${account.accountId}/media?fields=like_count,comments_count&limit=10&access_token=${account.accessToken}`
        );

        const media = mediaResponse.data?.data || [];
        postsCount = media.length;
        
        if (media.length > 0) {
          const totalEngagement = media.reduce((sum: number, post: any) => {
            return sum + (post.like_count || 0) + (post.comments_count || 0);
          }, 0);
          avgEngagement = Math.round(totalEngagement / media.length);
        }
      } catch (mediaError) {
        console.log('Could not fetch media data');
      }

      return {
        followers,
        postsCount,
        avgEngagement,
        engagementRate: followers > 0 ? ((avgEngagement / followers) * 100).toFixed(2) : 0,
        username: profileResponse.data?.username || account.accountUsername,
        accountType: profileResponse.data?.account_type || 'BUSINESS',
      };
    } catch (error: any) {
      console.error('Instagram Statistics Error:', error.response?.data || error.message);
      // Return fallback data
      return {
        followers: 0,
        postsCount: 0,
        avgEngagement: 0,
        engagementRate: 0,
        username: account.accountUsername || 'Unknown',
        accountType: 'BUSINESS',
      };
    }
  }

  /**
   * Get real-time trending hashtags from Instagram
   * Note: Instagram Graph API doesn't provide direct trending hashtags
   * We'll use search to find popular hashtags
   */
  static async getTrendingHashtags(accountId: string): Promise<string[]> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'instagram') {
      throw new Error('Instagram account not found');
    }

    try {
      // Instagram Graph API doesn't have trending hashtags endpoint
      // We'll search for popular hashtags by getting recent media
      // and extracting commonly used hashtags
      const response = await axios.get(
        `${this.API_BASE}/${account.accountId}/media?fields=caption&limit=50&access_token=${account.accessToken}`
      );

      const media = response.data?.data || [];
      const hashtagCounts: Record<string, number> = {};

      // Extract hashtags from captions
      media.forEach((item: any) => {
        const caption = item.caption || '';
        const hashtagRegex = /#\w+/g;
        const matches = caption.match(hashtagRegex);
        if (matches) {
          matches.forEach((hashtag: string) => {
            hashtagCounts[hashtag] = (hashtagCounts[hashtag] || 0) + 1;
          });
        }
      });

      // Sort by popularity and return top hashtags
      const trendingHashtags = Object.entries(hashtagCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 20)
        .map(([hashtag]) => hashtag);

      return trendingHashtags.length > 0 ? trendingHashtags : this.getFallbackTrendingHashtags('instagram');
    } catch (error: any) {
      console.error('Instagram Trending Hashtags Error:', error.response?.data || error.message);
      // Return fallback trending hashtags
      return this.getFallbackTrendingHashtags('instagram');
    }
  }

  /**
   * Fallback trending hashtags when API fails
   */
  private static getFallbackTrendingHashtags(platform: string): string[] {
    const fallback: Record<string, string[]> = {
      instagram: [
        '#Marketing', '#Business', '#Entrepreneur', '#Success', '#Motivation',
        '#Inspiration', '#Growth', '#DigitalMarketing', '#ContentCreator', '#Brand',
        '#SocialMedia', '#MarketingTips', '#BusinessTips', '#Startup', '#Innovation',
        '#Lifestyle', '#Entrepreneurship', '#Goals', '#Mindset', '#Productivity'
      ]
    };
    return fallback[platform] || fallback.instagram;
  }
}


