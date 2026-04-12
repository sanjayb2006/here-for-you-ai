import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Link } from "react-router-dom";
import { differenceInDays } from "date-fns";
import { Sparkles } from "lucide-react";

const PersonalInsightCard = () => {
  const { user } = useAuth();
  const [insight, setInsight] = useState<{ text: string; link?: string; linkText?: string } | null>(null);

  useEffect(() => {
    if (user) generateInsight();
  }, [user]);

  const generateInsight = async () => {
    try {
      // Fetch recent moods
      const { data: moods } = await supabase
        .from("moods")
        .select("mood_value, mood_label, created_at")
        .order("created_at", { ascending: false })
        .limit(10);

      // Fetch active recovery programs
      const { data: programs } = await supabase
        .from("recovery_programs")
        .select("streak_count, addiction_type, updated_at")
        .eq("is_active", true);

      const moodList = moods || [];
      const programList = (programs as any[]) || [];

      // Check if no mood entries in 2+ days
      if (moodList.length > 0) {
        const lastMood = new Date(moodList[0].created_at);
        const daysSince = differenceInDays(new Date(), lastMood);
        if (daysSince >= 2) {
          setInsight({
            text: `You haven't logged your mood in ${daysSince} days — how are you feeling today? 💜`,
            link: "/mood",
            linkText: "Log mood",
          });
          return;
        }
      } else if (moodList.length === 0) {
        setInsight({
          text: "Start tracking your mood to get personalized insights about your wellbeing 🌱",
          link: "/mood",
          linkText: "Try it now",
        });
        return;
      }

      // Check for consecutive low moods
      const recentLow = moodList.slice(0, 3).filter(m => m.mood_value <= 2);
      if (recentLow.length >= 2) {
        const dominantLabel = recentLow[0].mood_label.toLowerCase();
        setInsight({
          text: `You've been feeling ${dominantLabel} recently — your Recovery Companion is here if you need it 💜`,
          link: "/chat",
          linkText: "Talk to WAH",
        });
        return;
      }

      // Recovery streak celebration
      const bestProgram = programList.sort((a, b) => b.streak_count - a.streak_count)[0];
      if (bestProgram && bestProgram.streak_count >= 3) {
        setInsight({
          text: `Day ${bestProgram.streak_count} of your recovery streak 🔥 Keep going — you're building something real.`,
          link: `/recovery/${bestProgram.addiction_type}`,
          linkText: "View progress",
        });
        return;
      }

      // Default positive insight
      if (moodList.length >= 3) {
        const avg = moodList.slice(0, 5).reduce((s, m) => s + m.mood_value, 0) / Math.min(moodList.length, 5);
        if (avg >= 3.5) {
          setInsight({ text: "You've been in a good headspace lately — keep it up! ✨" });
        } else {
          setInsight({
            text: "Remember: tough days don't last, but tough people do. WAH is here for you 💜",
            link: "/chat",
            linkText: "Talk it out",
          });
        }
      }
    } catch {
      // Silently fail
    }
  };

  if (!insight) return null;

  return (
    <Card className="border border-primary/20 shadow-lg bg-card/70 backdrop-blur-sm">
      <CardContent className="py-4">
        <div className="flex items-start gap-3">
          <Sparkles className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
          <div className="space-y-2">
            <p className="text-sm text-foreground/90 leading-relaxed">{insight.text}</p>
            {insight.link && (
              <Link to={insight.link} className="text-xs text-primary hover:underline font-medium">
                {insight.linkText} →
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default PersonalInsightCard;
