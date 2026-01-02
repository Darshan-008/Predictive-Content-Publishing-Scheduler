import axios from 'axios';
import SocialMediaAccount from '../models/SocialMediaAccount';

interface LinkedInPostData {
  author: string; // URN format: urn:li:person:{personId} or urn:li:organization:{orgId}
  lifecycleState: string;
  specificContent: {
    'com.linkedin.ugc.ShareContent': {
      shareCommentary: {
        text: string;
      };
      shareMediaCategory: string;
    };
  };
  visibility: {
    'com.linkedin.ugc.MemberNetworkVisibility': string;
  };
}

export class LinkedInService {
  private static readonly API_BASE = 'https://api.linkedin.com/v2';

  /**
   * Post content to LinkedIn
   */
  static async postContent(accountId: string, content: string, title?: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'linkedin') {
      throw new Error('LinkedIn account not found');
    }

    if (!account.isActive) {
      throw new Error('LinkedIn account is not active');
    }

    // Check if token is expired
    if (account.tokenExpiresAt && account.tokenExpiresAt < new Date()) {
      throw new Error('LinkedIn access token has expired. Please reconnect your account.');
    }

    const postData: LinkedInPostData = {
      author: account.accountId, // Should be in URN format
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: title ? `${title}\n\n${content}` : content,
          },
          shareMediaCategory: 'NONE',
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
      },
    };

    try {
      const response = await axios.post(
        `${this.API_BASE}/ugcPosts`,
        postData,
        {
          headers: {
            'Authorization': `Bearer ${account.accessToken}`,
            'Content-Type': 'application/json',
            'X-Restli-Protocol-Version': '2.0.0',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('LinkedIn API Error:', error.response?.data || error.message);
      throw new Error(`LinkedIn API error: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Get user profile information
   */
  static async getProfile(accountId: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'linkedin') {
      throw new Error('LinkedIn account not found');
    }

    try {
      const response = await axios.get(
        `${this.API_BASE}/me`,
        {
          headers: {
            'Authorization': `Bearer ${account.accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('LinkedIn Profile Error:', error.response?.data || error.message);
      throw new Error(`Failed to fetch LinkedIn profile: ${error.message}`);
    }
  }

  /**
   * Get post engagement metrics (requires LinkedIn Analytics API)
   */
  static async getPostEngagement(postUrn: string, accountId: string): Promise<any> {
    // Note: This requires LinkedIn Analytics API access
    // Implementation depends on available API endpoints
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'linkedin') {
      throw new Error('LinkedIn account not found');
    }

    // Placeholder - actual implementation depends on LinkedIn Analytics API
    return {
      likes: 0,
      comments: 0,
      shares: 0,
      clicks: 0,
      impressions: 0,
    };
  }

  /**
   * Get account statistics (connections, posts, engagement rate)
   */
  static async getAccountStatistics(accountId: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'linkedin') {
      throw new Error('LinkedIn account not found');
    }

    try {
      // Get profile information
      const profileResponse = await axios.get(
        `${this.API_BASE}/me`,
        {
          headers: {
            'Authorization': `Bearer ${account.accessToken}`,
          },
        }
      );

      const profile = profileResponse.data;
      
      // LinkedIn API doesn't provide follower count in basic profile
      // We'll need to use network statistics if available
      let connections = 0;
      let followers = 0;
      
      try {
        // Try to get network statistics (requires specific permissions)
        const networkResponse = await axios.get(
          `${this.API_BASE}/networkSizes/edge=CompanyFollowedByMember,edge=MemberFollowedByCompany`,
          {
            headers: {
              'Authorization': `Bearer ${account.accessToken}`,
            },
          }
        );
        // Parse network data if available
      } catch (networkError) {
        // Network stats might not be available
        console.log('LinkedIn network statistics not available');
      }

      // Calculate average engagement from posts (if we have post data)
      let avgEngagement = 0;
      let postsCount = 0;

      // Note: LinkedIn doesn't provide easy access to user's posts via API
      // This would require additional API calls and permissions

      return {
        connections,
        followers,
        postsCount,
        avgEngagement,
        engagementRate: followers > 0 ? ((avgEngagement / followers) * 100).toFixed(2) : 0,
        name: profile.localizedFirstName && profile.localizedLastName 
          ? `${profile.localizedFirstName} ${profile.localizedLastName}`
          : account.accountName || 'LinkedIn User',
      };
    } catch (error: any) {
      console.error('LinkedIn Statistics Error:', error.response?.data || error.message);
      // Return fallback data
      return {
        connections: 0,
        followers: 0,
        postsCount: 0,
        avgEngagement: 0,
        engagementRate: 0,
        name: account.accountName || 'LinkedIn User',
      };
    }
  }

  /**
   * Get trending hashtags for LinkedIn
   * Note: LinkedIn doesn't have a public trending hashtags API
   * We'll return popular professional hashtags
   */
  static async getTrendingHashtags(accountId: string): Promise<string[]> {
    // LinkedIn doesn't provide trending hashtags API
    // Return popular professional hashtags based on current trends
    return this.getFallbackTrendingHashtags('linkedin');
  }

  /**
   * Fallback trending hashtags when API fails or not available
   */
  private static getFallbackTrendingHashtags(platform: string): string[] {
    const fallback: Record<string, string[]> = {
      linkedin: [
        '#Leadership', '#Business', '#Innovation', '#Management', '#Career',
        '#ProfessionalDevelopment', '#Networking', '#IndustryInsights', '#BusinessStrategy',
        '#ThoughtLeadership', '#Workplace', '#Productivity', '#Success', '#Growth',
        '#Entrepreneurship', '#Startup', '#Technology', '#DigitalTransformation', '#FutureOfWork',
        '#RemoteWork', '#DiversityAndInclusion', '#Sustainability', '#AI', '#DataScience'
      ]
    };
    return fallback[platform] || fallback.linkedin;
  }
}

