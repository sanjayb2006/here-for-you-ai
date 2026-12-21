import { CalendarDays } from "lucide-react";
import { weeklyProgramsByType } from "@/lib/recovery-data";
import { differenceInDays, parseISO } from "date-fns";

interface WeeklyProgramProps {
  currentWeek: number;
  accentText: string;
  addictionType?: string;
  startDate?: string;
}

const WeeklyProgram = ({ currentWeek, accentText, addictionType = 'custom', startDate }: WeeklyProgramProps) => {
  const programs = weeklyProgramsByType[addictionType] || weeklyProgramsByType.custom;
  const weekIndex = Math.max(0, Math.min(currentWeek - 1, programs.length - 1));
  const week = programs[weekIndex];

  // Calculate days since program start
  const daysSinceStart = startDate
    ? differenceInDays(new Date(), parseISO(startDate))
    : 0;
  // Day within the current week (0-6)
  const dayInWeek = daysSinceStart - (weekIndex * 7);

  return (
    <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-6 space-y-4">
      <h3 className="font-semibold text-foreground flex items-center gap-2">
        <CalendarDays className={`h-5 w-5 ${accentText}`} />
        Week {weekIndex + 1}: {week.title}
      </h3>

      <p className="text-sm text-muted-foreground">Optional ideas for each day. Completion isn’t tracked.</p>
      <div className="space-y-2">
        {week.tasks.map((task, i) => {
          const isToday = i === dayInWeek;

          return (
            <div
              key={i}
              className={`flex items-start gap-3 p-3 rounded-lg transition-colors ${
                isToday ? 'bg-primary/10 border border-primary/20' : 'bg-muted/10'
              }`}
            >
              <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                isToday ? `${accentText} bg-primary/20` : 'text-muted-foreground bg-muted/30'
              }`}>
                {i + 1}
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
