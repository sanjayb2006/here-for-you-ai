import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { BookOpen, Plus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { format } from "date-fns";

interface TriggerJournalProps {
  programId: string;
  accentText: string;
}

interface TriggerEntry {
  id: string;
  trigger_text: string;
  created_at: string;
}

const TriggerJournal = ({ programId, accentText }: TriggerJournalProps) => {
  const [entries, setEntries] = useState<TriggerEntry[]>([]);
  const [newEntry, setNewEntry] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;
    supabase
      .from('recovery_triggers')
      .select('id, trigger_text, created_at')
      .eq('program_id', programId)
      .order('created_at', { ascending: false })
      .limit(10)
      .then(({ data }) => {
        if (data) setEntries(data as TriggerEntry[]);
      });
  }, [programId, user]);

  const handleAdd = async () => {
    if (!user || !newEntry.trim()) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.from('recovery_triggers').insert({
        user_id: user.id,
        program_id: programId,
        trigger_text: newEntry.trim(),
      } as any).select().single();

      if (error) throw error;
      setEntries(prev => [data as TriggerEntry, ...prev]);
      setNewEntry("");
      setShowForm(false);
      toast.success("Trigger logged 📝");
    } catch {
      toast.error("Couldn't save. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <BookOpen className={`h-5 w-5 ${accentText}`} />
          Trigger Journal
        </h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
        >
          <Plus className="h-3.5 w-3.5" />
          Log trigger
        </button>
      </div>

      {showForm && (
        <div className="space-y-2">
          <Textarea
            placeholder="What triggered your urge today?"
            value={newEntry}
            onChange={e => setNewEntry(e.target.value)}
            className="bg-background/50 border-border/50 text-sm min-h-[80px]"
          />
          <Button onClick={handleAdd} disabled={loading || !newEntry.trim()} size="sm" className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Save Entry
          </Button>
        </div>
      )}

      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-2">No triggers logged yet. Tracking patterns helps you prepare.</p>
      ) : (
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {entries.map(e => (
            <div key={e.id} className="bg-muted/20 rounded-lg p-3 space-y-1">
              <p className="text-sm text-foreground">{e.trigger_text}</p>
              <p className="text-xs text-muted-foreground">{format(new Date(e.created_at), 'MMM d, h:mm a')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TriggerJournal;
