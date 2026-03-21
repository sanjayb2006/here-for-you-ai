import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, TrendingUp, Loader2 } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { format, subDays, startOfDay } from "date-fns";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import CopingRecommendation from "@/components/mood/CopingRecommendation";

interface MoodEntry {
  id: string;
  mood_value: number;
  mood_emoji: string;
  mood_label: string;
  note: string | null;
  created_at: string;
}

const moods = [
  { value: 1, emoji: "😢", label: "Very Low", color: "hsl(0, 70%, 60%)" },
  { value: 2, emoji: "😔", label: "Low", color: "hsl(30, 70%, 55%)" },
  { value: 3, emoji: "😐", label: "Okay", color: "hsl(45, 70%, 50%)" },
  { value: 4, emoji: "🙂", label: "Good", color: "hsl(120, 50%, 50%)" },
  { value: 5, emoji: "😊", label: "Great", color: "hsl(150, 60%, 45%)" },
];

const MoodTracker = () => {
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [entries, setEntries] = useState<MoodEntry[]>([]);
  const [isLogging, setIsLogging] = useState(false);
  const [isLoadingEntries, setIsLoadingEntries] = useState(true);

  useEffect(() => {
    if (user) fetchEntries();
  }, [user]);

  const fetchEntries = async () => {
    setIsLoadingEntries(true);
    const { data, error } = await supabase
      .from("moods")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      toast.error("Failed to load mood entries");
      console.error(error);
    } else {
      setEntries(data || []);
    }
    setIsLoadingEntries(false);
  };

  const handleLogMood = async () => {
    if (selectedMood === null) {
      toast.error("Please select a mood first");
      return;
    }

    const mood = moods.find((m) => m.value === selectedMood)!;
    const { error } = await supabase.from("moods").insert({
      mood_value: mood.value,
      mood_emoji: mood.emoji,
      mood_label: mood.label,
      note: note || null,
      user_id: user!.id,
    });

    if (error) {
      toast.error("Failed to save mood");
      console.error(error);
      return;
    }

    await fetchEntries();
    setSelectedMood(null);
    setNote("");
    setIsLogging(false);
    toast.success("Mood logged! 🌟");
  };

  const chartData = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayStart = startOfDay(date);
    const dayEntries = entries.filter((e) => {
      const entryDate = startOfDay(new Date(e.created_at));
      return entryDate.getTime() === dayStart.getTime();
    });

    const avgMood = dayEntries.length > 0
      ? dayEntries.reduce((sum, e) => sum + e.mood_value, 0) / dayEntries.length
      : null;

    return {
      date: format(date, "EEE"),
      fullDate: format(date, "MMM d"),
      mood: avgMood,
    };
  });

  const todaysEntry = entries.find(
    (e) => startOfDay(new Date(e.created_at)).getTime() === startOfDay(new Date()).getTime()
  );

  if (isLoadingEntries) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted/30">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 flex flex-col">
      <header className="p-4 flex items-center gap-4 border-b border-border/50">
        <Link to="/">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h1 className="text-xl font-semibold">Mood Tracker</h1>
        </div>
      </header>

      <main className="flex-1 p-4 space-y-6 max-w-2xl mx-auto w-full">
        <CopingRecommendation />
        <Card className="border-2 border-primary/20 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center justify-between">
              <span>How are you feeling today?</span>
              {todaysEntry && <span className="text-2xl">{todaysEntry.mood_emoji}</span>}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!isLogging && !todaysEntry ? (
              <Button onClick={() => setIsLogging(true)} className="w-full bg-gradient-to-r from-primary to-secondary">
                <Plus className="mr-2 h-4 w-4" />
                Log Today's Mood
              </Button>
            ) : isLogging ? (
              <div className="space-y-4">
                <div className="flex justify-center gap-3">
                  {moods.map((mood) => (
                    <button
                      key={mood.value}
                      onClick={() => setSelectedMood(mood.value)}
                      className={`text-3xl p-2 rounded-full transition-all duration-200 ${
                        selectedMood === mood.value
                          ? "scale-125 bg-primary/20 ring-2 ring-primary"
                          : "hover:scale-110 hover:bg-muted"
                      }`}
                    >
                      {mood.emoji}
                    </button>
                  ))}
                </div>
                {selectedMood && (
                  <p className="text-center text-sm text-muted-foreground">
                    {moods.find((m) => m.value === selectedMood)?.label}
                  </p>
                )}
                <Textarea
                  placeholder="Add a note about how you're feeling... (optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="resize-none"
                  rows={2}
                />
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => { setIsLogging(false); setSelectedMood(null); setNote(""); }}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleLogMood}
                    disabled={selectedMood === null}
                    className="flex-1 bg-gradient-to-r from-primary to-secondary"
                  >
                    Save Mood
                  </Button>
                </div>
              </div>
            ) : (
              <div className="text-center space-y-2">
                <p className="text-muted-foreground">
                  You logged: <span className="font-medium">{todaysEntry?.mood_label}</span>
                </p>
                {todaysEntry?.note && (
                  <p className="text-sm text-muted-foreground italic">"{todaysEntry.note}"</p>
                )}
                <Button variant="outline" size="sm" onClick={() => setIsLogging(true)}>
                  Log Another Entry
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">7-Day Mood Trend</CardTitle>
          </CardHeader>
          <CardContent>
            {entries.length > 0 ? (
              <div className="h-48">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                    <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} stroke="hsl(var(--border))" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--popover))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                        color: "hsl(var(--popover-foreground))",
                      }}
                      formatter={(value: number) => [
                        `${moods.find((m) => m.value === Math.round(value))?.emoji || ""} ${value.toFixed(1)}`,
                        "Mood",
                      ]}
                      labelFormatter={(label, payload) => {
                        const item = payload?.[0]?.payload;
                        return item?.fullDate || label;
                      }}
                    />
                    <Line type="monotone" dataKey="mood" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }} activeDot={{ r: 6, fill: "hsl(var(--primary))" }} connectNulls={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
                <p>Log your first mood to see trends! 📊</p>
              </div>
            )}
          </CardContent>
        </Card>

        {entries.length > 0 && (
          <Card className="shadow-lg">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Recent Entries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {entries.slice(0, 5).map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                  <span className="text-2xl">{entry.mood_emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{entry.mood_label}</span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(entry.created_at), "MMM d, h:mm a")}
                      </span>
                    </div>
                    {entry.note && (
                      <p className="text-sm text-muted-foreground mt-1 truncate">{entry.note}</p>
                    )}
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
