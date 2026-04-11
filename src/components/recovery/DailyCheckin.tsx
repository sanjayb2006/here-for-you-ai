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
  const [response, setResponse] = useState<string | null>(null);
  const { user } = useAuth();

  const handleCheckin = async (feeling: string) => {
    if (!user || loading) return;
    setLoading(true);

    try {
      // Get AI response
      const { data: aiData, error: aiError } = await supabase.functions.invoke('recovery-chat', {
        body: {
          messages: [{ role: "user", content: `Daily check-in: I'm feeling "${feeling}" about my ${addictionType.replace('_', ' ')} recovery today. Give me a brief, supportive response.` }],
          addictionType,
        },
      });

      const aiResponse = aiError ? "You're doing great by checking in. Keep going 💜" : aiData.reply;

      await supabase.from('recovery_checkins').insert({
        user_id: user.id,
        program_id: programId,
        feeling,
        ai_response: aiResponse,
      } as any);

      // Update streak
      await supabase.from('recovery_programs').update({
        last_checkin_date: new Date().toISOString().split('T')[0],
      } as any).eq('id', programId);

      setResponse(aiResponse);
      onCheckinComplete();
    } catch {
      toast.error("Couldn't save your check-in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (alreadyCheckedIn || response) {
    return (
      <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 space-y-3">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Heart className={`h-5 w-5 ${accentText}`} />
          Today's Check-in
        </h3>
        {response ? (
          <p className="text-sm text-muted-foreground leading-relaxed">{response}</p>
        ) : (
          <p className="text-sm text-muted-foreground">You've already checked in today ✅</p>
        )}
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
