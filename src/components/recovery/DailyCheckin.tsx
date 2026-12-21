import { AskForReflection } from "@/components/AskForReflection";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2, Heart } from "lucide-react";

interface DailyCheckinProps {
  programId: string;
  addictionType: string;
  accentText: string;
  alreadyCheckedIn: boolean;
  onCheckinComplete: () => void;
}

const feelings = [
  { value: "struggling", label: "Struggling", emoji: "😔" },
  { value: "holding_on", label: "Holding on", emoji: "🤝" },
  { value: "feeling_strong", label: "Feeling strong", emoji: "💪" },
] as const;

const DailyCheckin = ({ programId, addictionType, accentText, alreadyCheckedIn, onCheckinComplete }: DailyCheckinProps) => {
  const [loading, setLoading] = useState(false);
  const [savedFeeling, setSavedFeeling] = useState<string | null>(null);
  const { user } = useAuth();

  const handleCheckin = async (feeling: string) => {
    if (!user || loading) return;
    setLoading(true);

    try {
      const { data: recorded, error } = await supabase.rpc("record_recovery_checkin", {
        p_program: programId, p_feeling: feeling,
        p_zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      });
      if (error) throw error;
      if (recorded) setSavedFeeling(feeling);
      else toast.info("This program already has a check-in for today.");
      onCheckinComplete();
    } catch {
      toast.error("Couldn't save your check-in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (alreadyCheckedIn || savedFeeling) {
    return (
      <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 space-y-3">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Heart className={`h-5 w-5 ${accentText}`} />
          Today's Check-in
        </h3>
        <p className="text-sm text-muted-foreground">Today's check-in is saved.</p>
        {savedFeeling && <AskForReflection scope="recovery" mode={addictionType}
          label="Share this check-in with recovery AI"
          prompt={`My ${addictionType.replace("_", " ")} recovery check-in is "${savedFeeling}". Offer a brief supportive response.`} />}
      </div>
    );
  }

  return (
    <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 space-y-4">
      <h3 className="font-semibold text-foreground flex items-center gap-2">
        <Heart className={`h-5 w-5 ${accentText}`} />
        How are you feeling about recovery today?
      </h3>
      {loading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {feelings.map(f => (
            <button
              key={f.value}
              onClick={() => handleCheckin(f.value)}
              className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-muted/30 hover:bg-muted/60 transition-colors border border-transparent hover:border-border/50"
            >
              <span className="text-2xl">{f.emoji}</span>
              <span className="text-xs text-muted-foreground">{f.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default DailyCheckin;
