import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { differenceInDays } from "date-fns";
import { Bell } from "lucide-react";

const DailyReminderBanner = () => {
  const { user } = useAuth();
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) return;
    checkReminder();
  }, [user]);

  const checkReminder = async () => {
    try {
      // Check reminder time
      const { data: profile } = await supabase
        .from("user_profiles" as any)
        .select("reminder_time")
        .eq("user_id", user!.id)
        .maybeSingle();

      const reminderTime = (profile as any)?.reminder_time;
      
      // Check last mood entry
      const { data: moods } = await supabase
        .from("moods")
        .select("created_at")
        .order("created_at", { ascending: false })
        .limit(1);

      const lastMood = moods?.[0]?.created_at;
      const daysSince = lastMood ? differenceInDays(new Date(), new Date(lastMood)) : 999;

      // Show reminder if: has reminder time set and it's around that time, OR no mood in 2+ days
      if (daysSince >= 2) {
        setMessage("You haven't checked in for a while — how are you feeling today? 💜");
        setShow(true);
        return;
      }

      if (reminderTime) {
        const now = new Date();
        const [h, m] = reminderTime.split(":").map(Number);
        const diff = Math.abs((now.getHours() * 60 + now.getMinutes()) - (h * 60 + m));
        if (diff <= 60) {
          setMessage("Hey, you set a reminder to check in. How are you feeling today? 🌱");
          setShow(true);
        }
      }
    } catch {
      // Silent fail
    }
  };

  if (!show) return null;

  return (
    <Link to="/mood">
      <div className="flex items-center gap-3 bg-primary/10 border border-primary/20 rounded-xl p-3 text-left hover:bg-primary/15 transition-colors animate-in fade-in duration-500">
        <Bell className="h-4 w-4 text-primary flex-shrink-0" />
        <p className="text-sm text-foreground/90">{message}</p>
      </div>
    </Link>
  );
};

export default DailyReminderBanner;
