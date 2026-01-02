import axios from 'axios';

interface AIConfig {
  provider: 'openai' | 'claude' | 'mock';
  apiKey?: string;
}

class AIService {
  private config: AIConfig;

  constructor() {
    this.config = {
      provider: (process.env.AI_PROVIDER as 'openai' | 'claude' | 'mock') || 'mock',
      apiKey: process.env.OPENAI_API_KEY || process.env.ANTHROPIC_API_KEY,
    };
  }

  /**
   * Generate an engaging headline using AI
   */
  async generateHeadline(content: string, platform: string): Promise<string> {
    if (this.config.provider === 'mock') {
      return this.generateMockHeadline(content, platform);
    }

    const prompt = this.buildHeadlinePrompt(content, platform);

    try {
      if (this.config.provider === 'openai') {
        return await this.generateWithOpenAI(prompt);
      } else if (this.config.provider === 'claude') {
        return await this.generateWithClaude(prompt);
      }
    } catch (error: any) {
      console.error('AI generation error:', error);
      // Fallback to mock
      return this.generateMockHeadline(content, platform);
    }

    return this.generateMockHeadline(content, platform);
  }

  /**
   * Analyze engagement patterns and recommend optimal posting time
   */
  async recommendOptimalTime(
    analytics: {
      bestDays: { day: string; avgEngagement: number }[];
      bestHours: { hour: number; avgEngagement: number }[];
      topPlatforms: { platform: string; totalEngagement: number }[];
      engagementTrend: { date: string; engagement: number }[];
    },
    content: string,
    platform: string
  ): Promise<{
    suggestedTime: string;
    reason: string;
    confidence: number;
  }> {
    if (this.config.provider === 'mock') {
      return this.generateMockRecommendation(analytics, content, platform);
    }

    const prompt = this.buildRecommendationPrompt(analytics, content, platform);

    try {
      if (this.config.provider === 'openai') {
        const response = await this.generateWithOpenAI(prompt, true);
        return this.parseRecommendationResponse(response, analytics);
      } else if (this.config.provider === 'claude') {
        const response = await this.generateWithClaude(prompt);
        return this.parseRecommendationResponse(response, analytics);
      }
    } catch (error: any) {
      console.error('AI recommendation error:', error);
      return this.generateMockRecommendation(analytics, content, platform);
    }

    return this.generateMockRecommendation(analytics, content, platform);
  }

  /**
   * Generate content recommendations based on analytics
   */
  async generateContentRecommendation(
    analytics: any,
    content: string,
    platform: string
  ): Promise<{
    suggestedTime: string;
    headline: string;
    reason: string;
    confidence: number;
  }> {
    const [headline, recommendation] = await Promise.all([
      this.generateHeadline(content, platform),
      this.recommendOptimalTime(analytics, content, platform),
    ]);

    return {
      suggestedTime: recommendation.suggestedTime,
      headline,
      reason: recommendation.reason,
      confidence: recommendation.confidence,
    };
  }

  // Private helper methods

  private buildHeadlinePrompt(content: string, platform: string): string {
    const platformGuidelines: Record<string, string> = {
      linkedin: 'professional, thought leadership, industry insights',
      twitter: 'concise, engaging, trending topics',
      instagram: 'visual, creative, hashtag-friendly',
    };

    return `Generate an engaging headline for a ${platform} post. 
Platform style: ${platformGuidelines[platform] || 'engaging and relevant'}
Content: ${content.substring(0, 500)}
Requirements:
- Catchy and attention-grabbing
- Platform-appropriate tone
- 50-100 characters for LinkedIn, 100-150 for Twitter, 50-80 for Instagram
- Include relevant keywords
Return only the headline, no explanations.`;
  }

  private buildRecommendationPrompt(
    analytics: any,
    content: string,
    platform: string
  ): string {
    const bestDay = analytics.bestDays?.[0]?.day || 'Monday';
    const bestHour = analytics.bestHours?.[0]?.hour || 10;
    const trend = analytics.engagementTrend?.slice(-7) || [];

    return `Analyze engagement data and recommend the optimal posting time.

Historical Performance:
- Best day: ${bestDay} (avg engagement: ${analytics.bestDays?.[0]?.avgEngagement || 0})
- Best hour: ${bestHour}:00 (avg engagement: ${analytics.bestHours?.[0]?.avgEngagement || 0})
- Recent trend: ${trend.map((t: any) => `${t.date}: ${t.engagement}`).join(', ')}

Content: ${content.substring(0, 300)}
Platform: ${platform}

Provide:
1. Suggested posting time (ISO format)
2. Reason for recommendation
3. Confidence score (0-1)

Format as JSON: {"suggestedTime": "ISO_DATE", "reason": "explanation", "confidence": 0.85}`;
  }

