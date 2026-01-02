import { useMutation } from '@tanstack/react-query';
import * as api from '@/integrations/mongodb/client';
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
      return await api.generateRecommendation({ content, platform, analytics });
    },
    onError: (error: any) => {
      console.error('AI recommendation error:', error);
      toast.error('Failed to generate AI recommendation: ' + (error.message || 'Unknown error'));
    },
  });

  const generateHeadline = useMutation({
    mutationFn: async ({ content, platform }: { content: string; platform: Platform }): Promise<string> => {
      return await api.generateHeadline(content, platform);
    },
    onError: (error: any) => {
      console.error('Headline generation error:', error);
      toast.error('Failed to generate headline: ' + (error.message || 'Unknown error'));
    },
  });

  return {
    generateRecommendation: generateRecommendation.mutateAsync,
    generateHeadline: generateHeadline.mutateAsync,
    isGeneratingRecommendation: generateRecommendation.isPending,
    isGeneratingHeadline: generateHeadline.isPending,
  };
}
