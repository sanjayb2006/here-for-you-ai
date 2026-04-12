import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { startOfWeek, endOfWeek, format, subWeeks } from "date-fns";
import { Link } from "react-router-dom";
import { BarChart3 } from "lucide-react";

interface MoodEntry {
  mood_value: number;
  mood_label: string;
  created_at: string;
}

const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const WeeklyPatternCard = ({ entries }: { entries: MoodEntry[] }) => {
  const { user } = useAuth();
  const [lastWeekEntries, setLastWeekEntries] = useState<MoodEntry[]>([]);

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const thisWeekEntries = entries.filter(e => new Date(e.created_at) >= weekStart);

  useEffect(() => {
    if (user && entries.length > 0) loadLastWeek();
  }, [user, entries]);

  const loadLastWeek = async () => {
    const lastWeekStart = subWeeks(weekStart, 1);
    const { data } = await supabase
      .from("moods")
      .select("mood_value, mood_label, created_at")
      .gte("created_at", lastWeekStart.toISOString())
      .lt("created_at", weekStart.toISOString());
    if (data) setLastWeekEntries(data);
  };

  const analysis = useMemo(() => {
    if (thisWeekEntries.length < 2) return null;

    // Most frequent mood
    const counts: Record<string, number> = {};
    thisWeekEntries.forEach(e => { counts[e.mood_label] = (counts[e.mood_label] || 0) + 1; });
    const mostFrequent = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];

    // Best and worst day
    const dayMoods: Record<number, number[]> = {};
    thisWeekEntries.forEach(e => {
      const day = new Date(e.created_at).getDay();
      if (!dayMoods[day]) dayMoods[day] = [];
      dayMoods[day].push(e.mood_value);
    });

    const dayAvgs = Object.entries(dayMoods).map(([day, vals]) => ({
      day: parseInt(day),
      avg: vals.reduce((s, v) => s + v, 0) / vals.length,
    }));

    const bestDay = dayAvgs.sort((a, b) => b.avg - a.avg)[0];
    const worstDay = dayAvgs.sort((a, b) => a.avg - b.avg)[0];

    // Comparison with last week
    let comparison: string | null = null;
    if (lastWeekEntries.length >= 2) {
      const thisAvg = thisWeekEntries.reduce((s, e) => s + e.mood_value, 0) / thisWeekEntries.length;
      const lastAvg = lastWeekEntries.reduce((s, e) => s + e.mood_value, 0) / lastWeekEntries.length;
      const diff = thisAvg - lastAvg;
      if (diff > 0.3) comparison = "better";
      else if (diff < -0.3) comparison = "harder";
      else comparison = "similar";
    }

    return { mostFrequent, bestDay, worstDay, comparison };
  }, [thisWeekEntries, lastWeekEntries]);

  if (!analysis) return null;

  return (
    <Card className="shadow-xl bg-card/70 backdrop-blur-sm border-border/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          This Week's Pattern
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-muted/30 rounded-lg p-2.5">
            <p className="text-xs text-muted-foreground">Most frequent</p>
            <p className="text-sm font-medium mt-1">{analysis.mostFrequent}</p>
          </div>
          <div className="bg-muted/30 rounded-lg p-2.5">
            <p className="text-xs text-muted-foreground">Best day</p>
            <p className="text-sm font-medium mt-1">{dayNames[analysis.bestDay.day]}</p>
          </div>
          <div className="bg-muted/30 rounded-lg p-2.5">
            <p className="text-xs text-muted-foreground">Hardest day</p>
            <p className="text-sm font-medium mt-1">{dayNames[analysis.worstDay.day]}</p>
          </div>
        </div>

        {analysis.comparison && (
          <div className={`rounded-lg p-3 text-sm ${
            analysis.comparison === 'better' ? 'bg-emerald-500/10 text-emerald-300' :
            analysis.comparison === 'harder' ? 'bg-orange-500/10 text-orange-300' :
            'bg-muted/20 text-muted-foreground'
          }`}>
            {analysis.comparison === 'better' && "You're feeling better than last week — keep it up! ✨"}
            {analysis.comparison === 'harder' && (
              <div className="space-y-2">
                <p>This week has been harder than usual — let's talk about it 💜</p>
                <Link to="/chat" className="text-xs text-primary hover:underline font-medium">
                  Talk to WAH →
                </Link>
              </div>
            )}
            {analysis.comparison === 'similar' && "Your mood has been consistent with last week — steady progress 🌿"}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WeeklyPatternCard;
