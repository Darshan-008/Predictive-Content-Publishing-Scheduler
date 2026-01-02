import { useQuery } from '@tanstack/react-query';
import * as api from '@/integrations/mongodb/client';
import type { AnalyticsData } from '@/types/database';
import { useAuth } from './useAuth';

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

      const analytics = await api.getAnalytics();
      return analytics || {
        bestDays: [],
        bestHours: [],
        topPlatforms: [],
        engagementTrend: [],
      };
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0, // Always consider data stale to enable refetching
  });
}
