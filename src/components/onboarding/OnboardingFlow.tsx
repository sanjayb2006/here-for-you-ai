import { SupportLink } from "@/components/Support";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedBackground from "@/components/AnimatedBackground";

const feelings = [
  { value: "anxious", label: "Anxious", emoji: "😰" },
  { value: "stressed", label: "Stressed", emoji: "😤" },
  { value: "sad", label: "Sad", emoji: "😢" },
  { value: "numb", label: "Numb", emoji: "😶" },
  { value: "overwhelmed", label: "Overwhelmed", emoji: "🌊" },
  { value: "okay", label: "Actually okay", emoji: "🙂" },
];

const needs = [
  { value: "talk", label: "Just talk", emoji: "💬", desc: "I need someone to listen" },
  { value: "habit", label: "Help with a habit or addiction", emoji: "🔄", desc: "I want to overcome something" },
  { value: "checkin", label: "Check in and track how I feel", emoji: "📊", desc: "I want to understand my patterns" },
];

const personas = [
  { value: "friend", label: "Caring Friend", emoji: "💙", desc: "Casual, warm, encouraging" },
  { value: "parent", label: "Gentle Mentor", emoji: "💛", desc: "Gentle, patient, supportive" },
  { value: "therapist", label: "Reflective Guide", emoji: "💜", desc: "Calm, thoughtful, curious" },
];

const readySubtext: Record<string, string> = {
  talk: "Your companion is waiting. Say anything.",
  habit: "Let's work on this together, one day at a time.",
  checkin: "Start by logging how you feel today.",
};

const OnboardingFlow = ({ onComplete }: { onComplete: () => void }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [feeling, setFeeling] = useState<string | null>(null);
  const [need, setNeed] = useState<string | null>(null);
  const [persona, setPersona] = useState<string | null>(null);

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const handleComplete = async () => {
    if (!user || saving) return;
    setSaving(true);
    setSaveError(false);
    try {
      const { error } = await supabase.from("user_onboarding").upsert({
        user_id: user.id,
        current_feeling: feeling,
        primary_need: need,
        chosen_persona: persona,
        completed: true,
      }, { onConflict: "user_id" });
      if (error) throw error;
    } catch {
      setSaveError(true);
      return;
    } finally {
      setSaving(false);
    }

    onComplete();

    if (need === "talk") navigate("/chat", { state: { persona } });
    else if (need === "habit") navigate("/recovery");
    else navigate("/mood");
  };

  const screens = [
    // Screen 0: Welcome
    <div key="welcome" className="flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in duration-700">
      <p className="text-5xl">🌱</p>
      <h1 className="text-3xl md:text-4xl font-bold text-foreground">You're not alone</h1>
      <p className="text-muted-foreground text-lg max-w-sm">WAH offers optional AI conversation. It can make mistakes and can’t provide emergency care.</p>
      <Button
        onClick={() => setStep(1)}
        className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 px-8 py-3"
      >
        Let's begin
      </Button>
    </div>,

    // Screen 1: Feeling
    <div key="feeling" className="flex flex-col items-center text-center space-y-6 animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold text-foreground">How are you feeling right now?</h2>
      <div className="grid grid-cols-2 gap-3 max-w-sm w-full">
        {feelings.map((f) => (
          <button
            key={f.value}
            onClick={() => setFeeling(f.value)}
            className={`p-4 rounded-2xl border text-center transition-all duration-300 ${
              feeling === f.value
                ? "border-primary bg-primary/15 shadow-lg shadow-primary/20 scale-105"
                : "border-border/50 bg-card/60 hover:bg-card hover:border-border"
            }`}
          >
            <span className="text-2xl">{f.emoji}</span>
            <p className="text-sm mt-1 font-medium text-foreground">{f.label}</p>
          </button>
        ))}
      </div>
      <Button
        onClick={() => setStep(2)}
        disabled={!feeling}
        className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 px-8"
      >
        Continue
      </Button>
    </div>,

    // Screen 2: Need
    <div key="need" className="flex flex-col items-center text-center space-y-6 animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold text-foreground">What would help you most right now?</h2>
      <div className="space-y-3 max-w-sm w-full">
        {needs.map((n) => (
          <button
            key={n.value}
            onClick={() => setNeed(n.value)}
            className={`w-full p-4 rounded-2xl border text-left flex items-center gap-4 transition-all duration-300 ${
              need === n.value
                ? "border-primary bg-primary/15 shadow-lg shadow-primary/20"
                : "border-border/50 bg-card/60 hover:bg-card hover:border-border"
            }`}
          >
            <span className="text-2xl">{n.emoji}</span>
            <div>
              <p className="font-medium text-foreground">{n.label}</p>
              <p className="text-xs text-muted-foreground">{n.desc}</p>
            </div>
          </button>
        ))}
      </div>
      <Button
        onClick={() => setStep(3)}
        disabled={!need}
        className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 px-8"
      >
        Continue
      </Button>
    </div>,

    // Screen 3: Persona
    <div key="persona" className="flex flex-col items-center text-center space-y-6 animate-in fade-in duration-500">
      <h2 className="text-2xl font-bold text-foreground">Which AI style would you prefer?</h2>
      <div className="space-y-3 max-w-sm w-full">
        {personas.map((p) => (
          <button
            key={p.value}
            onClick={() => setPersona(p.value)}
            className={`w-full p-4 rounded-2xl border text-left flex items-center gap-4 transition-all duration-300 ${
              persona === p.value
                ? "border-primary bg-primary/15 shadow-lg shadow-primary/20"
                : "border-border/50 bg-card/60 hover:bg-card hover:border-border"
            }`}
          >
            <span className="text-2xl">{p.emoji}</span>
            <div>
              <p className="font-medium text-foreground">{p.label}</p>
              <p className="text-xs text-muted-foreground">{p.desc}</p>
            </div>
          </button>
        ))}
      </div>
      <Button
        onClick={() => setStep(4)}
        disabled={!persona}
        className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 px-8"
      >
        Continue
      </Button>
    </div>,

    // Screen 4: Ready
    <div key="ready" className="flex flex-col items-center justify-center text-center space-y-6 animate-in fade-in duration-700">
      <p className="text-5xl">✨</p>
      <h1 className="text-3xl font-bold text-foreground">Your space is ready</h1>
      <p className="text-muted-foreground text-lg max-w-sm">
        {readySubtext[need || "talk"]}
      </p>
      <Button
        disabled={saving}
        onClick={handleComplete}
        className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 px-8 py-3"
      >
        Take me in
      </Button>
    </div>,
  ];

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-background">
      <AnimatedBackground />
      <div className="relative z-10 w-full max-w-lg">
        {/* Progress indicator */}
        <div className="flex justify-center gap-2 mb-8">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1.5 rounded-full transition-all duration-500 ${
                i <= step ? "bg-primary w-8" : "bg-muted w-4"
              }`}
            />
          ))}
        </div>

        {/* Back button */}
        {step > 0 && (
          <button
            onClick={() => setStep(step - 1)}
            className="absolute top-0 left-0 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors z-20"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        )}

        <div className="text-center mb-3"><SupportLink /></div>
        {screens[step]}
        {saveError && <p role="alert" className="text-center text-sm mt-3">Couldn’t save your choices. Retry or skip for now.</p>}
        <div className="text-center mt-5">
          <p className="text-xs text-muted-foreground">Finishing saves your answers to your account. AI stays optional.</p>
          <Button variant="link" disabled={saving} onClick={onComplete}>Skip without saving</Button>
        </div>
      </div>
    </div>
  );
};

export default OnboardingFlow;
