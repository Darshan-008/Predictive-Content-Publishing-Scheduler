export type Platform = 'linkedin' | 'twitter' | 'instagram';
export type PostStatus = 'draft' | 'scheduled' | 'published';

export interface Post {
  id: string;
  user_id: string;
  title: string;
  content: string;
  platform: Platform;
  published_at: string | null;
  status: PostStatus;
  created_at: string;
  updated_at: string;
}

export interface Engagement {
  id: string;
  post_id: string;
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  impressions: number;
  recorded_at: string;
}

export interface ScheduledPost {
  id: string;
  user_id: string;
  title: string;
  content: string;
  platform: Platform;
  scheduled_for: string;
  ai_generated_headline: string | null;
  ai_recommendation_reason: string | null;
  status: PostStatus;
  created_at: string;
  updated_at: string;
}

export interface PostWithEngagement extends Post {
  engagement?: Engagement;
}

export interface AnalyticsData {
  bestDays: { day: string; avgEngagement: number }[];
  bestHours: { hour: number; avgEngagement: number }[];
  topPlatforms: { platform: Platform; totalEngagement: number }[];
  engagementTrend: { date: string; engagement: number }[];
}

export interface AIRecommendation {
  suggestedTime: string;
  headline: string;
  reason: string;
  confidence: number;
}
