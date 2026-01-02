import { AppLayout } from '@/components/layout/AppLayout';
import { EngagementChart } from '@/components/dashboard/EngagementChart';
import { BestTimesCard } from '@/components/dashboard/BestTimesCard';
import { PlatformStats } from '@/components/dashboard/PlatformStats';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAnalytics } from '@/hooks/useAnalytics';
import { usePosts } from '@/hooks/usePosts';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { RefreshCw } from 'lucide-react';

export default function AnalyticsPage() {
  const { data: analytics, isLoading: analyticsLoading, error: analyticsError, isFetching: analyticsFetching } = useAnalytics();
  const { posts, isLoading: postsLoading } = usePosts();

  const hourlyData = analytics?.bestHours.map((h) => ({
    hour: `${h.hour}:00`,
    engagement: h.avgEngagement,
  })) || [];

  const hasData = analytics && (
    analytics.bestDays.length > 0 ||
    analytics.bestHours.length > 0 ||
    analytics.topPlatforms.length > 0 ||
    analytics.engagementTrend.length > 0
  );

  if (analyticsLoading || postsLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="h-[400px] rounded-lg lg:col-span-2" />
            <Skeleton className="h-[400px] rounded-lg" />
          </div>
        </div>
      </AppLayout>
    );
  }

  // Show error state
  if (analyticsError) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground">Deep dive into your content performance</p>
          </div>
          <Card className="glass-card">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-destructive"
                  >
                    <circle cx="12" cy="12" r="10"></circle>
                    <line x1="12" y1="8" x2="12" y2="12"></line>
                    <line x1="12" y1="16" x2="12.01" y2="16"></line>
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">Error Loading Analytics</h3>
                <p className="text-muted-foreground mb-4">
                  {analyticsError instanceof Error ? analyticsError.message : 'Failed to load analytics data'}
                </p>
                <p className="text-sm text-muted-foreground">
                  Please try refreshing the page or check your connection.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  // Show empty state if no data
  if (!hasData) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground">Deep dive into your content performance</p>
          </div>

          <Card className="glass-card">
            <CardContent className="flex flex-col items-center justify-center py-16">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-muted-foreground"
                  >
                    <line x1="12" y1="20" x2="12" y2="10"></line>
                    <line x1="18" y1="20" x2="18" y2="4"></line>
                    <line x1="6" y1="20" x2="6" y2="16"></line>
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No Analytics Data Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Analytics are generated from posts with engagement data. 
                  {posts.length === 0 ? (
                    <> Start by creating your first post!</>
                  ) : (
                    <> You currently have {posts.length} post{posts.length !== 1 ? 's' : ''}, but they don't have engagement data yet.</>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">
                  <strong>Tip:</strong> Create posts and add engagement data to see analytics insights about your best posting times and platform performance.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Performance Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 rounded-lg bg-muted/50">
                  <p className="text-4xl font-bold text-primary">{posts.length}</p>
                  <p className="text-muted-foreground mt-1">Total Posts</p>
                </div>
                <div className="text-center p-6 rounded-lg bg-muted/50">
                  <p className="text-4xl font-bold text-primary">0</p>
                  <p className="text-muted-foreground mt-1">Total Engagement</p>
                </div>
                <div className="text-center p-6 rounded-lg bg-muted/50">
                  <p className="text-4xl font-bold text-primary">N/A</p>
                  <p className="text-muted-foreground mt-1">Best Day to Post</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
            <p className="text-muted-foreground">Deep dive into your content performance</p>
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <EngagementChart data={analytics?.engagementTrend || []} />
          </div>
          <PlatformStats data={analytics?.topPlatforms || []} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <BestTimesCard 
            bestDays={analytics?.bestDays || []} 
            bestHours={analytics?.bestHours || []} 
          />
          
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg font-semibold">Hourly Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px]">
                {hourlyData.length === 0 ? (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <p className="text-sm">No hourly data available</p>
                      <p className="text-xs mt-1">Create posts with engagement metrics to see hourly trends</p>
                    </div>
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="hour" 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={10}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px',
                          fontSize: '12px',
                        }}
                      />
                      <Bar 
                        dataKey="engagement" 
                        fill="hsl(var(--primary))" 
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Performance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6 rounded-lg bg-muted/50">
                <p className="text-4xl font-bold text-primary">{posts.length}</p>
                <p className="text-muted-foreground mt-1">Total Posts</p>
              </div>
              <div className="text-center p-6 rounded-lg bg-muted/50">
                <p className="text-4xl font-bold text-primary">
                  {analytics?.topPlatforms.reduce((sum, p) => sum + p.totalEngagement, 0).toLocaleString() || 0}
                </p>
                <p className="text-muted-foreground mt-1">Total Engagement</p>
              </div>
              <div className="text-center p-6 rounded-lg bg-muted/50">
                <p className="text-4xl font-bold text-primary">
                  {analytics?.bestDays[0]?.day || 'N/A'}
                </p>
                <p className="text-muted-foreground mt-1">Best Day to Post</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
