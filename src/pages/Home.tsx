import { SupportLink } from "@/components/Support";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, TrendingUp, Info, LogIn, LogOut, Shield, User, BookOpen, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import WeeklyReportCard from "@/components/home/WeeklyReportCard";
import PersonalInsightCard from "@/components/home/PersonalInsightCard";
import AnimatedBackground from "@/components/AnimatedBackground";
import OnboardingFlow from "@/components/onboarding/OnboardingFlow";
import DailyReminderBanner from "@/components/home/DailyReminderBanner";

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const Home = () => {
  const { user, signOut } = useAuth();
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  const userId = user?.id;
  useEffect(() => {
    if (!userId) {
      setCheckingOnboarding(false);
      return;
    }
    // Only show onboarding when the lookup succeeds. Keep private tools available on errors.
    supabase
      .from("user_onboarding")
      .select("completed")
      .eq("user_id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (!error && !data?.completed) {
          setShowOnboarding(true);
        }
        setCheckingOnboarding(false);
      });
  }, [userId]);

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
  };

  if (user && checkingOnboarding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        <SupportLink />
      </div>
    );
  }

  if (user && showOnboarding) {
    return <OnboardingFlow onComplete={() => setShowOnboarding(false)} />;
  }

  const navCards = [
    { to: "/chat", icon: MessageCircle, gradient: "from-primary to-secondary", title: "Start Chatting", desc: "Talk to your AI companion anytime" },
    { to: "/mood", icon: TrendingUp, gradient: "from-accent to-primary", title: "Mood Tracker", desc: "Track how you feel, see your patterns" },
    { to: "/recovery", icon: Shield, gradient: "from-orange-500/80 to-red-500/80", title: "Recovery", desc: "Overcome your habits, one day at a time" },
    { to: "/journal", icon: BookOpen, gradient: "from-emerald-500/80 to-teal-500/80", title: "Journal", desc: "Write freely in your private space" },
    { to: "/breathing", icon: Wind, gradient: "from-sky-500/80 to-blue-500/80", title: "Breathing", desc: "Calm your mind with guided exercises" },
  ];

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-background page-enter">
      <AnimatedBackground />

      {/* Profile icon */}
      {user && (
        <Link to="/profile" className="absolute top-5 right-5 z-20">
          <div className="w-10 h-10 rounded-full bg-card/70 backdrop-blur-sm border border-border/50 flex items-center justify-center hover:bg-card transition-colors shadow-md">
            <User className="h-5 w-5 text-muted-foreground" />
          </div>
        </Link>
      )}

      <div className="relative z-10 max-w-2xl w-full space-y-8 text-center">
        <p className="text-muted-foreground text-lg animate-in fade-in duration-700">
          {getGreeting()} {user ? "👋" : "✨"}
        </p>

        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary via-primary-glow to-secondary bg-clip-text text-transparent text-glow">
            Wah
          </h1>
          <SupportLink />
          <p className="text-xl text-foreground/70">
            Your Mindspace Companion 🌿
          </p>
        </div>

        {user && (
          <div className="max-w-md mx-auto space-y-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
            <DailyReminderBanner />
            <PersonalInsightCard />
            <WeeklyReportCard />
          </div>
        )}

        <div className="grid gap-4 max-w-md mx-auto pt-2 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          {navCards.map((card) => (
            <Link key={card.to} to={card.to} className="w-full">
              <div className="float-card group bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-5 flex items-center gap-4 text-left cursor-pointer">
                <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-lg`}>
                  <card.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">{card.title}</h3>
                  <p className="text-sm text-muted-foreground">{card.desc}</p>
                </div>
              </div>
            </Link>
          ))}

          <Link to="/about" className="w-full">
            <div className="flex items-center justify-center gap-2 py-3 text-muted-foreground hover:text-primary transition-colors text-sm">
              <Info className="h-4 w-4" />
              About Wah
            </div>
          </Link>

          {user ? (
            <Button
              variant="ghost"
              onClick={handleSignOut}
              className="text-muted-foreground hover:text-destructive transition-all active:scale-[0.97]"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          ) : (
            <Link to="/auth">
              <Button variant="ghost" className="text-muted-foreground hover:text-primary transition-all active:scale-[0.97]">
                <LogIn className="mr-2 h-4 w-4" />
                Sign In
              </Button>
            </Link>
          )}
        </div>

        <footer className="pt-8 text-xs text-muted-foreground/60">
          Wah – We Are Here © 2025
        </footer>
      </div>
    </div>
  );
};

export default Home;
