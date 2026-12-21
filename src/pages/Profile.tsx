import { SupportLink } from "@/components/Support";
import { AiSettings } from "@/components/AiPermissions";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, User, Lock, Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import AnimatedBackground from "@/components/AnimatedBackground";
import { format } from "date-fns";

const Profile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);
  const [stats, setStats] = useState({
    totalSessions: 0,
    totalMoods: 0,
    totalRecoveryDays: 0,
    longestStreak: 0,
    activePrograms: 0,
    mostUsedPersona: "friend",
    mostLoggedMood: "—",
  });

  useEffect(() => {
    if (user) {
      loadProfile();
      loadStats();
    }
  }, [user]);

  const loadProfile = async () => {
    const { data } = await supabase
      .from("user_profiles" as any)
      .select("*")
      .eq("user_id", user!.id)
      .maybeSingle();
    if (data) {
      setDisplayName((data as any).display_name || "");
      setReminderTime((data as any).reminder_time || "");
    }
  };

  const loadStats = async () => {
    const [sessions, moods, programs] = await Promise.all([
      supabase.from("chat_sessions").select("persona", { count: "exact" }),
      supabase.from("moods").select("mood_label", { count: "exact" }),
      supabase.from("recovery_programs").select("streak_count, longest_streak, is_active, addiction_type"),
    ]);

    const sessionData = sessions.data || [];
    const moodData = moods.data || [];
    const programData = (programs.data as any[]) || [];

    // Most used persona
    const personaCounts: Record<string, number> = {};
    sessionData.forEach((s: any) => { personaCounts[s.persona] = (personaCounts[s.persona] || 0) + 1; });
    const topPersona = Object.entries(personaCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "friend";

    // Most logged mood
    const moodCounts: Record<string, number> = {};
    moodData.forEach((m: any) => { moodCounts[m.mood_label] = (moodCounts[m.mood_label] || 0) + 1; });
    const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || "—";

    const totalRecoveryDays = programData.reduce((s: number, p: any) => s + (p.streak_count || 0), 0);
    const longestStreak = Math.max(0, ...programData.map((p: any) => p.longest_streak || 0));

    setStats({
      totalSessions: sessions.count || 0,
      totalMoods: moods.count || 0,
      totalRecoveryDays,
      longestStreak,
      activePrograms: programData.filter((p: any) => p.is_active).length,
      mostUsedPersona: topPersona,
      mostLoggedMood: topMood,
    });
  };

  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("user_profiles" as any)
      .upsert({
        user_id: user.id,
        display_name: displayName || null,
        reminder_time: reminderTime || null,
      } as any, { onConflict: "user_id" });
    
    if (error) toast.error("Failed to save profile");
    else toast.success("Profile saved ✨");
    setSaving(false);
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    setChangingPw(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) toast.error(error.message);
    else {
      toast.success("Password updated successfully 🔒");
      setNewPassword("");
    }
    setChangingPw(false);
  };

  const personaLabels: Record<string, string> = {
    friend: "💙 Caring Friend",
    parent: "💛 Gentle Mentor",
    therapist: "💜 Reflective Guide",
  };

  return (
    <div className="min-h-screen relative flex flex-col bg-background page-enter">
      <AnimatedBackground subtle />
      <header className="relative z-10 p-4 flex items-center gap-4 border-b border-border/50 bg-card/40 backdrop-blur-sm">
        <Button variant="ghost" size="icon" onClick={() => navigate("/")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-semibold flex items-center gap-2">
          <User className="h-5 w-5 text-primary" /> Profile
        </h1>
        <div className="ml-auto"><SupportLink /></div>
      </header>

      <main className="relative z-10 flex-1 p-4 space-y-4 max-w-2xl mx-auto w-full">
        {/* User info */}
        <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
          <CardContent className="py-5 space-y-1">
            <p className="text-sm text-muted-foreground">Email</p>
            <p className="font-medium text-foreground">{user?.email}</p>
            <p className="text-xs text-muted-foreground mt-2">
              Member since {user?.created_at ? format(new Date(user.created_at), "MMMM d, yyyy") : "—"}
            </p>
          </CardContent>
        </Card>

        <AiSettings />

        {/* Edit display name & reminder */}
        <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
          <CardHeader className="pb-2"><CardTitle className="text-base">Settings</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm text-muted-foreground">Display Name</label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="What should we call you?"
                className="bg-background/50 border-border/50 h-11"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm text-muted-foreground">Daily Reminder Time</label>
              <Input
                type="time"
                value={reminderTime}
                onChange={(e) => setReminderTime(e.target.value)}
                className="bg-background/50 border-border/50 h-11"
              />
              <p className="text-xs text-muted-foreground">We'll gently remind you to check in at this time</p>
            </div>
            <Button onClick={handleSaveProfile} disabled={saving} className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
              Save Changes
            </Button>
          </CardContent>
        </Card>

        {/* Change password */}
        <Card className="border-border/50 bg-card/70 backdrop-blur-sm">
          <CardHeader className="pb-2"><CardTitle className="text-base flex items-center gap-2"><Lock className="h-4 w-4" /> Change Password</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 6 characters)"
              className="bg-background/50 border-border/50 h-11"
            />
            <Button onClick={handleChangePassword} disabled={changingPw || !newPassword} variant="outline" className="w-full">
              {changingPw && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Update Password
            </Button>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card className="border-primary/20 bg-card/70 backdrop-blur-sm">
          <CardHeader className="pb-2"><CardTitle className="text-base">✨ Your WAH Journey</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { label: "Chat Sessions", value: stats.totalSessions },
                { label: "Mood Logs", value: stats.totalMoods },
                { label: "Recovery Days", value: stats.totalRecoveryDays },
                { label: "Longest Streak", value: `${stats.longestStreak} days` },
                { label: "Active Programs", value: stats.activePrograms },
                { label: "Favorite Persona", value: personaLabels[stats.mostUsedPersona] || stats.mostUsedPersona },
                { label: "Most Logged Mood", value: stats.mostLoggedMood },
              ].map((stat) => (
                <div key={stat.label} className="p-3 rounded-xl bg-muted/30 border border-border/30">
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="font-semibold text-foreground mt-0.5">{stat.value}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default Profile;
