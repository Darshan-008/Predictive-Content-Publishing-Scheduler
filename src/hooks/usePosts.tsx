import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as api from '@/integrations/mongodb/client';
import type { Post, PostWithEngagement, Platform, PostStatus } from '@/types/database';
import { useAuth } from './useAuth';
import { toast } from 'sonner';

export function usePosts() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const postsQuery = useQuery({
    queryKey: ['posts', user?.id],
    queryFn: async (): Promise<PostWithEngagement[]> => {
      if (!user) return [];
      const posts = await api.getPosts();
      return posts || [];
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds for real-time updates
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    staleTime: 0, // Always consider data stale to enable refetching
  });

  const createPostMutation = useMutation({
    mutationFn: async (post: Omit<Post, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
      if (!user) throw new Error('Not authenticated');
      return await api.createPost(post);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] }); // Refresh analytics when posts change
      toast.success('Post created successfully');
    },
    onError: (error: any) => {
      toast.error('Failed to create post: ' + (error.message || 'Unknown error'));
    },
  });

  const updatePostMutation = useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Post> & { id: string }) => {
      return await api.updatePost(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] }); // Refresh analytics when posts change
      toast.success('Post updated successfully');
    },
    onError: (error: any) => {
      toast.error('Failed to update post: ' + (error.message || 'Unknown error'));
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.deletePost(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] }); // Refresh analytics when posts change
      toast.success('Post deleted successfully');
    },
    onError: (error: any) => {
      toast.error('Failed to delete post: ' + (error.message || 'Unknown error'));
    },
  });

  return {
    posts: postsQuery.data || [],
    isLoading: postsQuery.isLoading,
    error: postsQuery.error,
    createPost: createPostMutation.mutate,
    updatePost: updatePostMutation.mutate,
    deletePost: deletePostMutation.mutate,
    isCreating: createPostMutation.isPending,
    isUpdating: updatePostMutation.isPending,
    isDeleting: deletePostMutation.isPending,
  };
}
