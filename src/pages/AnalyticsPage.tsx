import { AppLayout } from '@/components/layout/AppLayout';
import { EngagementChart } from '@/components/dashboard/EngagementChart';
import { BestTimesCard } from '@/components/dashboard/BestTimesCard';
import { PlatformStats } from '@/components/dashboard/PlatformStats';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAnalytics } from '@/hooks/useAnalytics';
import { usePosts } from '@/hooks/usePosts';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';

export default function AnalyticsPage() {
  const { data: analytics, isLoading: analyticsLoading } = useAnalytics();
  const { posts, isLoading: postsLoading } = usePosts();

  const hourlyData = analytics?.bestHours.map((h) => ({
    hour: `${h.hour}:00`,
    engagement: h.avgEngagement,
  })) || [];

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

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Analytics</h1>
          <p className="text-muted-foreground">Deep dive into your content performance</p>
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