  private async generateWithOpenAI(prompt: string, isJSON = false): Promise<string> {
    if (!this.config.apiKey) {
      throw new Error('OpenAI API key not configured');
    }

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4-turbo-preview',
        messages: [
          {
            role: 'system',
            content: isJSON
              ? 'You are a social media analytics expert. Respond only with valid JSON.'
              : 'You are a professional copywriter specializing in social media content.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.7,
        max_tokens: isJSON ? 300 : 150,
        response_format: isJSON ? { type: 'json_object' } : undefined,
      },
      {
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.choices[0].message.content.trim();
  }

  private async generateWithClaude(prompt: string): Promise<string> {
    if (!this.config.apiKey) {
      throw new Error('Anthropic API key not configured');
    }

    const response = await axios.post(
      'https://api.anthropic.com/v1/messages',
      {
        model: 'claude-3-opus-20240229',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      },
      {
        headers: {
          'x-api-key': this.config.apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.content[0].text.trim();
  }

  private parseRecommendationResponse(
    response: string,
    analytics: any
  ): { suggestedTime: string; reason: string; confidence: number } {
    try {
      const parsed = JSON.parse(response);
      return {
        suggestedTime: parsed.suggestedTime || this.calculateOptimalTime(analytics),
        reason: parsed.reason || 'Based on historical engagement patterns',
        confidence: parsed.confidence || 0.75,
      };
    } catch {
      // If parsing fails, use calculated optimal time
      return {
        suggestedTime: this.calculateOptimalTime(analytics),
        reason: response.substring(0, 200) || 'Based on historical engagement patterns',
        confidence: 0.7,
      };
    }
  }

  private calculateOptimalTime(analytics: any): string {
    const bestDay = analytics.bestDays?.[0]?.day || 'Monday';
    const bestHour = analytics.bestHours?.[0]?.hour || 10;

    const dayMap: Record<string, number> = {
      Monday: 1,
      Tuesday: 2,
      Wednesday: 3,
      Thursday: 4,
      Friday: 5,
      Saturday: 6,
      Sunday: 0,
    };

    const now = new Date();
    const targetDay = dayMap[bestDay];
    const daysUntilTarget = (targetDay - now.getDay() + 7) % 7 || 7;

    const suggestedTime = new Date(now);
    suggestedTime.setDate(now.getDate() + daysUntilTarget);
    suggestedTime.setHours(bestHour, 0, 0, 0);

    // If time has passed today, move to next week
    if (daysUntilTarget === 0 && suggestedTime < now) {
      suggestedTime.setDate(suggestedTime.getDate() + 7);
    }

    return suggestedTime.toISOString();
  }

  private generateMockHeadline(content: string, platform: string): string {
    const headlines: Record<string, string[]> = {
      linkedin: [
        `Professional Insight: ${content.substring(0, 50)}...`,
        `Industry Update: ${content.substring(0, 45)}...`,
        `Thought Leadership: ${content.substring(0, 48)}...`,
      ],
      twitter: [
        `${content.substring(0, 100)} #ContentStrategy`,
        `🚀 ${content.substring(0, 95)} #Growth`,
        `💡 ${content.substring(0, 98)} #Innovation`,
      ],
      instagram: [
        `✨ ${content.substring(0, 75)} ✨`,
        `🌟 ${content.substring(0, 78)} 🌟`,
        `💫 ${content.substring(0, 72)} 💫`,
      ],
    };

    const platformHeadlines = headlines[platform] || headlines.linkedin;
    return platformHeadlines[Math.floor(Math.random() * platformHeadlines.length)];
  }

  private generateMockRecommendation(
    analytics: any,
    content: string,
    platform: string
  ): { suggestedTime: string; reason: string; confidence: number } {
    const optimalTime = this.calculateOptimalTime(analytics);
    const bestDay = analytics.bestDays?.[0]?.day || 'Monday';
    const bestHour = analytics.bestHours?.[0]?.hour || 10;

    const reasons = [
      `Based on your analytics, ${bestDay} at ${bestHour}:00 has shown the highest engagement rates (avg ${analytics.bestDays?.[0]?.avgEngagement || 0} engagements). This content aligns well with your audience's preferences.`,
      `Historical data indicates ${bestDay}s at ${bestHour}:00 perform ${Math.round((analytics.bestDays?.[0]?.avgEngagement || 0) / 10)}% better than average. This timing maximizes visibility.`,
      `Your ${platform} audience is most active on ${bestDay}s around ${bestHour}:00. Posting at this time increases engagement potential by leveraging peak activity periods.`,
    ];

    return {
      suggestedTime: optimalTime,
      reason: reasons[Math.floor(Math.random() * reasons.length)],
      confidence: 0.75 + Math.random() * 0.2, // 0.75-0.95
    };
  }
}

export default new AIService();

