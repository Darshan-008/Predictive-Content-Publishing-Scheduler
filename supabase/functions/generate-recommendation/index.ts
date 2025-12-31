import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { content, platform, analytics } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Generating recommendation for platform:", platform);

    // Build context from analytics
    const bestDay = analytics.bestDays?.[0]?.day || 'Tuesday';
    const bestHour = analytics.bestHours?.[0]?.hour || 10;
    const topPlatform = analytics.topPlatforms?.[0]?.platform || platform;

    const systemPrompt = `You are a social media content strategist. Based on historical engagement data, recommend the best publishing time for content.

Historical performance shows:
- Best performing day: ${bestDay}
- Best performing hour: ${bestHour}:00
- Top platform: ${topPlatform}

Respond with a JSON object containing:
- suggestedTime: ISO timestamp for the next optimal posting time (within the next 7 days)
- reason: A brief explanation (2-3 sentences) for why this time is recommended
- confidence: A number 0-100 representing confidence in the recommendation

Only respond with valid JSON, no additional text.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Analyze this content for ${platform}: "${content.substring(0, 500)}"` }
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Usage limit reached. Please check your account." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content;

    // Parse AI response
    let recommendation;
    try {
      // Clean the response - remove markdown code blocks if present
      const cleanedResponse = aiResponse.replace(/```json\n?|\n?```/g, '').trim();
      recommendation = JSON.parse(cleanedResponse);
    } catch {
      console.log("Failed to parse AI response, using fallback");
      // Fallback recommendation based on analytics
      const now = new Date();
      const daysUntilBest = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].indexOf(bestDay);
      const currentDay = now.getDay();
      const daysToAdd = (daysUntilBest - currentDay + 7) % 7 || 7;
      const suggestedDate = new Date(now.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
      suggestedDate.setHours(bestHour, 0, 0, 0);

      recommendation = {
        suggestedTime: suggestedDate.toISOString(),
        reason: `Based on your historical data, ${bestDay} at ${bestHour}:00 shows the highest engagement rates for ${platform} content.`,
        confidence: 75,
      };
    }

    console.log("Generated recommendation:", recommendation);

    return new Response(JSON.stringify(recommendation), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in generate-recommendation:", error);
    const message = error instanceof Error ? error.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
