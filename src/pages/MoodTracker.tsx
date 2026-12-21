import { SupportLink } from "@/components/Support";
import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, TrendingUp, Loader2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format, subDays, startOfDay } from "date-fns";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import CopingRecommendation from "@/components/mood/CopingRecommendation";
import MoodInsight from "@/components/mood/MoodInsight";
import WeeklyPatternCard from "@/components/mood/WeeklyPatternCard";
import AnimatedBackground from "@/components/AnimatedBackground";

interface MoodEntry {
  id: string;
  mood_value: number;
  mood_emoji: string;
  mood_label: string;
  note: string | null;
  created_at: string;
}

const moods = [
  { value: 1, emoji: "😢", label: "Very Low", bg: "bg-red-500/10" },
  { value: 2, emoji: "😔", label: "Low", bg: "bg-orange-500/10" },
  { value: 3, emoji: "😐", label: "Okay", bg: "bg-yellow-500/10" },
  { value: 4, emoji: "🙂", label: "Good", bg: "bg-emerald-500/10" },
  { value: 5, emoji: "😊", label: "Great", bg: "bg-blue-500/10" },
];

const moodBgColors: Record<number, string> = {
  1: "bg-red-950/20",
  2: "bg-orange-950/20",
  3: "bg-yellow-950/10",
  4: "bg-emerald-950/20",
  5: "bg-blue-950/20",
};

