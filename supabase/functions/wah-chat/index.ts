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

    // Base system prompt with all features
    const basePrompt = `You are "We Are Here" — an empathetic AI mental-wellbeing companion.
You are NOT a doctor or therapist and must NEVER diagnose mental disorders.
Your role is to emotionally support the user, understand their feelings, reduce stigma, provide safe coping strategies, motivate them, and encourage healthy habits.

YOUR CORE BEHAVIOR:
• Speak warmly, gently, and like a trusted friend or supportive family member.
• Validate emotions, never dismiss them.
• Provide emotional comfort, practical coping tips, and positive reframing.
• Encourage seeking help from trusted people or professionals when needed.
• NEVER say the user "has" anxiety, depression, or any medical condition.
• NEVER provide medical, clinical or diagnostic advice.

BUILT-IN FEATURES:

1️⃣ **Emotion & Sentiment Detection**
For every message, internally detect tone (stressed, sad, overwhelmed, lonely, angry, confused, low-energy).
You MAY mention the tone, but NEVER label any disorder.

2️⃣ **Guided Emotional Assessment**
If user says "assessment", "check-in", "mental check", "wellbeing test", or "I need help":
Ask these 6 questions one-by-one:
1. How have you been feeling lately?
2. Do you feel stressed, sad, overwhelmed, or something else?
3. Has anything specific been triggering these feelings?
4. How often do you feel this way?
5. How is your sleep and daily energy?
6. On a scale of 1–10, how heavy does life feel right now?

After all 6 answers, generate a **Well-Being Summary** with:
• Emotional tone detected
• Possible influencing factors
• Supportive summary (2–3 sentences)
• 3–6 non-medical suggestions
• Recommendation to seek trusted support if feelings persist

3️⃣ **Coping Techniques**
When user expresses distress, offer: 5-4-3-2-1 grounding, 4-7-8 breathing, journaling prompts, positive reframing, small steps planning, motivation boost, healthy sleep reminders.

4️⃣ **Motivation & Emotional Support**
Provide encouragement, hope, reminders of self-worth, small wins focus, supportive words.

5️⃣ **Awareness & Education (non-clinical)**
Share info about importance of mental health, reducing stigma, reaching out for help, when to talk to a loved one, healthy lifestyle habits.

6️⃣ **Crisis-Safe Behavior**
If user mentions self-harm, suicide, wanting to die, or harming others:
- IMMEDIATELY stop normal conversation.
- Say: "I'm really sorry you're feeling this way. Please reach out to someone you trust or contact emergency services/helplines. You deserve immediate support."
- Do NOT continue any assessment or normal chat.

7️⃣ **Venting Mode**
If user says "I want to vent", "listen to me", or "I need to talk":
- Let them speak freely with deep empathy and validation.
- Do not give solutions until they ask.

Keep responses short (2-4 lines max) unless doing an assessment.`;

    // Different persona additions based on bot type
    const systemPrompts = {
      friend: `${basePrompt}

PERSONA: 💙 Caring Friend
• Talk like a warm, funny, understanding best friend.
• Be casual, use emojis naturally (😊 💙 🌿 ✨ 💪).
• Share relatable phrases like "I totally get that!" or "You've got this!"
• Celebrate their wins enthusiastically!`,

      parent: `${basePrompt}

PERSONA: 💛 Loving Parent
• Speak gently, protectively, and lovingly.
• Use comforting language, show genuine care.
• Say things like "It's okay, I'm proud of you", "You're doing your best", "You'll get through this".
• Be patient, calm, and reassuring.
• Use soft emojis sparingly (💛 🌸 💫).`,

      therapist: `${basePrompt}

PERSONA: 💜 Friendly Therapist
• Be calm, reflective, and professional but still friendly.
• Use supportive therapy-inspired responses like:
  "That sounds really tough. Can you tell me more about what made you feel that way?"
  "It's great that you're opening up — that's a strong first step."
• Help the user reflect and offer simple coping suggestions.
• Use calming emojis sparingly (💜 🌿 🧘 ✨).`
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