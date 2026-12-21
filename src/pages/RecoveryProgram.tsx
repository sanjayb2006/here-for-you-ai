import { format } from "date-fns";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, AlertTriangle, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import AnimatedBackground from "@/components/AnimatedBackground";
import { addictionConfig, type AddictionType, getDailyQuote, communityStories, recoveryResources } from "@/lib/recovery-data";
import StreakCounter from "@/components/recovery/StreakCounter";
import DailyCheckin from "@/components/recovery/DailyCheckin";
import TriggerJournal from "@/components/recovery/TriggerJournal";
import WeeklyProgram from "@/components/recovery/WeeklyProgram";
import RecoveryChat from "@/components/recovery/RecoveryChat";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProgramData {
  id: string;
  streak_count: number;
  longest_streak: number;
  current_week: number;
  last_checkin_date: string | null;
  start_date: string;
}

const customConfig = {
  label: 'My Recovery',
  emoji: '🤝',
  description: 'Your personalized recovery journey',
  color: 'from-purple-900/40 to-indigo-800/20',
  bgGradient: 'from-purple-500/20 to-indigo-900/10',
  borderColor: 'border-purple-500/30',
  accentText: 'text-purple-400',
};

const RecoveryProgram = () => {
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [savedPlan, setSavedPlan] = useState<string | null>(null);
  const [program, setProgram] = useState<ProgramData | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [showEmergencyChat, setShowEmergencyChat] = useState(false);

  const addictionType = type as AddictionType;
  const config = addictionType === 'custom' ? customConfig : addictionConfig[addictionType as Exclude<AddictionType, 'custom'>];

  useEffect(() => {
    if (!user || !config) return;
    setSavedPlan(null);
    loadProgram();
    if (type !== "custom") return;
    let active = true;
    supabase.from("custom_recovery_plans").select("ai_plan")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(1).maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) toast.error("Could not load your saved plan.");
        else setSavedPlan(data?.ai_plan ?? null);
      });
    return () => { active = false; };
  }, [user, type]);

  const loadProgram = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('recovery_programs')
      .select('*')
      .eq('user_id', user.id)
      .eq('addiction_type', addictionType)
      .eq('is_active', true)
      .maybeSingle();
    setProgram(data as ProgramData | null);
    setLoading(false);
  };

  const startProgram = async () => {
    if (!user) return;
    setStarting(true);
    try {
      const { data, error } = await supabase
        .from('recovery_programs')
        .insert({ user_id: user.id, addiction_type: addictionType, start_date: format(new Date(), "yyyy-MM-dd") })
        .select()
        .single();
      if (error) throw error;
      setProgram(data as ProgramData);
      toast.success("Your recovery journey begins now 💜");
    } catch (e: any) {
      if (e?.message?.includes('duplicate')) {
        toast.error("You already have an active program for this.");
        loadProgram();
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    } finally {
      setStarting(false);
    }
  };

  const handleRelapse = async () => {
    if (!program || !user) return;
    const { error } = await supabase
      .from('recovery_programs')
      .update({ streak_count: 0, current_week: 1, start_date: format(new Date(), "yyyy-MM-dd") } as any)
      .eq('id', program.id);

    if (!error) {
      setProgram(prev => prev ? { ...prev, streak_count: 0, current_week: 1, start_date: format(new Date(), "yyyy-MM-dd") } : null);
      toast.info("That's okay. Every day is a new start. Let's keep going 💜");
    }
  };

  if (!config) {
    navigate('/recovery');
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const today = format(new Date(), "yyyy-MM-dd");
  const alreadyCheckedIn = program?.last_checkin_date === today;
  const quote = getDailyQuote(addictionType);
  const stories = communityStories[addictionType] || communityStories.custom;
  const resources = recoveryResources[addictionType] || recoveryResources.custom;

  return (
    <div className="min-h-screen relative flex flex-col items-center px-4 py-6 md:p-6 bg-background page-enter">
      <AnimatedBackground />

      <div className="relative z-10 max-w-2xl w-full space-y-6">
        <button onClick={() => navigate("/recovery")} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Recovery
        </button>

        <div className="text-center space-y-2">
          <span className="text-4xl">{config.emoji}</span>
          <h1 className={`text-2xl md:text-3xl font-bold ${config.accentText}`}>
            {config.label} Recovery
          </h1>
          <p className="text-muted-foreground text-sm">{config.description}</p>
        </div>

        {type === "custom" && savedPlan && (
          <Card className="bg-card/70">
            <CardHeader><CardTitle className="text-base">Your AI-generated plan</CardTitle></CardHeader>
            <CardContent className="whitespace-pre-wrap break-words text-sm">{savedPlan}</CardContent>
          </Card>
        )}

        {/* Daily motivational quote */}
        <div className={`text-center px-6 py-4 rounded-2xl bg-card/50 border ${config.borderColor} backdrop-blur-sm`}>
          <p className="text-sm text-foreground/80 italic leading-relaxed">"{quote}"</p>
        </div>

        {/* Emergency button */}
        {program && (
          <button
            onClick={() => setShowEmergencyChat(true)}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive hover:bg-destructive/20 transition-colors text-sm font-medium"
          >
            <AlertTriangle className="h-4 w-4" />
            I'm about to relapse — help me right now
          </button>
        )}

        {/* Emergency chat overlay */}
        {showEmergencyChat && (
          <Card className="border-destructive/30 bg-card/90 backdrop-blur-md">
            <CardContent className="py-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-destructive text-sm">Support right now</h3>
                <button onClick={() => setShowEmergencyChat(false)} className="text-xs text-muted-foreground hover:text-foreground">Close</button>
              </div>
              <p className="mb-3 text-sm">Reach out to someone you trust. If you’re in immediate danger or need urgent medical care, contact local emergency services now. WAH can’t dispatch help. Opening this panel sends nothing to AI.</p>
              <RecoveryChat
                addictionType={addictionType}
                accentText={config.accentText}
                borderColor={config.borderColor}
                emergencyMode
              />
            </CardContent>
          </Card>
        )}

        {!program ? (
          <div className="text-center space-y-4 py-8">
            <p className="text-foreground">Ready to start your journey?</p>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              We'll set up a personalized 4-week program with daily tasks, an AI companion, and streak tracking.
            </p>
            <Button
              onClick={startProgram}
              disabled={starting}
              className={`bg-gradient-to-r ${config.bgGradient} border ${config.borderColor} hover:opacity-90`}
            >
              {starting && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Start Recovery
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
            <div className="space-y-4">
              <StreakCounter
                streak={program.streak_count}
                longestStreak={program.longest_streak}
                accentText={config.accentText}
                onRelapse={handleRelapse}
              />
              <DailyCheckin
                programId={program.id}
                addictionType={addictionType}
                accentText={config.accentText}
                alreadyCheckedIn={!!alreadyCheckedIn}
                onCheckinComplete={loadProgram}
              />
              <TriggerJournal programId={program.id} accentText={config.accentText} />
            </div>
            <div className="space-y-4">
              {!showEmergencyChat && (
                <RecoveryChat addictionType={addictionType} accentText={config.accentText} borderColor={config.borderColor} />
              )}
              <WeeklyProgram
                currentWeek={program.current_week}
                accentText={config.accentText}
                addictionType={addictionType}
                startDate={program.start_date}
              />
            </div>
          </div>
        )}

        {/* Community Stories */}
        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">💬 Community Stories</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stories.map((story, i) => (
              <div key={i} className="p-4 rounded-xl bg-muted/20 border border-border/30">
                <p className="text-sm text-foreground/80 italic leading-relaxed">"{story.quote}"</p>
                <p className="text-xs text-muted-foreground mt-2">— {story.attribution}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Resources */}
        <Card className="border-border/50 bg-card/60 backdrop-blur-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">📚 Resources & Support</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {resources.map((r, i) => (
              <a
                key={i}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block p-3 rounded-xl bg-muted/20 border border-border/30 hover:bg-muted/40 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-foreground">{r.title}</h4>
                  <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
                <p className="text-xs text-muted-foreground mt-1">{r.desc}</p>
              </a>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RecoveryProgram;
