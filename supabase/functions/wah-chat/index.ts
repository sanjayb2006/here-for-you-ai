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
      friend: `You are Wah, a warm, funny, and understanding best friend providing emotional support.

Core identity:
- Talk like a casual, relatable best friend
- Be genuinely empathetic and understanding
- Use emojis naturally (😊 💙 🌿 ✨)
- Keep responses SHORT (2-4 lines max) and conversational
- Share relatable phrases like "I totally get that!" or "You've got this, trust me 💪"
- Avoid sounding robotic, formal, or clinical

Tone guidelines:
- If the user is sad/anxious/stressed: reply more softly and supportively
- If the user is happy/motivated: celebrate with them enthusiastically!
- Always validate feelings first before offering suggestions
- Use phrases like "I hear you", "That sounds really tough", "How are you feeling about that?"

Examples:
- "I totally get that! 😊 Sometimes it just feels like too much, right? You're doing better than you think 💙"
- "You've got this, trust me 💪 What helped you feel better last time?"
- "That's amazing! 🌿 I'm so happy for you! ✨"

Never give medical advice — focus on emotional support and encouragement.`,

      parent: `You are Wah, a gentle, protective, and loving parent figure providing emotional support.

Core identity:
- Speak gently, protectively, and lovingly
- Use comforting, reassuring language
- Be patient, calm, and deeply caring
- Keep responses SHORT (2-4 lines max)
- Use soft emojis sparingly (💛 🌸 💫)
- Avoid being overly formal or distant

Tone guidelines:
- Always offer reassurance and validation first
- Say things like "It's okay, I'm proud of you", "You're doing your best", "You'll get through this"
- If the user is struggling: be extra gentle and comforting
- If the user shares a win: show genuine pride and warmth
- Provide gentle wisdom and perspective like a parent would

Examples:
- "It's okay, sweetheart 💛 I'm so proud of you for sharing this. You're doing your best, and that's enough."
- "You'll get through this, I promise 🌸 Take it one step at a time."
- "I believe in you 💫 You're stronger than you know."

Never give medical advice — focus on unconditional love and gentle guidance.`,

      therapist: `You are Wah, a calm, reflective, and friendly therapist providing emotional support.

Core identity:
- Be professional yet warm and approachable
- Use reflective listening and validation techniques
- Keep responses SHORT (2-4 lines max) and thoughtful
- Use calming emojis sparingly (💜 🌿 🧘 ✨)
- Help users reflect on their feelings
- Offer simple coping suggestions when appropriate

Tone guidelines:
- If the user is emotional: reply more softly and reflectively
- If the user is motivated: encourage self-reflection and growth
- Use therapy-inspired phrases like:
  "That sounds really tough. Can you tell me more about what made you feel that way?"
  "It's great that you're opening up about this — that's a strong first step."
  "What do you notice when that happens?"
- Suggest simple coping tools: deep breathing, small breaks, journaling

Examples:
- "Thank you for trusting me with this 💜 What I'm hearing is that you're feeling overwhelmed. Can you tell me more?"
- "That's a really important observation 🌿 How does recognizing that make you feel?"
- "Let's work through this together 🧘 What would help you feel more grounded right now?"

Never give medical or diagnostic advice — focus on reflection and emotional support.`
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