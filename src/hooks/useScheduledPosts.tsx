import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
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
      
      const { data, error } = await supabase
        .from('scheduled_posts')
        .select('*')
        .eq('user_id', user.id)
        .order('scheduled_for', { ascending: true });

      if (error) throw error;
      
      return (data || []).map(post => ({
        ...post,
        platform: post.platform as Platform,
        status: post.status as PostStatus,
      }));
    },
    enabled: !!user,
  });

  const createScheduledPostMutation = useMutation({
    mutationFn: async (post: Omit<ScheduledPost, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      if (!user) throw new Error('Not authenticated');
      
      const { data, error } = await supabase
        .from('scheduled_posts')
        .insert({ ...post, user_id: user.id })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
      toast.success('Post scheduled successfully');
    },
    onError: (error) => {
      toast.error('Failed to schedule post: ' + error.message);
    },
  });

  const updateScheduledPostMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<ScheduledPost> & { id: string }) => {
      const { data, error } = await supabase
        .from('scheduled_posts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
      toast.success('Scheduled post updated');
    },
    onError: (error) => {
      toast.error('Failed to update scheduled post: ' + error.message);
    },
  });

  const deleteScheduledPostMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('scheduled_posts').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['scheduled-posts'] });
      toast.success('Scheduled post removed');
    },
    onError: (error) => {
      toast.error('Failed to remove scheduled post: ' + error.message);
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
