import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import AnimatedBackground from "@/components/AnimatedBackground";

type ExerciseType = "box" | "478" | "simple";

const exercises: Record<ExerciseType, {
  name: string;
  desc: string;
  phases: { label: string; duration: number }[];
}> = {
  box: {
    name: "Box Breathing",
    desc: "4-4-4-4 — calm and balanced",
    phases: [
      { label: "Breathe In", duration: 4 },
      { label: "Hold", duration: 4 },
      { label: "Breathe Out", duration: 4 },
      { label: "Hold", duration: 4 },
    ],
  },
  "478": {
    name: "4-7-8 Breathing",
    desc: "Deep relaxation technique",
    phases: [
      { label: "Breathe In", duration: 4 },
      { label: "Hold", duration: 7 },
      { label: "Breathe Out", duration: 8 },
    ],
  },
  simple: {
    name: "Deep Breathing",
    desc: "5-5 — simple and grounding",
    phases: [
      { label: "Breathe In", duration: 5 },
      { label: "Breathe Out", duration: 5 },
    ],
  },
};

const Breathing = () => {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<ExerciseType | null>(null);
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [cycles, setCycles] = useState(0);
  const [done, setDone] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  const exercise = selected ? exercises[selected] : null;
  const phase = exercise ? exercise.phases[phaseIndex] : null;

  const cyclesRef = useRef(0);
  cyclesRef.current = cycles;

  useEffect(() => {
    if (!running || !exercise) return;

    setCountdown(exercise.phases[phaseIndex].duration);

    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          const nextPhase = phaseIndex + 1;
          if (nextPhase >= exercise.phases.length) {
            const newCycles = cyclesRef.current + 1;
            setCycles(newCycles);
            if (newCycles >= 3) {
              setRunning(false);
              setDone(true);
              clearInterval(timerRef.current);
              return 0;
            }
            setPhaseIndex(0);
            return exercise.phases[0].duration;
          } else {
            setPhaseIndex(nextPhase);
            return exercise.phases[nextPhase].duration;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [running, phaseIndex, exercise]);

  const startExercise = () => {
    if (!exercise) return;
    setPhaseIndex(0);
    setCycles(0);
    setDone(false);
    setRunning(true);
  };

  const stopExercise = () => {
    setRunning(false);
    clearInterval(timerRef.current);
  };

  // Calculate circle scale based on phase
  const getCircleScale = () => {
    if (!phase || !exercise) return 1;
    const progress = countdown / phase.duration;
    if (phase.label === "Breathe In") return 1 + (1 - progress) * 0.5;
    if (phase.label === "Breathe Out") return 1 + progress * 0.5;
    return 1.5; // Hold
  };

  if (!selected) {
    return (
      <div className="min-h-screen relative flex flex-col items-center p-6 bg-background page-enter">
        <AnimatedBackground />
        <div className="relative z-10 max-w-md w-full space-y-6">
          <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <div className="text-center space-y-2">
            <Wind className="h-8 w-8 text-primary mx-auto" />
            <h1 className="text-2xl font-bold text-foreground">Breathing Exercises</h1>
            <p className="text-muted-foreground text-sm">Find your calm</p>
          </div>
          <div className="space-y-3">
            {(Object.entries(exercises) as [ExerciseType, typeof exercises[ExerciseType]][]).map(([key, ex]) => (
              <button
                key={key}
                onClick={() => setSelected(key)}
                className="w-full float-card bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-5 text-left transition-all hover:border-primary/30"
              >
                <h3 className="font-semibold text-foreground">{ex.name}</h3>
                <p className="text-sm text-muted-foreground">{ex.desc}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-background page-enter">
      <AnimatedBackground />
      <div className="relative z-10 max-w-md w-full text-center space-y-8">
        {!running && !done && (
          <>
            <button onClick={() => setSelected(null)} className="absolute top-0 left-0 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            <h2 className="text-2xl font-bold text-foreground">{exercise!.name}</h2>
            <p className="text-muted-foreground">{exercise!.desc}</p>
            <Button onClick={startExercise} className="bg-gradient-to-r from-primary to-secondary hover:opacity-90 px-8">
              Start
            </Button>
          </>
        )}

        {running && phase && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <p className="text-sm text-muted-foreground">Cycle {cycles + 1} of 3</p>
            
            <div className="flex items-center justify-center">
              <div
                className="w-40 h-40 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 border-2 border-primary/40 flex items-center justify-center transition-transform duration-1000 ease-in-out"
                style={{ transform: `scale(${getCircleScale()})` }}
              >
                <div className="text-center">
                  <p className="text-lg font-semibold text-foreground">{phase.label}</p>
                  <p className="text-3xl font-bold text-primary">{countdown}</p>
                </div>
              </div>
            </div>

            <Button variant="outline" onClick={stopExercise}>Stop</Button>
          </div>
        )}

        {done && (
          <div className="space-y-6 animate-in fade-in duration-700">
            <p className="text-4xl">🧘</p>
            <h2 className="text-2xl font-bold text-foreground">Well done</h2>
            <p className="text-muted-foreground">Take a moment to notice how you feel.</p>
            <div className="flex gap-3 justify-center">
              <Button variant="outline" onClick={() => setSelected(null)}>Try Another</Button>
              <Button onClick={() => navigate("/")} className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">Done</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Breathing;
