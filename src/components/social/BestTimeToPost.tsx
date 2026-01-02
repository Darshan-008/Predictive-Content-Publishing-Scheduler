import { useQuery } from '@tanstack/react-query';
import * as api from '@/integrations/mongodb/client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Clock, Calendar, TrendingUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BestTimeToPostProps {
  accountId: string;
  platform: 'linkedin' | 'twitter' | 'instagram';
}

interface BestTimeData {
  bestDays: Array<{ day: string; avgEngagement: number; count: number }>;
  bestHours: Array<{ hour: number; avgEngagement: number; count: number; displayTime: string }>;
  totalPosts: number;
  platform: string;
  message?: string;
}

const DAYS_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function BestTimeToPost({ accountId, platform }: BestTimeToPostProps) {
  const { data, isLoading, error } = useQuery<BestTimeData>({
    queryKey: ['best-time-to-post', accountId],
    queryFn: () => api.getBestTimeToPost(accountId),
    enabled: !!accountId,
    retry: 1,
  });

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Best Time to Post
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !data) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Best Time to Post
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Unable to calculate best posting times.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (data.message || data.bestDays.length === 0) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Best Time to Post
          </CardTitle>
          <CardDescription>
            Based on {data.totalPosts || 0} published posts
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Calendar className="w-12 h-12 text-muted-foreground/50 mb-2" />
            <p className="text-sm text-muted-foreground">
              {data.message || 'Not enough data to determine best posting times.'}
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              Post more content to see personalized recommendations.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Sort days by order
  const sortedDays = [...data.bestDays].sort((a, b) => {
    return DAYS_ORDER.indexOf(a.day) - DAYS_ORDER.indexOf(b.day);
  });

  // Get max engagement for scaling
  const maxDayEngagement = Math.max(...data.bestDays.map(d => d.avgEngagement), 1);
  const maxHourEngagement = Math.max(...data.bestHours.map(h => h.avgEngagement), 1);

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Clock className="w-5 h-5" />
          Best Time to Post
        </CardTitle>
        <CardDescription>
          Based on {data.totalPosts} published posts
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Best Days */}
        <div>
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Calendar className="w-4 h-4" />
            Best Days
          </h4>
          <div className="space-y-2">
            {sortedDays.map((dayData, index) => {
              const width = (dayData.avgEngagement / maxDayEngagement) * 100;
              const isTop = index < 3;
              return (
                <div key={dayData.day} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className={cn(
                      "font-medium",
                      isTop && "text-primary"
                    )}>
                      {dayData.day}
                    </span>
                    <span className="text-muted-foreground">
                      {dayData.avgEngagement} avg • {dayData.count} posts
                    </span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        isTop ? "bg-primary" : "bg-muted-foreground/50"
                      )}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Best Hours */}
        <div>
          <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Best Hours
          </h4>
          <div className="grid grid-cols-2 gap-3">
            {data.bestHours.map((hourData, index) => {
              const width = (hourData.avgEngagement / maxHourEngagement) * 100;
              const isTop = index < 3;
              return (
                <div
                  key={hourData.hour}
                  className={cn(
                    "p-3 rounded-lg border transition-all",
                    isTop ? "border-primary bg-primary/5" : "border-border bg-muted/30"
                  )}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={cn(
                      "text-sm font-semibold",
                      isTop && "text-primary"
                    )}>
                      {hourData.displayTime}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {hourData.avgEngagement}
                    </span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all",
                        isTop ? "bg-primary" : "bg-muted-foreground/50"
                      )}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {hourData.count} posts
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summary */}
        {data.bestDays.length > 0 && data.bestHours.length > 0 && (
          <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
            <p className="text-sm font-medium mb-1">💡 Recommendation</p>
            <p className="text-xs text-muted-foreground">
              Post on <strong>{data.bestDays[0]?.day}</strong> around{' '}
              <strong>{data.bestHours[0]?.displayTime}</strong> for maximum engagement.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}


