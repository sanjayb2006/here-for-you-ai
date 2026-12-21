import { SupportPanel, SupportLink } from "@/components/Support";
import { SupportRequired, type SupportKind } from "@/lib/support";
import { AiGate } from "@/components/AiPermissions";
import { requestAi, aiErrorText } from "@/lib/request-ai";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Flame, Loader2, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import AnimatedBackground from "@/components/AnimatedBackground";
import { addictionConfig, type AddictionType } from "@/lib/recovery-data";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const Recovery = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [programs, setPrograms] = useState<Record<string, { streak_count: number; is_active: boolean }>>({});
  const [showCustom, setShowCustom] = useState(false);
  const [customDescription, setCustomDescription] = useState("");
  const [support, setSupport] = useState<SupportKind | null>(null);
  const [customLoading, setCustomLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('recovery_programs')
      .select('addiction_type, streak_count, is_active')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .then(({ data }) => {
        if (data) {
          const map: Record<string, { streak_count: number; is_active: boolean }> = {};
          (data as any[]).forEach(p => { map[p.addiction_type] = p; });
          setPrograms(map);
        }
      });
  }, [user]);

  const handleCustomSubmit = async () => {
    if (!user || customLoading || !customDescription.trim()) return;
    setSupport(null);
    setCustomLoading(true);
    try {
      const plan = await requestAi(user.id, "recovery", "custom", [{
        role: "user",
        content: `Create a short, compassionate habit support plan for this description: ${customDescription.trim()}`,
      }]);
      const { error } = await supabase.rpc("save_custom_recovery_plan", {
        p_description: customDescription.trim(), p_plan: plan,
      });
      if (error) { toast.error("Could not save the plan. Your description is still here."); return; }
      toast.success("Your personalized recovery plan has been created 💜");
      navigate('/recovery/custom');
    } catch (e) {
      if (e instanceof SupportRequired) setSupport(e.kind);
      else toast.error(aiErrorText(e));
    } finally {
      setCustomLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center px-4 py-6 md:p-6 bg-background page-enter">
      <AnimatedBackground />

      <div className="relative z-10 max-w-2xl w-full space-y-8">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <SupportLink />

        <div className="text-center space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">You're not alone in this</h1>
          <p className="text-muted-foreground max-w-md mx-auto">
            Whatever you're going through, we're here to walk with you. Choose what feels right — no judgment, ever.
          </p>
        </div>

        <div className="grid gap-4">
          {(Object.entries(addictionConfig) as [Exclude<AddictionType, 'custom'>, typeof addictionConfig[Exclude<AddictionType, 'custom'>]][]).map(([type, config]) => {
            const program = programs[type];
            return (
              <Link key={type} to={`/recovery/${type}`}>
                <div className={`float-card group bg-gradient-to-r ${config.color} backdrop-blur-sm border ${config.borderColor} rounded-2xl p-5 flex items-center gap-4 cursor-pointer`}>
                  <div className="text-3xl flex-shrink-0">{config.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold ${config.accentText} group-hover:brightness-125 transition-all`}>
                      {config.cardLabel}
                    </h3>
                    <p className="text-sm text-muted-foreground">{config.description}</p>
                  </div>
                  {program ? (
                    <div className="flex-shrink-0 text-right">
                      <div className={`flex items-center gap-1 ${config.accentText}`}>
                        <Flame className="h-4 w-4" />
                        <span className="font-bold">{program.streak_count}</span>
                      </div>
                      <span className="text-xs text-muted-foreground">days</span>
                    </div>
                  ) : (
                    <span className={`text-sm font-medium ${config.accentText} flex-shrink-0`}>Start →</span>
                  )}
                </div>
              </Link>
            );
          })}

          {/* Custom / Something else card */}
          <div
            onClick={() => !showCustom && setShowCustom(true)}
            className={`float-card group bg-gradient-to-r from-purple-900/40 to-indigo-800/20 backdrop-blur-sm border border-purple-500/30 rounded-2xl p-5 cursor-pointer transition-all ${showCustom ? '' : ''}`}
          >
            {!showCustom ? (
              <div className="flex items-center gap-4">
                <div className="text-3xl flex-shrink-0">🤝</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-purple-400 group-hover:brightness-125 transition-all">
                    Something else — I need help with a habit or addiction
                  </h3>
                  <p className="text-sm text-muted-foreground">Describe what you're going through in your own words</p>
                </div>
                {programs['custom'] ? (
                  <div className="flex-shrink-0 text-right">
                    <div className="flex items-center gap-1 text-purple-400">
                      <Flame className="h-4 w-4" />
                      <span className="font-bold">{programs['custom'].streak_count}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">days</span>
                  </div>
                ) : (
                  <span className="text-sm font-medium text-purple-400 flex-shrink-0">Start →</span>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">🤝</span>
                  <div>
                    <h3 className="font-semibold text-purple-400">Tell us what you're going through</h3>
                    <p className="text-sm text-muted-foreground">We'll create a personalized plan just for you</p>
                  </div>
                </div>
                {programs.custom && <Link to="/recovery/custom" className="block underline">Open saved plan</Link>}
                <AiGate scope="recovery">
                <Textarea
                  disabled={customLoading}
                  maxLength={7500}
                  placeholder="Describe what you're struggling with in your own words... (e.g., 'I can't stop biting my nails when I'm stressed' or 'I keep overeating at night')"
                  value={customDescription}
                  onChange={e => setCustomDescription(e.target.value)}
                  className="bg-background/50 border-border/50 min-h-[100px] text-sm"
                />
                <div className="flex gap-2">
                  <Button
                    disabled={customLoading}
                    variant="outline"
                    onClick={(e) => { e.stopPropagation(); setShowCustom(false); setSupport(null); setCustomDescription(""); }}
                    size="sm"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={(e) => { e.stopPropagation(); handleCustomSubmit(); }}
                    disabled={customLoading || !customDescription.trim()}
                    size="sm"
                    className="bg-gradient-to-r from-purple-500/80 to-indigo-500/80"
                  >
                    {customLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
                    Create with AI
                  </Button>
                </div>
                </AiGate>
                {support && <SupportPanel kind={support} onChange={setSupport} />}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Recovery;
