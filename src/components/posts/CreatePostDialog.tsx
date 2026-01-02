import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2, Sparkles, Hash, X } from 'lucide-react';
import { toast } from 'sonner';
import * as api from '@/integrations/mongodb/client';
import { cn } from '@/lib/utils';
import type { Platform, PostStatus } from '@/types/database';

interface CreatePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreate: (post: {
    title: string;
    content: string;
    platform: Platform;
    status: PostStatus;
    published_at?: string | null;
  }) => void;
  isLoading?: boolean;
  editingPost?: {
    id: string;
    title: string;
    content: string;
    platform: Platform;
    status: PostStatus;
    published_at?: string | null;
  } | null;
}

export function CreatePostDialog({
  open,
  onOpenChange,
  onCreate,
  isLoading,
  editingPost,
}: CreatePostDialogProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [platform, setPlatform] = useState<Platform>('linkedin');
  const [status, setStatus] = useState<PostStatus>('draft');
  const [publishedAt, setPublishedAt] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [suggestedHashtags, setSuggestedHashtags] = useState<string[]>([]);
  const [isLoadingHashtags, setIsLoadingHashtags] = useState(false);

  // Reset form when dialog opens/closes or when editingPost changes
  useEffect(() => {
    if (open) {
      if (editingPost) {
        setTitle(editingPost.title);
        setContent(editingPost.content);
        setPlatform(editingPost.platform);
        setStatus(editingPost.status);
        setPublishedAt(editingPost.published_at ? new Date(editingPost.published_at).toISOString().slice(0, 16) : '');
        // Extract existing hashtags from content
        const existingHashtags = extractHashtags(editingPost.content);
        setHashtags(existingHashtags);
      } else {
        setTitle('');
        setContent('');
        setPlatform('linkedin');
        setStatus('draft');
        setPublishedAt('');
        setHashtags([]);
        setSuggestedHashtags([]);
      }
    }
  }, [open, editingPost]);

  // Extract hashtags from text
  const extractHashtags = (text: string): string[] => {
    const hashtagRegex = /#\w+/g;
    const matches = text.match(hashtagRegex);
    return matches ? [...new Set(matches)] : [];
  };

  // Generate AI hashtags
  const handleGenerateHashtags = async () => {
    if (!content.trim()) {
      toast.error('Please enter some content first');
      return;
    }

    setIsLoadingHashtags(true);
    try {
      const response = await api.generateHashtags({
        content,
        platform,
        title,
      });
      
      if (response?.hashtags) {
        setSuggestedHashtags(response.hashtags);
        const realTimeMsg = response.isRealTime 
          ? `Fetched ${response.realTimeCount} real-time trending hashtags from ${platform}!`
          : `Generated ${response.hashtags.length} AI-powered hashtag suggestions!`;
        toast.success(realTimeMsg);
      }
    } catch (error: any) {
      toast.error('Failed to generate hashtags: ' + (error.message || 'Unknown error'));
    } finally {
      setIsLoadingHashtags(false);
    }
  };

  // Add hashtag to content
  const handleAddHashtag = (hashtag: string) => {
    if (hashtags.includes(hashtag)) return;
    
    const newHashtags = [...hashtags, hashtag];
    setHashtags(newHashtags);
    
    // Add hashtag to content
    const hashtagText = platform === 'linkedin' 
      ? ` ${hashtag}` 
      : ` ${hashtag}`;
    setContent(prev => prev + hashtagText);
    
    // Remove from suggested
    setSuggestedHashtags(prev => prev.filter(h => h !== hashtag));
  };

  // Remove hashtag
  const handleRemoveHashtag = (hashtag: string) => {
    setHashtags(prev => prev.filter(h => h !== hashtag));
    // Remove from content
    setContent(prev => prev.replace(new RegExp(`\\s*${hashtag.replace('#', '\\#')}`, 'g'), ''));
  };

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) return;

    onCreate({
      title: title.trim(),
      content: content.trim(),
      platform,
      status,
      published_at: publishedAt ? new Date(publishedAt).toISOString() : null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{editingPost ? 'Edit Post' : 'Create New Post'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1 min-h-0 scrollbar-hide">
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input
              id="title"
              placeholder="Enter post title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="content">Content</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerateHashtags}
                disabled={isLoadingHashtags || !content.trim()}
                className="gap-2"
              >
                {isLoadingHashtags ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3" />
                    AI Hashtags
                  </>
                )}
              </Button>
            </div>
            <Textarea
              id="content"
              placeholder="Write your post content..."
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                // Update hashtags when content changes
                const extracted = extractHashtags(e.target.value);
                setHashtags(extracted);
              }}
              rows={8}
            />
            
            {/* Selected Hashtags */}
            {hashtags.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">Selected Hashtags</Label>
                <div className="flex flex-wrap gap-2">
                  {hashtags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="gap-1 cursor-pointer hover:bg-destructive/10"
                      onClick={() => handleRemoveHashtag(tag)}
                    >
                      {tag}
                      <X className="w-3 h-3" />
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Suggested Hashtags */}
            {suggestedHashtags.length > 0 && (
              <div className="space-y-2 p-3 rounded-lg bg-muted/50 border border-border">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-primary" />
                    <Label className="text-xs font-semibold">Trending Hashtags</Label>
                  </div>
                  <Badge variant="secondary" className="text-xs">
                    <Sparkles className="w-3 h-3 mr-1" />
                    Real-time
                  </Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestedHashtags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="outline"
                      className={cn(
                        "cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors",
                        hashtags.includes(tag) && "opacity-50 cursor-not-allowed"
                      )}
                      onClick={() => !hashtags.includes(tag) && handleAddHashtag(tag)}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Click on hashtags to add them to your post • Updated in real-time from {platform}
                </p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="platform">Platform</Label>
              <Select value={platform} onValueChange={(v) => setPlatform(v as Platform)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                  <SelectItem value="twitter">Twitter</SelectItem>
                  <SelectItem value="instagram">Instagram</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as PostStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="published-at">Published Date (Optional)</Label>
            <Input
              id="published-at"
              type="datetime-local"
              value={publishedAt}
              onChange={(e) => setPublishedAt(e.target.value)}
            />
          </div>
        </div>

        <DialogFooter className="flex-shrink-0 border-t pt-4 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || !title.trim() || !content.trim()}>
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {editingPost ? 'Update' : 'Create'} Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


