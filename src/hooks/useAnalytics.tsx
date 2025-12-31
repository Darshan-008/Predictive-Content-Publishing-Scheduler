import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AnalyticsData, Platform } from '@/types/database';
import { useAuth } from './useAuth';

interface PostWithPlatform {
  platform: Platform;
  published_at: string;
}

interface EngagementRow {
  likes: number;
  comments: number;
  shares: number;
  clicks: number;
  recorded_at: string;
  posts: PostWithPlatform;
}

export function useAnalytics() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['analytics', user?.id],
    queryFn: async (): Promise<AnalyticsData> => {
      if (!user) {
        return {
          bestDays: [],
          bestHours: [],
          topPlatforms: [],
          engagementTrend: [],
        };
      }

      // Get all posts with engagements for this user
      const { data: engagements, error } = await supabase
        .from('engagements')
        .select(`
          likes,
          comments,
          shares,
          clicks,
          recorded_at,
          posts!inner (
            platform,
            published_at
          )
        `)
        .eq('posts.user_id', user.id);

      if (error) throw error;

      const typedEngagements = (engagements || []) as unknown as EngagementRow[];

      // Calculate best days
      const dayEngagement: Record<string, { total: number; count: number }> = {};
      const hourEngagement: Record<number, { total: number; count: number }> = {};
      const platformEngagement: Record<Platform, number> = {
        linkedin: 0,
        twitter: 0,
        instagram: 0,
      };
      const dailyEngagement: Record<string, number> = {};

      typedEngagements.forEach((e) => {
        const totalEngagement = e.likes + e.comments + e.shares + e.clicks;
        const publishedAt = new Date(e.posts.published_at);
        const dayName = publishedAt.toLocaleDateString('en-US', { weekday: 'long' });
        const hour = publishedAt.getHours();
        const dateKey = publishedAt.toISOString().split('T')[0];

        // Aggregate by day
        if (!dayEngagement[dayName]) {
          dayEngagement[dayName] = { total: 0, count: 0 };
        }
        dayEngagement[dayName].total += totalEngagement;
        dayEngagement[dayName].count += 1;

        // Aggregate by hour
        if (!hourEngagement[hour]) {
          hourEngagement[hour] = { total: 0, count: 0 };
        }
        hourEngagement[hour].total += totalEngagement;
        hourEngagement[hour].count += 1;

        // Aggregate by platform
        platformEngagement[e.posts.platform as Platform] += totalEngagement;

        // Aggregate daily trend
        dailyEngagement[dateKey] = (dailyEngagement[dateKey] || 0) + totalEngagement;
      });

      const bestDays = Object.entries(dayEngagement)
        .map(([day, data]) => ({
          day,
          avgEngagement: Math.round(data.total / data.count),
        }))
        .sort((a, b) => b.avgEngagement - a.avgEngagement);

      const bestHours = Object.entries(hourEngagement)
        .map(([hour, data]) => ({
          hour: parseInt(hour),
          avgEngagement: Math.round(data.total / data.count),
        }))
        .sort((a, b) => b.avgEngagement - a.avgEngagement);

      const topPlatforms = Object.entries(platformEngagement)
        .map(([platform, total]) => ({
          platform: platform as Platform,
          totalEngagement: total,
        }))
        .sort((a, b) => b.totalEngagement - a.totalEngagement);

      const engagementTrend = Object.entries(dailyEngagement)
        .map(([date, engagement]) => ({ date, engagement }))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-30);

      return {
        bestDays,
        bestHours,
        topPlatforms,
        engagementTrend,
      };
    },
    enabled: !!user,
  });
}
