import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface Recommendation {
  emoji: string;
  title: string;
  description: string;
}

const recommendations: Record<string, Recommendation> = {
  breathing: {
    emoji: "🌬️",
    title: "Try 4-7-8 Breathing",
    description: "Inhale for 4 seconds, hold for 7, exhale for 8. Repeat 3 times. This activates your body's calm response.",
  },
  journaling: {
    emoji: "📝",
    title: "Quick Journaling Prompt",
    description: "Write down 3 things that went well today, no matter how small. This shifts focus toward positivity.",
  },
  grounding: {
    emoji: "🌿",
    title: "5-4-3-2-1 Grounding",
    description: "Notice 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste. Brings you to the present moment.",
  },
  rest: {
    emoji: "😴",
    title: "Prioritize Rest Today",
    description: "Your body needs recharging. Try going to bed 30 minutes earlier tonight or take a short 10-minute nap.",
  },
};

const CopingRecommendation = () => {
  const { user } = useAuth();
  const [rec, setRec] = useState<Recommendation | null>(null);

  useEffect(() => {
    if (user) analyze();
  }, [user]);

  const analyze = async () => {
    const { data: moods } = await supabase
      .from("moods")
      .select("mood_value, mood_label")
      .order("created_at", { ascending: false })
      .limit(5);

    if (!moods || moods.length < 5) return;

    const avgMood = moods.reduce((s, m) => s + m.mood_value, 0) / moods.length;
    const stressCount = moods.filter((m) => m.mood_value <= 2).length;
    const lowCount = moods.filter((m) => m.mood_value <= 3).length;

    if (stressCount >= 3) {
      setRec(recommendations.breathing);
    } else if (lowCount >= 3) {
      setRec(recommendations.journaling);
    } else if (avgMood <= 2.5) {
      setRec(recommendations.rest);
    } else if (avgMood <= 3.5) {
      setRec(recommendations.grounding);
    }
  };

  if (!rec) return null;

  return (
    <Card className="border border-accent/20 shadow-lg">
      <CardContent className="py-4">
        <p className="text-xs text-muted-foreground mb-2">Based on your recent moods, try this today:</p>
        <div className="flex items-start gap-3">
          <span className="text-2xl">{rec.emoji}</span>
          <div>
            <p className="text-sm font-medium">{rec.title}</p>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{rec.description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default CopingRecommendation;
