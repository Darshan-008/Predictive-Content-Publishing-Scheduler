import { useCallback, useMemo } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventInput, EventClickArg, DateSelectArg, EventDropArg } from '@fullcalendar/core';
import type { ScheduledPost, Platform } from '@/types/database';
import { Card } from '@/components/ui/card';

interface ContentCalendarProps {
  scheduledPosts: ScheduledPost[];
  onEventClick: (post: ScheduledPost) => void;
  onDateSelect: (start: Date, end: Date) => void;
  onEventDrop: (postId: string, newDate: Date) => void;
}

const platformColors: Record<Platform, string> = {
  linkedin: '#0077b5',
  twitter: '#1da1f2',
  instagram: '#e1306c',
};

export function ContentCalendar({ 
  scheduledPosts, 
  onEventClick, 
  onDateSelect,
  onEventDrop 
}: ContentCalendarProps) {
  const events: EventInput[] = useMemo(() => 
    scheduledPosts.map(post => ({
      id: post.id,
      title: post.title,
      start: post.scheduled_for,
      backgroundColor: platformColors[post.platform],
      borderColor: platformColors[post.platform],
      extendedProps: { post },
      classNames: [`fc-event-${post.platform}`],
    })),
    [scheduledPosts]
  );

  const handleEventClick = useCallback((info: EventClickArg) => {
    const post = info.event.extendedProps.post as ScheduledPost;
    onEventClick(post);
  }, [onEventClick]);

  const handleDateSelect = useCallback((info: DateSelectArg) => {
    onDateSelect(info.start, info.end);
  }, [onDateSelect]);

  const handleEventDrop = useCallback((info: EventDropArg) => {
    const postId = info.event.id;
    const newDate = info.event.start;
    if (newDate) {
      onEventDrop(postId, newDate);
    }
  }, [onEventDrop]);

  return (
    <Card className="glass-card p-4">
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        }}
        events={events}
        eventClick={handleEventClick}
        select={handleDateSelect}
        eventDrop={handleEventDrop}
        selectable={true}
        editable={true}
        droppable={true}
        dayMaxEvents={3}
        height="auto"
        aspectRatio={1.8}
      />
    </Card>
  );
}
