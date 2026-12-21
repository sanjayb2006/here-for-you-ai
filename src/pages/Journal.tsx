import { SupportLink } from "@/components/Support";
import { AskForReflection } from "@/components/AskForReflection";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, BookOpen, Plus, Loader2, X, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { format } from "date-fns";
import AnimatedBackground from "@/components/AnimatedBackground";

interface JournalEntry {
  id: string;
  content: string;
  mood_tag: string | null;
  ai_insight: string | null;
  created_at: string;
}

const moodTags = ["😊 Happy", "😔 Sad", "😰 Anxious", "😤 Frustrated", "🤔 Reflective", "🌿 Calm", "😶 Numb"];

const Journal = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [isWriting, setIsWriting] = useState(false);
  const [content, setContent] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [lastEntry, setLastEntry] = useState<string | null>(null);

  useEffect(() => {
    if (user) fetchEntries();
  }, [user]);

  const fetchEntries = async () => {
    const { data, error } = await supabase
      .from("journal_entries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) toast.error("Failed to load journal entries");
    else setEntries(data || []);
    setLoading(false);
  };

  const handleSave = async () => {
    if (!content.trim() || !user || saving) return;
    setSaving(true);

    try {
      const { data, error } = await supabase.from("journal_entries").insert({
        user_id: user.id, content: content.trim(), mood_tag: selectedTag,
      }).select("id").single();
      if (error || !data) throw error;
      setLastEntry(data.id);
      setContent("");
      setSelectedTag(null);
      setIsWriting(false);
      await fetchEntries();
      toast.success("Journal entry saved 📝");
    } catch {
      toast.error("Failed to save entry. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col bg-background page-enter">
      <AnimatedBackground subtle />
      <header className="relative z-10 p-4 flex items-center gap-4 border-b border-border/50 bg-card/40 backdrop-blur-sm">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" /> Journal
        </h1>
        <div className="ml-auto"><SupportLink /></div>
      </header>

      <main className="relative z-10 flex-1 p-4 space-y-4 max-w-2xl mx-auto w-full">
        <p className="text-sm text-muted-foreground">Saving stores your entry in your WAH account without sending it to AI.</p>
        {!isWriting ? (
          <Button
            onClick={() => setIsWriting(true)}
            className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90 py-6"
          >
            <Plus className="mr-2 h-5 w-5" /> New Entry
          </Button>
        ) : (
          <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
            <CardContent className="py-4 space-y-4">
              <Textarea
                disabled={saving}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write freely... this is your private space 💜"
                className="min-h-[150px] bg-background/50 border-border/50 text-base resize-none"
                autoFocus
              />
              <div>
                <p className="text-xs text-muted-foreground mb-2">Add a mood (optional)</p>
                <div className="flex flex-wrap gap-2">
                  {moodTags.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                      className={`px-3 py-1.5 rounded-full text-xs transition-all ${
                        selectedTag === tag
                          ? "bg-primary/20 border-primary text-primary border"
                          : "bg-muted/40 border-border/50 text-muted-foreground border hover:bg-muted/60"
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" disabled={saving} onClick={() => { setIsWriting(false); setContent(""); setSelectedTag(null); }} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={saving || !content.trim()} className="flex-1 bg-gradient-to-r from-primary to-secondary hover:opacity-90">
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  Save Entry
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Entries list */}
        {loading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Your journal is empty. Start writing — it's just for you 💜</p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <Card key={entry.id} className="border-border/50 bg-card/60 backdrop-blur-sm">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(entry.created_at), "MMM d, yyyy · h:mm a")}
                    </span>
                    {entry.mood_tag && (
                      <span className="text-xs bg-muted/40 px-2 py-0.5 rounded-full">{entry.mood_tag}</span>
                    )}
                  </div>
                  <p className="text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed">{entry.content}</p>
                  {entry.id === lastEntry && (
                    <div className="mt-3 space-y-2">
                      <AskForReflection scope="journal" mode="therapist"
                        label="Reflect with AI · first 500 characters"
                        prompt={`Offer a brief, supportive, non-diagnostic reflection on this journal excerpt: ${entry.content.slice(0, 500)}`} />
                      <button aria-label="Dismiss reflection" onClick={() => setLastEntry(null)} className="text-xs inline-flex items-center gap-1 text-muted-foreground">
                        <X className="h-3 w-3" /> Dismiss
                      </button>
                    </div>
                  )}
                  {entry.ai_insight && (
                    <div className="mt-3 pt-3 border-t border-border/30 flex items-start gap-2">
                      <Lightbulb className="h-3.5 w-3.5 text-primary flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-muted-foreground leading-relaxed">{entry.ai_insight}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Journal;
