import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Heart, 
  MessageCircle, 
  Share2, 
  MousePointer, 
  Eye,
  MoreVertical,
  Trash2,
  Edit
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { PostWithEngagement, Platform } from '@/types/database';
import { cn } from '@/lib/utils';

interface PostCardProps {
  post: PostWithEngagement;
  onEdit?: (post: PostWithEngagement) => void;
  onDelete?: (id: string) => void;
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

export function PostCard({ post, onEdit, onDelete }: PostCardProps) {
  const totalEngagement = post.engagement 
    ? post.engagement.likes + post.engagement.comments + post.engagement.shares + post.engagement.clicks
    : 0;

  return (
    <Card className="glass-card hover:shadow-lg transition-shadow animate-fade-in">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-3">
              <Badge className={cn('text-xs', platformStyles[post.platform])}>
                {platformLabels[post.platform]}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {post.status}
              </Badge>
              {post.published_at && (
                <span className="text-xs text-muted-foreground">
                  {new Date(post.published_at).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
              )}
            </div>
            
            <h3 className="font-semibold text-foreground text-lg mb-2">{post.title}</h3>
            <p className="text-muted-foreground text-sm line-clamp-3">{post.content}</p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="shrink-0">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit?.(post)}>
                <Edit className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete?.(post.id)}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {post.engagement && (
          <div className="mt-4 pt-4 border-t border-border">
            <div className="grid grid-cols-5 gap-2">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-muted-foreground mb-1">
                  <Heart className="w-4 h-4" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {post.engagement.likes.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Likes</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-muted-foreground mb-1">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {post.engagement.comments.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Comments</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-muted-foreground mb-1">
                  <Share2 className="w-4 h-4" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {post.engagement.shares.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Shares</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-muted-foreground mb-1">
                  <MousePointer className="w-4 h-4" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {post.engagement.clicks.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Clicks</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1.5 text-muted-foreground mb-1">
                  <Eye className="w-4 h-4" />
                </div>
                <p className="text-sm font-semibold text-foreground">
                  {post.engagement.impressions.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">Views</p>
              </div>
            </div>
            
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Total Engagement</span>
              <span className="text-sm font-bold text-primary">{totalEngagement.toLocaleString()}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
