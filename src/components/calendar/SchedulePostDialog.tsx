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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sparkles, Loader2 } from 'lucide-react';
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

  const { generateRecommendation, generateHeadline, isGeneratingRecommendation, isGeneratingHeadline } = useAIRecommendations();

  const handleGenerateAI = async () => {
    if (!content.trim()) return;

    const [recommendation, headline] = await Promise.all([
      generateRecommendation({ content, platform, analytics }),
      generateHeadline({ content, platform }),
    ]);

    if (recommendation) {
      setScheduledFor(recommendation.suggestedTime);
      setAiReason(recommendation.reason);
    }
    if (headline) {
      setAiHeadline(headline);
      if (!title.trim()) {
        setTitle(headline);
      }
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
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            Schedule New Post
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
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
            <Label htmlFor="title">Title / Headline</Label>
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
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Content</Label>
            <Textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your post content..."
              rows={4}
            />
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

        <DialogFooter>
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
