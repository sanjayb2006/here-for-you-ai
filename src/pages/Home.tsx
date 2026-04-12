import { Link } from "react-router-dom";
import { MessageCircle, TrendingUp, Info, LogIn, LogOut, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import WeeklyReportCard from "@/components/home/WeeklyReportCard";
import PersonalInsightCard from "@/components/home/PersonalInsightCard";
import AnimatedBackground from "@/components/AnimatedBackground";

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const Home = () => {
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out successfully");
  };

  return (
    <div className="min-h-screen relative flex flex-col items-center justify-center p-6 bg-background page-enter">
      <AnimatedBackground />
      <div className="relative z-10 max-w-2xl w-full space-y-8 text-center">
        <p className="text-muted-foreground text-lg animate-in fade-in duration-700">
          {getGreeting()} {user ? "👋" : "✨"}
        </p>

        <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4 duration-1000">
          <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary via-primary-glow to-secondary bg-clip-text text-transparent text-glow">
            Wah
          </h1>
          <p className="text-xl text-foreground/70">
            Your Mindspace Companion 🌿
          </p>
        </div>

        {user && (
          <div className="max-w-md mx-auto space-y-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
            <PersonalInsightCard />
            <WeeklyReportCard />
          </div>
        )}

        <div className="grid gap-4 max-w-md mx-auto pt-2 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <Link to="/chat" className="w-full">
            <div className="float-card group bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-5 flex items-center gap-4 text-left cursor-pointer">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-lg">
                <MessageCircle className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">Start Chatting</h3>
                <p className="text-sm text-muted-foreground">Talk to your AI companion anytime</p>
              </div>
            </div>
          </Link>

          <Link to="/mood" className="w-full">
            <div className="float-card group bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-5 flex items-center gap-4 text-left cursor-pointer">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center shadow-lg">
                <TrendingUp className="h-6 w-6 text-accent-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">Mood Tracker</h3>
                <p className="text-sm text-muted-foreground">Track how you feel, see your patterns</p>
              </div>
            </div>
          </Link>

          <Link to="/recovery" className="w-full">
            <div className="float-card group bg-card/60 backdrop-blur-sm border border-border/50 rounded-2xl p-5 flex items-center gap-4 text-left cursor-pointer">
              <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500/80 to-red-500/80 flex items-center justify-center shadow-lg">
                <Shield className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">Recovery</h3>
                <p className="text-sm text-muted-foreground">Overcome your habits, one day at a time</p>
              </div>
            </div>
          </Link>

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
              className="text-muted-foreground hover:text-destructive transition-all"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </Button>
          ) : (
            <Link to="/auth">
              <Button variant="ghost" className="text-muted-foreground hover:text-primary transition-all">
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
