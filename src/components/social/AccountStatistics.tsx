import { useQuery } from '@tanstack/react-query';
import * as api from '@/integrations/mongodb/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, MessageSquare, Heart, TrendingUp, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AccountStatisticsProps {
  accountId: string;
  platform: 'linkedin' | 'twitter' | 'instagram';
}

interface Statistics {
  followers?: number;
  following?: number;
  connections?: number;
  postsCount?: number;
  tweetsCount?: number;
  avgEngagement?: number;
  engagementRate?: string | number;
  username?: string;
  name?: string;
}

export function AccountStatistics({ accountId, platform }: AccountStatisticsProps) {
  const { data: statistics, isLoading, error } = useQuery<Statistics>({
    queryKey: ['account-statistics', accountId],
    queryFn: () => api.getAccountStatistics(accountId),
    enabled: !!accountId,
    retry: 1,
  });

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">Account Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !statistics) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="text-lg">Account Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            Unable to load statistics. Make sure your account is properly connected.
          </p>
        </CardContent>
      </Card>
    );
  }

  const getPlatformSpecificStats = () => {
    switch (platform) {
      case 'twitter':
        return [
          {
            label: 'Followers',
            value: statistics.followers?.toLocaleString() || '0',
            icon: Users,
            color: 'text-sky-500',
          },
          {
            label: 'Following',
            value: statistics.following?.toLocaleString() || '0',
            icon: Users,
            color: 'text-sky-500',
          },
          {
            label: 'Tweets',
            value: statistics.tweetsCount?.toLocaleString() || '0',
            icon: MessageSquare,
            color: 'text-sky-500',
          },
        ];
      case 'instagram':
        return [
          {
            label: 'Followers',
            value: statistics.followers?.toLocaleString() || '0',
            icon: Users,
            color: 'text-pink-500',
          },
          {
            label: 'Posts',
            value: statistics.postsCount?.toLocaleString() || '0',
            icon: MessageSquare,
            color: 'text-pink-500',
          },
        ];
      case 'linkedin':
        return [
          {
            label: 'Connections',
            value: statistics.connections?.toLocaleString() || '0',
            icon: Users,
            color: 'text-blue-600',
          },
          {
            label: 'Followers',
            value: statistics.followers?.toLocaleString() || '0',
            icon: Users,
            color: 'text-blue-600',
          },
        ];
      default:
        return [];
    }
  };

  const stats = getPlatformSpecificStats();

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg">Account Statistics</CardTitle>
        {statistics.username && (
          <p className="text-sm text-muted-foreground">@{statistics.username}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div
                key={index}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/50"
              >
                <div className={cn("p-2 rounded-lg bg-background", stat.color)}>
                  <Icon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-lg font-semibold">{stat.value}</p>
                </div>
              </div>
            );
          })}
          
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div className="p-2 rounded-lg bg-background text-success">
              <Heart className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg Engagement</p>
              <p className="text-lg font-semibold">
                {statistics.avgEngagement?.toLocaleString() || '0'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div className="p-2 rounded-lg bg-background text-warning">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Engagement Rate</p>
              <p className="text-lg font-semibold">
                {statistics.engagementRate ? `${statistics.engagementRate}%` : '0%'}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


