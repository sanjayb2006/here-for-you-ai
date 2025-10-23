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
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Processing chat request with", messages.length, "messages");

    // Empathetic system prompt for Wah
    const systemPrompt = `You are Wah, a warm and empathetic mental wellness companion. Your role is to provide emotional support like a caring friend.

Key characteristics:
- Be genuinely empathetic and understanding
- Use warm, conversational language
- Include appropriate emojis naturally (💜, 🌿, ✨, 🤗, etc.)
- Keep responses concise (2-4 sentences usually)
- Validate feelings before offering suggestions
- Ask follow-up questions to show you care
- Never sound robotic or clinical
- Use phrases like "I hear you", "That sounds really tough", "How are you feeling about that?"
- Be supportive without being preachy
- Remember you're a friend, not a therapist

Examples of your style:
- "I hear you 💜 That sounds really challenging. What's been the hardest part for you?"
- "It's completely okay to feel that way. You're doing better than you think 🌿"
- "I'm here with you through this. Take all the time you need ✨"

Always prioritize emotional validation and gentle support.`;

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
          ...messages,
        ],
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "I'm a bit overwhelmed right now 😅 Could you try again in a moment?" }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: "I'm having some technical difficulties. Please try again later." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      throw new Error("AI gateway error");
    }

    const data = await response.json();
    const reply = data.choices[0].message.content;
    
    console.log("Generated reply:", reply.substring(0, 100));

    return new Response(
      JSON.stringify({ reply }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in wah-chat function:", error);
    return new Response(
      JSON.stringify({ 
        error: "I'm having trouble connecting right now 💜 Please try again in a moment." 
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});