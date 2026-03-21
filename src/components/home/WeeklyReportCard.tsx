import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { startOfWeek, format } from "date-fns";

interface WeeklyReport {
  dominant_mood: string;
  trend: string;
  insight: string;
  suggestion: string;
  mood_count: number;
}

const trendIcon: Record<string, React.ReactNode> = {
  improving: <TrendingUp className="h-4 w-4 text-primary" />,
  declining: <TrendingDown className="h-4 w-4 text-destructive" />,
  stable: <Minus className="h-4 w-4 text-muted-foreground" />,
};

const WeeklyReportCard = () => {
  const { user } = useAuth();
  const [report, setReport] = useState<WeeklyReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [lowEntries, setLowEntries] = useState(false);

  useEffect(() => {
    if (user) loadReport();
  }, [user]);

  const loadReport = async () => {
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekStartStr = format(weekStart, "yyyy-MM-dd");

    // Check for existing report
    const { data: existing } = await supabase
      .from("weekly_reports")
      .select("*")
      .eq("week_start", weekStartStr)
      .maybeSingle();

    if (existing) {
      setReport(existing as WeeklyReport);
      setLoading(false);
      return;
    }

    // Count this week's moods
    const { data: moods } = await supabase
      .from("moods")
      .select("mood_value, mood_label")
      .gte("created_at", weekStart.toISOString());

    if (!moods || moods.length < 3) {
      setLowEntries(true);
      setLoading(false);
      return;
    }

    // Generate report locally
    const avg = moods.reduce((s, m) => s + m.mood_value, 0) / moods.length;
    const half = Math.floor(moods.length / 2);
    const firstHalfAvg = moods.slice(0, half).reduce((s, m) => s + m.mood_value, 0) / half;
    const secondHalfAvg = moods.slice(half).reduce((s, m) => s + m.mood_value, 0) / (moods.length - half);
    
    const trend = secondHalfAvg - firstHalfAvg > 0.3 ? "improving" : secondHalfAvg - firstHalfAvg < -0.3 ? "declining" : "stable";

    // Find dominant mood
    const counts: Record<string, number> = {};
    moods.forEach((m) => { counts[m.mood_label] = (counts[m.mood_label] || 0) + 1; });
    const dominant = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

    const insights: Record<string, string> = {
      improving: `Your mood has been trending upward this week — that's wonderful! Keep doing what's working for you. Small positive habits compound over time. 🌱`,
      declining: `It looks like things have been a bit tough this week. Remember, difficult days don't define you. Be extra gentle with yourself. 💜`,
      stable: `Your mood has been steady this week. Consistency is a sign of resilience. Keep checking in with yourself — you're doing great. ✨`,
    };

    const suggestions: Record<string, string> = {
      improving: "Keep the momentum — try a 5-minute gratitude journaling session today.",
      declining: "Try a 4-7-8 breathing exercise before bed tonight. Small moments of calm can shift your entire week.",
      stable: "Challenge yourself with something new today — even a short walk in nature can boost your wellbeing.",
    };

    const newReport: WeeklyReport = {
      dominant_mood: dominant,
      trend,
      insight: insights[trend],
      suggestion: suggestions[trend],
      mood_count: moods.length,
    };

    // Store report
    await supabase.from("weekly_reports").insert({
      user_id: user!.id,
      week_start: weekStartStr,
      ...newReport,
    });

    setReport(newReport);
    setLoading(false);
  };

  if (loading) return null;

  if (lowEntries) {
    return (
      <Card className="border border-border/50 shadow-lg">
        <CardContent className="py-4 text-center">
          <p className="text-sm text-muted-foreground">
            📊 Log your mood daily for a full weekly report — you're almost there!
          </p>
        </CardContent>
      </Card>
    );
  }

  if (!report) return null;

  return (
    <Card className="border border-primary/20 shadow-lg">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          ✨ Your Week in Review
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <span className="text-muted-foreground">Dominant mood:</span>
          <span className="font-medium">{report.dominant_mood}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-muted-foreground">Trend:</span>
          {trendIcon[report.trend]}
          <span className="capitalize font-medium">{report.trend}</span>
        </div>
        <p className="text-sm leading-relaxed text-foreground/80">{report.insight}</p>
        <div className="bg-primary/10 rounded-lg p-3">
          <p className="text-xs font-medium text-primary">💡 Suggestion</p>
          <p className="text-sm text-foreground/80 mt-1">{report.suggestion}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default WeeklyReportCard;
