import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { AIRecommendation, Platform, AnalyticsData } from '@/types/database';
import { toast } from 'sonner';

interface GenerateRecommendationParams {
  content: string;
  platform: Platform;
  analytics: AnalyticsData;
}

export function useAIRecommendations() {
  const generateRecommendation = useMutation({
    mutationFn: async ({ content, platform, analytics }: GenerateRecommendationParams): Promise<AIRecommendation> => {
      const { data, error } = await supabase.functions.invoke('generate-recommendation', {
        body: { content, platform, analytics },
      });

      if (error) throw error;
      return data as AIRecommendation;
    },
    onError: (error) => {
      console.error('AI recommendation error:', error);
      toast.error('Failed to generate AI recommendation');
    },
  });

  const generateHeadline = useMutation({
    mutationFn: async ({ content, platform }: { content: string; platform: Platform }): Promise<string> => {
      const { data, error } = await supabase.functions.invoke('generate-headline', {
        body: { content, platform },
      });

      if (error) throw error;
      return data.headline as string;
    },
    onError: (error) => {
      console.error('Headline generation error:', error);
      toast.error('Failed to generate headline');
    },
  });

  return {
    generateRecommendation: generateRecommendation.mutateAsync,
    generateHeadline: generateHeadline.mutateAsync,
    isGeneratingRecommendation: generateRecommendation.isPending,
    isGeneratingHeadline: generateHeadline.isPending,
  };
}
