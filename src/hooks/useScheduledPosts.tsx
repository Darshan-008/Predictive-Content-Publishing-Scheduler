import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '@/integrations/mongodb/client';
import type { ScheduledPost, Platform, PostStatus } from '@/types/database';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export function useScheduledPosts() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const scheduledPostsQuery = useQuery({
    queryKey: ['scheduled-posts', user?.id],
    queryFn: async (): Promise<ScheduledPost[]> => {
      if (!user) return [];
      const posts = await api.getScheduledPosts();
      return posts || [];
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0, // Always consider data stale to enable refetching
  });

  const createScheduledPostMutation = useMutation({
    mutationFn: async (post: Omit<ScheduledPost, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      if (!user) throw new Error('Not authenticated');
      return await api.createScheduledPost(post);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
      toast.success('Post scheduled successfully');
    },
    onError: (error: any) => {
      toast.error('Failed to schedule post: ' + (error.message || 'Unknown error'));
    },
  });

  const updateScheduledPostMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ScheduledPost> & { id: string }) => {
      return await api.updateScheduledPost(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
      toast.success('Scheduled post updated');
    },
    onError: (error: any) => {
      toast.error('Failed to update scheduled post: ' + (error.message || 'Unknown error'));
    },
  });

  const deleteScheduledPostMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.deleteScheduledPost(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
      toast.success('Scheduled post removed');
    },
    onError: (error: any) => {
      toast.error('Failed to remove scheduled post: ' + (error.message || 'Unknown error'));
    },
  });

  return {
    scheduledPosts: scheduledPostsQuery.data || [],
    isLoading: scheduledPostsQuery.isLoading,
    error: scheduledPostsQuery.error,
    createScheduledPost: createScheduledPostMutation.mutate,
    updateScheduledPost: updateScheduledPostMutation.mutate,
    deleteScheduledPost: deleteScheduledPostMutation.mutate,
    isCreating: createScheduledPostMutation.isPending,
    isUpdating: updateScheduledPostMutation.isPending,
    isDeleting: deleteScheduledPostMutation.isPending,
  };
}