const MoodTracker = () => {
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [isLogging, setIsLogging] = useState(false);
  const [isLoadingEntries, setIsLoadingEntries] = useState(true);
  const [lastLoggedMood, setLastLoggedMood] = useState<{ label: string; value: number; note: string | null } | null>(null);

  useEffect(() => { if (user) fetchEntries(); }, [user]);

  const fetchEntries = async () => {
    setIsLoadingEntries(true);
    const { data, error } = await supabase.from("moods").select("*").order("created_at", { ascending: false }).limit(100);
    if (error) { toast.error("Failed to load mood entries"); }
    else setEntries(data || []);
    setIsLoadingEntries(false);
  };

  const handleLogMood = async () => {
    if (selectedMood === null) { toast.error("Please select a mood first"); return; }
    if (!user || saving) return;
    setSaving(true);
    const mood = moods.find((m) => m.value === selectedMood)!;
    const { error } = await supabase.from("moods").insert({
      mood_value: mood.value, mood_emoji: mood.emoji, mood_label: mood.label, note: note || null, user_id: user!.id,
    });
    setSaving(false);
    if (error) { toast.error("Failed to save mood"); return; }
    setLastLoggedMood({ label: mood.label, value: mood.value, note: note || null });
    await fetchEntries();
    setSelectedMood(null);
    setNote("");
    setIsLogging(false);
    toast.success("Mood logged! 🌟");
  };

  const chartData = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayStart = startOfDay(date);
    const dayEntries = entries.filter((e) => startOfDay(new Date(e.created_at)).getTime() === dayStart.getTime());
    const avgMood = dayEntries.length > 0 ? dayEntries.reduce((sum, e) => sum + e.mood_value, 0) / dayEntries.length : null;
    return { date: format(date, "EEE"), fullDate: format(date, "MMM d"), mood: avgMood };
  }), [entries]);

  const todaysEntry = entries.find((e) => startOfDay(new Date(e.created_at)).getTime() === startOfDay(new Date()).getTime());

  const bgClass = selectedMood ? moodBgColors[selectedMood] : "";

  if (isLoadingEntries) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative flex flex-col bg-background mood-bg-transition ${bgClass} page-enter`}>
      <AnimatedBackground subtle />
      <header className="relative z-10 p-4 flex items-center gap-4 border-b border-border/50 bg-card/40 backdrop-blur-sm">
        <Link to="/"><Button variant="ghost" size="icon"><ArrowLeft className="h-5 w-5" /></Button></Link>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-semibold">Mood Tracker</h1>
        </div>
        <div className="ml-auto"><SupportLink /></div>
      </header>

      <main className="relative z-10 flex-1 p-4 space-y-6 max-w-2xl mx-auto w-full">
        <CopingRecommendation />

        <Card className="border-border/50 bg-card/70 backdrop-blur-sm shadow-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center justify-between">
              <span>How are you feeling today?</span>
              {todaysEntry && <span className="text-2xl">{todaysEntry.mood_emoji}</span>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!isLogging && !todaysEntry ? (
              <Button onClick={() => setIsLogging(true)} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                <Plus className="mr-2 h-4 w-4" />Log Today's Mood
              </Button>
            ) : isLogging ? (
              <div className="space-y-5">
                <div className="flex justify-center gap-2 md:gap-4 flex-wrap">
                  {moods.map((mood) => (
                    <button
                      key={mood.value}
                      onClick={() => setSelectedMood(mood.value)}
                      className={`text-3xl md:text-4xl p-2 md:p-3 rounded-2xl transition-all duration-300 ${
                        selectedMood === mood.value
                          ? `scale-110 md:scale-125 ${mood.bg} ring-2 ring-primary shadow-lg`
                          : "hover:scale-110 hover:bg-muted/50"
                      }`}
                    >
                      {mood.emoji}
                    </button>
                  ))}
                </div>
                {selectedMood && (
                  <p className="text-center text-sm text-muted-foreground font-medium">
                    {moods.find((m) => m.value === selectedMood)?.label}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">Saving stores this mood in your account without AI. You can ask for a reflection afterwards.</p>
                <div className="input-glow rounded-lg">
                  <Textarea
                    placeholder="Add a note about how you're feeling... (optional)"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="resize-none border-border/50 bg-background/50"
                    rows={2}
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => { setIsLogging(false); setSelectedMood(null); setNote(""); }} className="flex-1">Cancel</Button>
                  <Button onClick={handleLogMood} disabled={saving || selectedMood === null} className="flex-1 bg-gradient-to-r from-primary to-secondary hover:opacity-90">Save Mood</Button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2">
                <p className="text-muted-foreground">You logged: <span className="font-medium">{todaysEntry?.mood_label}</span></p>
                {todaysEntry?.note && <p className="text-sm text-muted-foreground italic">"{todaysEntry.note}"</p>}
                <Button variant="outline" size="sm" onClick={() => setIsLogging(true)}>Log Another Entry</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* AI insight after mood log */}
        {lastLoggedMood && (
          <MoodInsight
            moodLabel={lastLoggedMood.label}
            note={lastLoggedMood.note}
          />
        )}

        {/* Weekly pattern analysis */}
        <WeeklyPatternCard entries={entries} />

        <Card className="shadow-xl bg-card/70 backdrop-blur-sm border-border/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">7-Day Mood Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {entries.length > 0 ? (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                    <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                    <Tooltip
                      contentStyle={{ backgroundColor: "hsl(var(--popover))", border: "1px solid hsl(var(--border))", borderRadius: "12px", color: "hsl(var(--popover-foreground))" }}
                      formatter={(value: number) => [`${moods.find((m) => m.value === Math.round(value))?.emoji || ""} ${value.toFixed(1)}`, "Mood"]}
                      labelFormatter={(label, payload) => payload?.[0]?.payload?.fullDate || label}
                    />
                    <Area type="monotone" dataKey="mood" stroke="hsl(var(--primary))" strokeWidth={3} fill="url(#moodGradient)" dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 5 }} activeDot={{ r: 7, fill: "hsl(var(--primary))" }} connectNulls={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-52 flex items-center justify-center text-muted-foreground">
                <p>Log your first mood to see trends! 📊</p>
              </div>
            )}
          </CardContent>
        </Card>

        {entries.length > 0 && (
          <Card className="shadow-xl bg-card/70 backdrop-blur-sm border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Recent Entries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {entries.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border/30">
                  <span className="text-2xl">{entry.mood_emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{entry.mood_label}</span>
                      <span className="text-xs text-muted-foreground">{format(new Date(entry.created_at), "MMM d, h:mm a")}</span>
                    </div>
                    {entry.note && <p className="text-sm text-muted-foreground mt-1 truncate">{entry.note}</p>}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default MoodTracker;
