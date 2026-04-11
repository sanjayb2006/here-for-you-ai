import { Flame, RotateCcw } from "lucide-react";
import { milestones, getMilestoneMessage } from "@/lib/recovery-data";

interface StreakCounterProps {
  streak: number;
  longestStreak: number;
  accentText: string;
  onRelapse: () => void;
}

const StreakCounter = ({ streak, longestStreak, accentText, onRelapse }: StreakCounterProps) => {
  const nextMilestone = milestones.find(m => m > streak) || 90;
  const prevMilestone = [...milestones].reverse().find(m => m <= streak) || 0;
  const progress = prevMilestone === nextMilestone ? 100 : ((streak - prevMilestone) / (nextMilestone - prevMilestone)) * 100;
  const milestoneMsg = getMilestoneMessage(streak);

  return (
    <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Flame className={`h-5 w-5 ${accentText}`} />
          Your Streak
        </h3>
        <span className="text-xs text-muted-foreground">Best: {longestStreak} days</span>
      </div>

      <div className="text-center space-y-1">
        <p className={`text-5xl font-bold ${accentText}`}>{streak}</p>
        <p className="text-sm text-muted-foreground">{streak === 1 ? 'day' : 'days'} clean</p>
      </div>

      {milestoneMsg && (
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-3 text-center text-sm text-foreground">
          {milestoneMsg}
        </div>
      )}

      {/* Progress to next milestone */}
      <div className="space-y-1">
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Day {streak}</span>
          <span>Day {nextMilestone}</span>
        </div>
        <div className="h-2 bg-muted rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full bg-gradient-to-r ${accentText.replace('text-', 'from-')}/80 to-primary transition-all duration-500`}
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      <button
        onClick={onRelapse}
        className="w-full flex items-center justify-center gap-2 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted/30"
      >
        <RotateCcw className="h-3.5 w-3.5" />
        I slipped up
      </button>
    </div>
  );
};

export default StreakCounter;
