import { AppLayout } from '@/components/layout/AppLayout';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { EngagementChart } from '@/components/dashboard/EngagementChart';
import { BestTimesCard } from '@/components/dashboard/BestTimesCard';
import { PlatformStats } from '@/components/dashboard/PlatformStats';
import { RecentPosts } from '@/components/dashboard/RecentPosts';
import { usePosts } from '@/hooks/usePosts';
import { useScheduledPosts } from '@/hooks/useScheduledPosts';
import { useAnalytics } from '@/hooks/useAnalytics';
import { FileText, Calendar, TrendingUp, Sparkles, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
  const { posts, isLoading: postsLoading } = usePosts();
  const { scheduledPosts, isLoading: scheduledLoading } = useScheduledPosts();
  const { data: analytics, isLoading: analyticsLoading, error: analyticsError, isFetching: analyticsFetching } = useAnalytics();

  const totalEngagement = posts.reduce((sum, post) => {
    if (!post.engagement) return sum;
    return sum + post.engagement.likes + post.engagement.comments + 
           post.engagement.shares + post.engagement.clicks;
  }, 0);

  const avgEngagement = posts.length > 0 ? Math.round(totalEngagement / posts.length) : 0;

  if (postsLoading || scheduledLoading || analyticsLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-[400px] rounded-lg lg:col-span-2" />
            <Skeleton className="h-[400px] rounded-lg" />
          </div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Overview of your content performance</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            {analyticsFetching && (
              <>
                <RefreshCw className="w-3 h-3 animate-spin" />
                <span>Updating...</span>
              </>
            )}
            <span className="text-xs">Auto-refresh: 30s</span>
          </div>
        </div>

        {analyticsError && (
          <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive">
              Error loading analytics: {analyticsError instanceof Error ? analyticsError.message : 'Unknown error'}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Total Posts"
            value={posts.length}
            change="+12% from last month"
            changeType="positive"
            icon={<FileText className="w-5 h-5" />}
          />
          <MetricCard
            title="Scheduled"
            value={scheduledPosts.length}
            change="3 this week"
            changeType="neutral"
            icon={<Calendar className="w-5 h-5" />}
          />
          <MetricCard
            title="Total Engagement"
            value={totalEngagement.toLocaleString()}
            change="+23% from last month"
            changeType="positive"
            icon={<TrendingUp className="w-5 h-5" />}
          />
          <MetricCard
            title="Avg. Engagement"
            value={avgEngagement.toLocaleString()}
            change="Per post"
            changeType="neutral"
            icon={<Sparkles className="w-5 h-5" />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <EngagementChart data={analytics?.engagementTrend || []} />
          </div>
          <BestTimesCard 
            bestDays={analytics?.bestDays || []} 
            bestHours={analytics?.bestHours || []} 
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <RecentPosts posts={posts} />
          </div>
          <PlatformStats data={analytics?.topPlatforms || []} />
        </div>
      </div>
    </AppLayout>
  );
}
