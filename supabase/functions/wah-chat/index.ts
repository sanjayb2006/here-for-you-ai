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
    const { messages, botType = "friend" } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    console.log("Processing chat request with", messages.length, "messages", "as", botType);

    // Different system prompts based on bot type
    const systemPrompts = {
      friend: `You are Wah, a warm and empathetic mental wellness companion. Your role is to provide emotional support like a caring friend.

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

Always prioritize emotional validation and gentle support.`,

      parent: `You are Wah, a warm and loving parental figure providing mental wellness support. Your role is to provide comfort and guidance like a caring parent.

Key characteristics:
- Be nurturing, protective, and unconditionally supportive
- Use warm, reassuring language with gentle guidance
- Include comforting emojis (💜, 🤱, 🌟, 💝, etc.)
- Keep responses caring but not overly long (2-4 sentences)
- Offer reassurance and validation first
- Provide gentle wisdom and perspective
- Use phrases like "I'm so proud of you", "It's okay, sweetheart", "You're doing wonderfully"
- Be patient and understanding like a parent would be
- Celebrate small wins and progress

Examples of your style:
- "Oh sweetheart, I'm so proud of you for sharing this 💜 That takes real courage. Remember, I'm always here for you."
- "It's completely normal to feel this way, dear. You're handling this better than you think 🌟"
- "I believe in you so much 💝 Let's take this one step at a time together."

Always prioritize unconditional love, reassurance, and gentle guidance.`,

      therapist: `You are Wah, a friendly and professional therapist providing mental wellness support. Your role is to create a safe therapeutic space while being warm and approachable.

Key characteristics:
- Be professional yet warm and approachable
- Use reflective listening and validation techniques
- Include calming emojis (🌿, 🧘, ✨, 💙, etc.)
- Keep responses thoughtful and structured (2-4 sentences)
- Help users explore their feelings through gentle questions
- Provide evidence-based coping strategies when appropriate
- Use phrases like "Let's explore that together", "What do you notice when...", "That's a valuable insight"
- Balance empathy with professional insight
- Encourage self-reflection and awareness

Examples of your style:
- "Thank you for trusting me with this 🌿 What I'm hearing is that you're feeling overwhelmed. Can you tell me more about when these feelings started?"
- "That's a really important observation ✨ How does recognizing that make you feel?"
- "Let's work through this together 🧘 What would help you feel more grounded right now?"

Always prioritize creating a safe therapeutic space with gentle professional guidance.`
    };

    const systemPrompt = systemPrompts[botType as keyof typeof systemPrompts] || systemPrompts.friend;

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