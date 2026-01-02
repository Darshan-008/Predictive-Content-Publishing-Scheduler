import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock } from 'lucide-react';
import type { AnalyticsData } from '@/types/database';

interface BestTimesCardProps {
  bestDays: AnalyticsData['bestDays'];
  bestHours: AnalyticsData['bestHours'];
}

export function BestTimesCard({ bestDays, bestHours }: BestTimesCardProps) {
  const formatHour = (hour: number) => {
    const period = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:00 ${period}`;
  };

  const hasDays = bestDays && bestDays.length > 0;
  const hasHours = bestHours && bestHours.length > 0;

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          Best Publishing Times
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-3">Top Days</h4>
          {hasDays ? (
            <div className="space-y-2">
              {bestDays.slice(0, 3).map((day, index) => (
                <div 
                  key={day.day} 
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="font-medium text-foreground">{day.day}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {day.avgEngagement.toLocaleString()} avg
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-sm text-muted-foreground">
              No data available
            </div>
          )}
        </div>

        <div>
          <h4 className="text-sm font-medium text-muted-foreground mb-3">Top Hours</h4>
          {hasHours ? (
            <div className="space-y-2">
              {bestHours.slice(0, 3).map((hourData, index) => (
                <div 
                  key={hourData.hour} 
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-accent/20 text-accent text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="font-medium text-foreground">{formatHour(hourData.hour)}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {hourData.avgEngagement.toLocaleString()} avg
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-sm text-muted-foreground">
              No data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
