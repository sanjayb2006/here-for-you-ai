import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Flame } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import AnimatedBackground from "@/components/AnimatedBackground";
import { addictionConfig, type AddictionType } from "@/lib/recovery-data";

const Recovery = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [programs, setPrograms] = useState<Record<string, { streak_count: number; is_active: boolean }>>({});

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

  return (
    <div className="min-h-screen relative flex flex-col items-center p-6 bg-background page-enter">
      <AnimatedBackground />

      <div className="relative z-10 max-w-2xl w-full space-y-8">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">You're stronger than your habits</h1>
          <p className="text-muted-foreground">Choose what you want to work on. No judgment, ever.</p>
        </div>

        <div className="grid gap-4">
          {(Object.entries(addictionConfig) as [AddictionType, typeof addictionConfig[AddictionType]][]).map(([type, config]) => {
            const program = programs[type];
            return (
              <Link key={type} to={`/recovery/${type}`}>
                <div className={`float-card group bg-gradient-to-r ${config.color} backdrop-blur-sm border ${config.borderColor} rounded-2xl p-5 flex items-center gap-4 cursor-pointer`}>
                  <div className="text-3xl flex-shrink-0">{config.emoji}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`font-semibold ${config.accentText} group-hover:brightness-125 transition-all`}>
                      {config.label}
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
        </div>
      </div>
    </div>
  );
};

export default Recovery;
