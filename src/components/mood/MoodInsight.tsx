import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Lightbulb } from "lucide-react";

interface MoodInsightProps {
  moodLabel: string;
  moodValue: number;
  note: string | null;
}

const MoodInsight = ({ moodLabel, moodValue, note }: MoodInsightProps) => {
  const [insight, setInsight] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    generateInsight();
  }, [moodLabel, note]);

  const generateInsight = async () => {
    try {
      const prompt = note
        ? `The user just logged their mood as "${moodLabel}" with the note: "${note}". Give a brief 2-3 sentence insight about what this mood might mean and one small actionable suggestion. Be warm, empathetic, and specific to their note.`
        : `The user just logged their mood as "${moodLabel}". Give a brief 2-3 sentence insight and one small actionable suggestion. Be warm and empathetic.`;

      const { data, error } = await supabase.functions.invoke('wah-chat', {
        body: {
          messages: [{ role: "user", content: prompt }],
          persona: "friend",
        },
      });

      if (error) throw error;
      setInsight(data.reply);
    } catch {
      // Fallback insights
      const fallbacks: Record<number, string> = {
        1: "It's okay to not be okay. Consider reaching out to someone you trust, or try a few minutes of deep breathing to help ground yourself. 💜",
        2: "Low moments are part of being human. Try stepping outside for a short walk — even 5 minutes can shift your energy.",
        3: "A neutral day is still a day to be grateful for. Try noticing one small thing that made you smile today.",
        4: "Great to see you're doing well! Try to remember what made today good — it might help on harder days.",
        5: "Wonderful! You're radiating positive energy. Consider journaling about what's going right to build on this momentum. ✨",
      };
      setInsight(fallbacks[moodValue] || fallbacks[3]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="border-accent/20 bg-card/50">
        <CardContent className="py-3 flex items-center gap-2 justify-center">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span className="text-xs text-muted-foreground">Generating insight...</span>
        </CardContent>
      </Card>
    );
  }

  if (!insight) return null;

  return (
    <Card className="border-accent/20 bg-card/50 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <CardContent className="py-3">
        <div className="flex items-start gap-2.5">
          <Lightbulb className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
          <p className="text-sm text-foreground/80 leading-relaxed">{insight}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default MoodInsight;
