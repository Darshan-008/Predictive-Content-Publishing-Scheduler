import axios from 'axios';
import SocialMediaAccount from '../models/SocialMediaAccount';

export class TwitterService {
  private static readonly API_BASE = 'https://api.twitter.com/2';

  /**
   * Post a tweet to Twitter
   */
  static async postTweet(accountId: string, content: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'twitter') {
      throw new Error('Twitter account not found');
    }

    if (!account.isActive) {
      throw new Error('Twitter account is not active');
    }

    // Twitter API v2 endpoint for creating tweets
    try {
      const response = await axios.post(
        `${this.API_BASE}/tweets`,
        {
          text: content.substring(0, 280), // Twitter character limit
        },
        {
          headers: {
            'Authorization': `Bearer ${account.accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Twitter API Error:', error.response?.data || error.message);
      throw new Error(`Twitter API error: ${error.response?.data?.detail || error.message}`);
    }
  }

  /**
   * Get user profile information
   */
  static async getProfile(accountId: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'twitter') {
      throw new Error('Twitter account not found');
    }

    try {
      const response = await axios.get(
        `${this.API_BASE}/users/me?user.fields=name,username,profile_image_url`,
        {
          headers: {
            'Authorization': `Bearer ${account.accessToken}`,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      console.error('Twitter Profile Error:', error.response?.data || error.message);
      throw new Error(`Failed to fetch Twitter profile: ${error.message}`);
    }
  }

  /**
   * Get tweet engagement metrics
   */
  static async getTweetEngagement(tweetId: string, accountId: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'twitter') {
      throw new Error('Twitter account not found');
    }

    try {
      const response = await axios.get(
        `${this.API_BASE}/tweets/${tweetId}?tweet.fields=public_metrics`,
        {
          headers: {
            'Authorization': `Bearer ${account.accessToken}`,
          },
        }
      );

      const metrics = response.data?.data?.public_metrics || {};
      return {
        likes: metrics.like_count || 0,
        comments: metrics.reply_count || 0,
        shares: metrics.retweet_count || 0,
        clicks: 0, // Not available in standard API
        impressions: metrics.impression_count || 0,
      };
    } catch (error: any) {
      console.error('Twitter Engagement Error:', error.response?.data || error.message);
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
   * Get account statistics (followers, following, tweets, engagement rate)
   */
  static async getAccountStatistics(accountId: string): Promise<any> {
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'twitter') {
      throw new Error('Twitter account not found');
    }

    try {
      // Get user profile with public metrics
      const profileResponse = await axios.get(
        `${this.API_BASE}/users/me?user.fields=name,username,profile_image_url,public_metrics`,
        {
          headers: {
            'Authorization': `Bearer ${account.accessToken}`,
          },
        }
      );

      const user = profileResponse.data?.data;
      const metrics = user?.public_metrics || {};
      
      const followers = metrics.followers_count || 0;
      const following = metrics.following_count || 0;
      const tweetsCount = metrics.tweet_count || 0;

      // Get recent tweets to calculate average engagement
      let avgEngagement = 0;
      try {
        const tweetsResponse = await axios.get(
          `${this.API_BASE}/users/me/tweets?tweet.fields=public_metrics&max_results=10`,
          {
            headers: {
              'Authorization': `Bearer ${account.accessToken}`,
            },
          }
        );

        const tweets = tweetsResponse.data?.data || [];
        if (tweets.length > 0) {
          const totalEngagement = tweets.reduce((sum: number, tweet: any) => {
            const tweetMetrics = tweet.public_metrics || {};
            return sum + (tweetMetrics.like_count || 0) + 
                   (tweetMetrics.reply_count || 0) + 
                   (tweetMetrics.retweet_count || 0);
          }, 0);
          avgEngagement = Math.round(totalEngagement / tweets.length);
        }
      } catch (tweetsError) {
        console.log('Could not fetch tweets for engagement calculation');
      }

      return {
        followers,
        following,
        tweetsCount,
        avgEngagement,
        engagementRate: followers > 0 ? ((avgEngagement / followers) * 100).toFixed(2) : 0,
        username: user?.username || account.accountUsername,
        name: user?.name || account.accountName,
      };
    } catch (error: any) {
      console.error('Twitter Statistics Error:', error.response?.data || error.message);
      // Return fallback data
      return {
        followers: 0,
        following: 0,
        tweetsCount: 0,
        avgEngagement: 0,
        engagementRate: 0,
        username: account.accountUsername || 'Unknown',
        name: account.accountName || 'Unknown',
      };
    }
  }

  /**
   * Get real-time trending hashtags from Twitter
   */
  static async getTrendingHashtags(accountId: string, woeid: number = 1): Promise<string[]> {
    // Note: Twitter API v2 doesn't have a direct trending endpoint
    // We'll use search to find popular hashtags from recent tweets
    const account = await SocialMediaAccount.findById(accountId);
    if (!account || account.platform !== 'twitter') {
      throw new Error('Twitter account not found');
    }

    try {
      // Search for popular tweets with hashtags
      // Using a general search to find trending topics
      const response = await axios.get(
        `${this.API_BASE}/tweets/search/recent?query=hashtags -is:retweet lang:en&tweet.fields=public_metrics,entities&max_results=100&sort_order=popularity`,
        {
          headers: {
            'Authorization': `Bearer ${account.accessToken}`,
          },
        }
      );

      const tweets = response.data?.data || [];
      const hashtagCounts: Record<string, number> = {};

      // Extract hashtags from tweets and count occurrences
      tweets.forEach((tweet: any) => {
        const hashtags = tweet.entities?.hashtags || [];
        hashtags.forEach((tag: any) => {
          const hashtag = `#${tag.tag}`;
          hashtagCounts[hashtag] = (hashtagCounts[hashtag] || 0) + 1;
        });
      });

      // Sort by popularity and return top hashtags
      const trendingHashtags = Object.entries(hashtagCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 20)
        .map(([hashtag]) => hashtag);

      return trendingHashtags.length > 0 ? trendingHashtags : this.getFallbackTrendingHashtags('twitter');
    } catch (error: any) {
      console.error('Twitter Trending Hashtags Error:', error.response?.data || error.message);
      // Return fallback trending hashtags
      return this.getFallbackTrendingHashtags('twitter');
    }
  }

  /**
   * Fallback trending hashtags when API fails
   */
  private static getFallbackTrendingHashtags(platform: string): string[] {
    const fallback: Record<string, string[]> = {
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
    return fallback[platform] || fallback.twitter;
  }
}


