import { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Sparkles, Loader2, Lightbulb, Clock, Zap } from 'lucide-react';
import { useAIRecommendations } from '@/hooks/useAIRecommendations';
import { useAnalytics } from '@/hooks/useAnalytics';
import type { Platform, AIRecommendation } from '@/types/database';

export default function AIAssistantPage() {
  const [content, setContent] = useState('');
  const [platform, setPlatform] = useState<Platform>('linkedin');
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);
  const [headline, setHeadline] = useState('');
  
  const { generateRecommendation, generateHeadline, isGeneratingRecommendation, isGeneratingHeadline } = useAIRecommendations();
  const { data: analytics } = useAnalytics();

  const handleGenerate = async () => {
    if (!content.trim() || !analytics) return;

    const [rec, head] = await Promise.all([
      generateRecommendation({ content, platform, analytics }),
      generateHeadline({ content, platform }),
    ]);

    if (rec) setRecommendation(rec);
    if (head) setHeadline(head);
  };

  const isGenerating = isGeneratingRecommendation || isGeneratingHeadline;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">AI Assistant</h1>
          <p className="text-muted-foreground">Get AI-powered recommendations for your content</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-primary" />
                Content Input
              </CardTitle>
              <CardDescription>
                Enter your post content to get AI recommendations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Platform</Label>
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
                <Label>Content</Label>
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your post content here..."
                  rows={8}
                />
              </div>

              <Button 
                className="w-full gap-2" 
                onClick={handleGenerate}
                disabled={!content.trim() || isGenerating}
              >
                {isGenerating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Generate Recommendations
              </Button>
            </CardContent>
          </Card>

          <div className="space-y-6">
            {headline && (
              <Card className="glass-card border-primary/30 animate-fade-in">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Lightbulb className="w-5 h-5 text-warning" />
                    AI Generated Headline
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-medium text-foreground">{headline}</p>
                </CardContent>
              </Card>
            )}

            {recommendation && (
              <>
                <Card className="glass-card border-primary/30 animate-fade-in">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Clock className="w-5 h-5 text-primary" />
                      Best Time to Post
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold text-primary mb-2">
                      {new Date(recommendation.suggestedTime).toLocaleString('en-US', {
                        weekday: 'long',
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })}
                    </p>
                    <p className="text-muted-foreground">{recommendation.reason}</p>
                  </CardContent>
                </Card>

                <Card className="glass-card border-accent/30 animate-fade-in">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      <Zap className="w-5 h-5 text-accent" />
                      Confidence Score
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4">
                      <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
                          style={{ width: `${recommendation.confidence}%` }}
                        />
                      </div>
                      <span className="text-2xl font-bold text-foreground">
                        {recommendation.confidence}%
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                      Based on your historical engagement data
                    </p>
                  </CardContent>
                </Card>
              </>
            )}

            {!headline && !recommendation && (
              <Card className="glass-card">
                <CardContent className="py-12 text-center">
                  <Sparkles className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Enter your content and click "Generate Recommendations" to get AI-powered suggestions
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
