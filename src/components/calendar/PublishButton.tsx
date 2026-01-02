import { Button } from '@/components/ui/button';
import { Send, Loader2 } from 'lucide-react';
import * as api from '@/integrations/mongodb/client';
import { toast } from 'sonner';
import { useState } from 'react';
import type { ScheduledPost } from '@/types/database';

interface PublishButtonProps {
  post: ScheduledPost;
  onPublished?: () => void;
  className?: string;
}

export function PublishButton({ post, onPublished, className }: PublishButtonProps) {
  const [isPublishing, setIsPublishing] = useState(false);

  const handlePublish = async () => {
    if (post.status === 'published') {
      toast.info('This post has already been published');
      return;
    }

    setIsPublishing(true);
    try {
      const result = await api.publishScheduledPost(post.id);
      toast.success('Post published successfully!', {
        description: `Engagement: ${result.engagement?.likes || 0} likes, ${result.engagement?.comments || 0} comments`,
      });
      onPublished?.();
    } catch (error: any) {
      toast.error('Failed to publish: ' + (error.message || 'Unknown error'));
    } finally {
      setIsPublishing(false);
    }
  };

  if (post.status === 'published') {
    return (
      <Button disabled variant="outline" className={className}>
        <Send className="w-4 h-4 mr-2" />
        Published
      </Button>
    );
  }

  return (
    <Button
      onClick={handlePublish}
      disabled={isPublishing}
      className={className}
    >
      {isPublishing ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Publishing...
        </>
      ) : (
        <>
          <Send className="w-4 h-4 mr-2" />
          Publish Now
        </>
      )}
    </Button>
  );
}

