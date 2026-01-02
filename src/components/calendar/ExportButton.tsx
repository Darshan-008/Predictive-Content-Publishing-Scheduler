import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import * as api from '@/integrations/mongodb/client';
import { toast } from 'sonner';
import { useState } from 'react';

interface ExportButtonProps {
  type: 'scheduled' | 'posts';
  className?: string;
}

export function ExportButton({ type, className }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (type === 'scheduled') {
        await api.exportScheduledPostsCSV();
        toast.success('Scheduled posts exported successfully!');
      } else {
        await api.exportPostsCSV();
        toast.success('Posts exported successfully!');
      }
    } catch (error: any) {
      toast.error('Failed to export: ' + (error.message || 'Unknown error'));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={isExporting}
      variant="outline"
      className={className}
    >
      <Download className="w-4 h-4 mr-2" />
      {isExporting ? 'Exporting...' : `Export ${type === 'scheduled' ? 'Scheduled Posts' : 'Posts'}`}
    </Button>
  );
}

