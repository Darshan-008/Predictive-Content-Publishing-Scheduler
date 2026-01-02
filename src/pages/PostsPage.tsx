import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { PostCard } from '@/components/posts/PostCard';
import { CreatePostDialog } from '@/components/posts/CreatePostDialog';
import { ExportButton } from '@/components/calendar/ExportButton';
import { usePosts } from '@/hooks/usePosts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Search, Filter, Plus } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import type { Platform, Post, PostWithEngagement } from '@/types/database';

export default function PostsPage() {
  const { posts, isLoading, createPost, updatePost, deletePost, isCreating, isUpdating } = usePosts();
  const [searchQuery, setSearchQuery] = useState('');
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostWithEngagement | null>(null);

  const filteredPosts = posts.filter((post) => {
    const matchesSearch = 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform = platformFilter === 'all' || post.platform === platformFilter;
    return matchesSearch && matchesPlatform;
  });

  const handleCreatePost = (postData: {
    title: string;
    content: string;
    platform: Platform;
    status: string;
    published_at?: string | null;
  }) => {
    if (editingPost) {
      updatePost({ id: editingPost.id, ...postData });
      setEditingPost(null);
    } else {
      createPost(postData);
    }
    setDialogOpen(false);
  };

  const handleEditPost = (post: PostWithEngagement) => {
    setEditingPost(post);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingPost(null);
  };

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-lg" />
            ))}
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
            <h1 className="text-2xl font-bold text-foreground">Posts</h1>
            <p className="text-muted-foreground">View and manage your posts</p>
          </div>
          <div className="flex items-center gap-2">
            <ExportButton type="posts" />
            <Button onClick={() => { setEditingPost(null); setDialogOpen(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Create Post
            </Button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            <Select value={platformFilter} onValueChange={(v) => setPlatformFilter(v as Platform | 'all')}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="All platforms" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Platforms</SelectItem>
                <SelectItem value="linkedin">LinkedIn</SelectItem>
                <SelectItem value="twitter">Twitter</SelectItem>
                <SelectItem value="instagram">Instagram</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPosts.map((post) => (
            <PostCard 
              key={post.id} 
              post={post} 
              onEdit={handleEditPost}
              onDelete={deletePost}
            />
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-4">
              {searchQuery || platformFilter !== 'all' 
                ? 'No posts match your filters' 
                : 'No posts yet. Start creating content!'}
            </p>
            {!searchQuery && platformFilter === 'all' && (
              <Button onClick={() => { setEditingPost(null); setDialogOpen(true); }}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Post
              </Button>
            )}
          </div>
        )}

        <CreatePostDialog
          open={dialogOpen}
          onOpenChange={handleCloseDialog}
          onCreate={handleCreatePost}
          isLoading={isCreating || isUpdating}
          editingPost={editingPost ? {
            id: editingPost.id,
            title: editingPost.title,
            content: editingPost.content,
            platform: editingPost.platform,
            status: editingPost.status,
            published_at: editingPost.published_at,
          } : null}
        />
      </div>
    </AppLayout>
  );
}
