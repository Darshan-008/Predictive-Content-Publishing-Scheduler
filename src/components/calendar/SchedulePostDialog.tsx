import { useState } from 'react';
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
import { Sparkles, Loader2, Hash, X } from 'lucide-react';
import { toast } from 'sonner';
import * as api from '@/integrations/mongodb/client';
import { cn } from '@/lib/utils';
import type { Platform, ScheduledPost, AnalyticsData } from '@/types/database';
import { useAIRecommendations } from '@/hooks/useAIRecommendations';

interface SchedulePostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate: Date | null;
  analytics: AnalyticsData;
  onSchedule: (post: Omit<ScheduledPost, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void;
  isLoading?: boolean;
}

export function SchedulePostDialog({
  open,
  onOpenChange,
  selectedDate,
  analytics,
  onSchedule,
  isLoading,
}: SchedulePostDialogProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [platform, setPlatform] = useState<Platform>('linkedin');
  const [scheduledFor, setScheduledFor] = useState('');
  const [aiHeadline, setAiHeadline] = useState('');
  const [aiReason, setAiReason] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [suggestedHashtags, setSuggestedHashtags] = useState<string[]>([]);
  const [isLoadingHashtags, setIsLoadingHashtags] = useState(false);

  const { generateRecommendation, generateHeadline, isGeneratingRecommendation, isGeneratingHeadline } = useAIRecommendations();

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
    setContent(prev => prev + ` ${hashtag}`);
    
    // Remove from suggested
    setSuggestedHashtags(prev => prev.filter(h => h !== hashtag));
  };

  // Remove hashtag
  const handleRemoveHashtag = (hashtag: string) => {
    setHashtags(prev => prev.filter(h => h !== hashtag));
    // Remove from content
    setContent(prev => prev.replace(new RegExp(`\\s*${hashtag.replace('#', '\\#')}`, 'g'), ''));
  };

  const handleGenerateAI = async () => {
    if (!content.trim()) {
      toast.error('Please enter some content first');
      return;
    }

    try {
      const [recommendation, headline] = await Promise.all([
        generateRecommendation({ content, platform, analytics }),
        generateHeadline({ content, platform }),
      ]);

      if (recommendation) {
        const suggestedDate = new Date(recommendation.suggestedTime);
        setScheduledFor(suggestedDate.toISOString().slice(0, 16));
        setAiReason(recommendation.reason);
        toast.success('AI recommendation generated!');
      }
      if (headline) {
        setAiHeadline(headline);
        // Auto-fill headline if title is empty
        if (!title.trim()) {
          setTitle(headline);
          toast.success('Headline auto-filled!');
        } else {
          toast.success('Headline generated! Click to use it.');
        }
      }
    } catch (error: any) {
      toast.error('Failed to generate AI recommendations: ' + (error.message || 'Unknown error'));
    }
  };

  const handleSubmit = () => {
    if (!title.trim() || !content.trim() || !scheduledFor) return;

    onSchedule({
      title,
      content,
      platform,
      scheduled_for: scheduledFor,
      ai_generated_headline: aiHeadline || null,
      ai_recommendation_reason: aiReason || null,
      status: 'scheduled',
    });

    // Reset form
    setTitle('');
    setContent('');
    setPlatform('linkedin');
    setScheduledFor('');
    setAiHeadline('');
    setAiReason('');
  };

  // Set initial date when dialog opens
  useState(() => {
    if (selectedDate) {
      setScheduledFor(selectedDate.toISOString().slice(0, 16));
    }
  });

  const isGenerating = isGeneratingRecommendation || isGeneratingHeadline;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Schedule New Post
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1 min-h-0 scrollbar-hide">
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
              <Label htmlFor="scheduled-for">Schedule For</Label>
              <Input
                id="scheduled-for"
                type="datetime-local"
                value={scheduledFor}
                onChange={(e) => setScheduledFor(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="title">Title / Headline</Label>
              {aiHeadline && title !== aiHeadline && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setTitle(aiHeadline)}
                  className="h-7 text-xs"
                >
                  <Sparkles className="w-3 h-3 mr-1" />
                  Use AI Headline
                </Button>
              )}
            </div>
            <div className="relative">
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter post title..."
                className="pr-10"
              />
              {aiHeadline && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2">
                  <Sparkles className="w-4 h-4 text-accent" />
                </span>
              )}
            </div>
            {aiHeadline && title !== aiHeadline && (
              <p className="text-xs text-muted-foreground">
                AI-generated headline available: "{aiHeadline}"
              </p>
            )}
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
                    <Hash className="w-3 h-3" />
                    AI Hashtags
                  </>
                )}
              </Button>
            </div>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                // Update hashtags when content changes
                const extracted = extractHashtags(e.target.value);
                setHashtags(extracted);
              }}
              placeholder="Write your post content..."
              rows={4}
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

          <Button
            type="button"
            variant="outline"
            className="w-full gap-2"
            onClick={handleGenerateAI}
            disabled={!content.trim() || isGenerating}
          >
            {isGenerating ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Generate AI Recommendations
          </Button>

          {aiReason && (
            <div className="p-4 rounded-lg bg-primary/5 border border-primary/20">
              <p className="text-sm font-medium text-primary mb-1">AI Recommendation</p>
              <p className="text-sm text-muted-foreground">{aiReason}</p>
            </div>
          )}
        </div>

        <DialogFooter className="flex-shrink-0 border-t pt-4 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading || !title.trim() || !content.trim()}>
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Schedule Post
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
