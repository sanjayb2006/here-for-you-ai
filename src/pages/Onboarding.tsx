import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import AnimatedBackground from "@/components/AnimatedBackground";

const feelings = [
  { label: "Anxious", emoji: "😰" },
  { label: "Stressed", emoji: "😤" },
  { label: "Sad", emoji: "😢" },
  { label: "Numb", emoji: "😶" },
  { label: "Overwhelmed", emoji: "🤯" },
  { label: "Actually okay", emoji: "😊" },
];

const needs = [
  { key: "talk", icon: "💬", title: "Just talk", desc: "I need someone to listen" },
  { key: "habit", icon: "🔄", title: "Help with a habit or addiction", desc: "I want to break a cycle" },
  { key: "checkin", icon: "📊", title: "Check in and track how I feel", desc: "I want to understand my patterns" },
];

const companions = [
  { key: "friend", icon: "💙", title: "Caring Friend", desc: "Casual, warm, always here" },
  { key: "parent", icon: "💛", title: "Loving Parent", desc: "Gentle, protective, safe" },
  { key: "therapist", icon: "💜", title: "Friendly Therapist", desc: "Calm, thoughtful, professional" },
];

const Onboarding = () => {
  const [step, setStep] = useState(0);
  const [feeling, setFeeling] = useState<string | null>(null);
  const [need, setNeed] = useState<string | null>(null);
  const [persona, setPersona] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();

  const totalSteps = 5;

  const canProceed = () => {
    if (step === 1) return !!feeling;
    if (step === 2) return !!need;
    if (step === 3) return !!persona;
    return true;
  };

  const getReadySubtext = () => {
    if (need === "talk") return "Your companion is waiting. Say anything.";
    if (need === "habit") return "Let's work on this together, one day at a time.";
    return "Start by logging how you feel today.";
  };

  const handleFinish = async () => {
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase.from("user_onboarding").insert({
        user_id: user.id,
        current_feeling: feeling,
        primary_need: need,
        chosen_persona: persona,
        completed: true,
      });
      if (error) throw error;

      if (need === "talk") navigate("/chat", { replace: true });
      else if (need === "habit") navigate("/recovery", { replace: true });
      else navigate("/mood", { replace: true });
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const OptionCard = ({
    selected,
    onClick,
    children,
  }: {
    selected: boolean;
    onClick: () => void;
    children: React.ReactNode;
  }) => (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-2xl border p-4 transition-all duration-300 active:scale-[0.97] ${
        selected
          ? "border-primary bg-primary/10 shadow-lg shadow-primary/20 ring-1 ring-primary/40"
          : "border-border/50 bg-card/40 hover:bg-card/60 hover:border-border"
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-background">
      <AnimatedBackground />

      <div className="relative z-10 w-full max-w-md">
        {/* Progress bar */}
        <div className="flex gap-1.5 mb-8">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-all duration-500 ${
                i <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>

        {/* Back button */}
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        )}

        {/* Step 0 — Welcome */}
        {step === 0 && (
          <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-6xl mb-4">🌱</div>
            <h1 className="text-3xl font-bold text-foreground">You're not alone</h1>
            <p className="text-muted-foreground text-lg">
              WAH is your safe space. No judgment, ever.
            </p>
            <Button
              onClick={() => setStep(1)}
              className="w-full h-12 text-base bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg"
            >
              Let's begin
            </Button>
          </div>
        )}

        {/* Step 1 — How are you feeling? */}
        {step === 1 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-2xl font-bold text-foreground">How are you feeling right now?</h1>
            <div className="grid grid-cols-2 gap-3">
              {feelings.map((f) => (
                <OptionCard key={f.label} selected={feeling === f.label} onClick={() => setFeeling(f.label)}>
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{f.emoji}</span>
                    <span className="font-medium text-sm text-foreground">{f.label}</span>
                  </div>
                </OptionCard>
              ))}
            </div>
            <Button
              onClick={() => setStep(2)}
              disabled={!canProceed()}
              className="w-full h-12 text-base bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg"
            >
              Continue
            </Button>
          </div>
        )}

        {/* Step 2 — What do you need? */}
        {step === 2 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-2xl font-bold text-foreground">What would help you most right now?</h1>
            <div className="space-y-3">
              {needs.map((n) => (
                <OptionCard key={n.key} selected={need === n.key} onClick={() => setNeed(n.key)}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{n.icon}</span>
                    <div>
                      <div className="font-medium text-foreground">{n.title}</div>
                      <div className="text-xs text-muted-foreground">{n.desc}</div>
                    </div>
                  </div>
                </OptionCard>
              ))}
            </div>
            <Button
              onClick={() => setStep(3)}
              disabled={!canProceed()}
              className="w-full h-12 text-base bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg"
            >
              Continue
            </Button>
          </div>
        )}

        {/* Step 3 — Choose your companion */}
        {step === 3 && (
          <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h1 className="text-2xl font-bold text-foreground">Who do you want to talk to?</h1>
            <div className="space-y-3">
              {companions.map((c) => (
                <OptionCard key={c.key} selected={persona === c.key} onClick={() => setPersona(c.key)}>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{c.icon}</span>
                    <div>
                      <div className="font-medium text-foreground">{c.title}</div>
                      <div className="text-xs text-muted-foreground">{c.desc}</div>
                    </div>
                  </div>
                </OptionCard>
              ))}
            </div>
            <Button
              onClick={() => setStep(4)}
              disabled={!canProceed()}
              className="w-full h-12 text-base bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg"
            >
              Continue
            </Button>
          </div>
        )}

        {/* Step 4 — Ready */}
        {step === 4 && (
          <div className="text-center space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="text-6xl mb-4">✨</div>
            <h1 className="text-3xl font-bold text-foreground">Your space is ready</h1>
            <p className="text-muted-foreground text-lg">{getReadySubtext()}</p>
            <Button
              onClick={handleFinish}
              disabled={saving}
              className="w-full h-12 text-base bg-gradient-to-r from-primary to-secondary hover:opacity-90 shadow-lg"
            >
              {saving ? "Setting up..." : "Take me in"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
