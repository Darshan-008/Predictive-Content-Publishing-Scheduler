import { useState, useCallback } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ContentCalendar } from '@/components/calendar/ContentCalendar';
import { SchedulePostDialog } from '@/components/calendar/SchedulePostDialog';
import { ExportButton } from '@/components/calendar/ExportButton';
import { useScheduledPosts } from '@/hooks/useScheduledPosts';
import { useAnalytics } from '@/hooks/useAnalytics';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import type { ScheduledPost } from '@/types/database';
import { Skeleton } from '@/components/ui/skeleton';

export default function CalendarPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedPost, setSelectedPost] = useState<ScheduledPost | null>(null);
  
  const { 
    scheduledPosts, 
    isLoading, 
    createScheduledPost, 
    updateScheduledPost,
    isCreating 
  } = useScheduledPosts();
  
  const { data: analytics } = useAnalytics();

  const handleDateSelect = useCallback((start: Date) => {
    setSelectedDate(start);
    setSelectedPost(null);
    setDialogOpen(true);
  }, []);

  const handleEventClick = useCallback((post: ScheduledPost) => {
    setSelectedPost(post);
    setSelectedDate(new Date(post.scheduled_for));
    setDialogOpen(true);
  }, []);

  const handleEventDrop = useCallback((postId: string, newDate: Date) => {
    updateScheduledPost({
      id: postId,
      scheduled_for: newDate.toISOString(),
    });
  }, [updateScheduledPost]);

  const handleSchedule = useCallback((post: Omit<ScheduledPost, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    createScheduledPost(post);
    setDialogOpen(false);
  }, [createScheduledPost]);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-[600px] rounded-lg" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Content Calendar</h1>
            <p className="text-muted-foreground">Schedule and manage your posts</p>
          </div>
          <div className="flex items-center gap-2">
            <ExportButton type="scheduled" />
            <Button onClick={() => { setSelectedDate(new Date()); setDialogOpen(true); }}>
              <Plus className="w-4 h-4 mr-2" />
              Schedule Post
            </Button>
          </div>
        </div>

        <ContentCalendar
          scheduledPosts={scheduledPosts}
          onEventClick={handleEventClick}
          onDateSelect={handleDateSelect}
          onEventDrop={handleEventDrop}
        />

        <SchedulePostDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          selectedDate={selectedDate}
          analytics={analytics || { bestDays: [], bestHours: [], topPlatforms: [], engagementTrend: [] }}
          onSchedule={handleSchedule}
          isLoading={isCreating}
        />
      </div>
    </AppLayout>
  );
}
