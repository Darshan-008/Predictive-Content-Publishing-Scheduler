import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, MessageCircle, Share2, MousePointer } from 'lucide-react';
import type { PostWithEngagement, Platform } from '@/types/database';
import { cn } from '@/lib/utils';

interface RecentPostsProps {
  posts: PostWithEngagement[];
}

const platformStyles: Record<Platform, string> = {
  linkedin: 'bg-linkedin text-white',
  twitter: 'bg-twitter text-white',
  instagram: 'bg-instagram text-white',
};

const platformLabels: Record<Platform, string> = {
  linkedin: 'LinkedIn',
  twitter: 'Twitter',
  instagram: 'Instagram',
};

export function RecentPosts({ posts }: RecentPostsProps) {
  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Recent Posts</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {posts.slice(0, 5).map((post) => (
            <div 
              key={post.id} 
              className="p-4 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge className={cn('text-xs', platformStyles[post.platform])}>
                      {platformLabels[post.platform]}
                    </Badge>
                    {post.published_at && (
                      <span className="text-xs text-muted-foreground">
                        {new Date(post.published_at).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                  <h4 className="font-medium text-foreground truncate">{post.title}</h4>
                  <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                    {post.content}
                  </p>
                </div>
              </div>

              {post.engagement && (
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-border">
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Heart className="w-4 h-4" />
                    <span>{post.engagement.likes.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MessageCircle className="w-4 h-4" />
                    <span>{post.engagement.comments.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Share2 className="w-4 h-4" />
                    <span>{post.engagement.shares.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <MousePointer className="w-4 h-4" />
                    <span>{post.engagement.clicks.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          ))}

          {posts.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <p>No posts yet. Create your first post to get started!</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
