import { CalendarDays } from "lucide-react";
import { weeklyProgram } from "@/lib/recovery-data";

interface WeeklyProgramProps {
  currentWeek: number;
  accentText: string;
}

const WeeklyProgram = ({ currentWeek, accentText }: WeeklyProgramProps) => {
  const weekIndex = Math.min(currentWeek - 1, weeklyProgram.length - 1);
  const week = weeklyProgram[weekIndex];
  const dayOfWeek = new Date().getDay() || 7; // 1-7, Mon=1

  return (
    <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 space-y-4">
      <h3 className="font-semibold text-foreground flex items-center gap-2">
        <CalendarDays className={`h-5 w-5 ${accentText}`} />
        Week {currentWeek}: {week.title}
      </h3>

      <div className="space-y-2">
        {week.tasks.map((task, i) => {
          const dayNum = i + 1;
          const isToday = dayNum === dayOfWeek;
          const isPast = dayNum < dayOfWeek;

          return (
            <div
              key={i}
              className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                isToday ? 'bg-primary/10 border border-primary/20' : isPast ? 'opacity-50' : 'bg-muted/10'
              }`}
            >
              <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                isToday ? `${accentText} bg-primary/20` : 'text-muted-foreground bg-muted/30'
              }`}>
                {dayNum}
              </div>
              <p className={`text-sm ${isToday ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                {task}
                {isToday && <span className="ml-2 text-xs text-primary">← Today</span>}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyProgram;
