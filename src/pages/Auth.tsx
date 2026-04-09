import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Moon, Sunrise } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AnimatedBackground from "@/components/AnimatedBackground";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { session, loading: authLoading } = useAuth();

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (session) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Welcome back! 💜");
        navigate("/");
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("Check your email to confirm your account! 📧");
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const motivationalQuotes = isLogin
    ? "Take a deep breath. You're exactly where you need to be. 🌙"
    : "Every journey begins with a single step. You've already taken yours. 🌱";

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 bg-background page-enter">
      <AnimatedBackground />
      <div className="relative z-10 w-full max-w-md space-y-6">
        {/* Icon */}
        <div className="flex justify-center">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl ${
            isLogin
              ? 'bg-gradient-to-br from-secondary to-primary'
              : 'bg-gradient-to-br from-accent to-primary'
          }`}>
            {isLogin ? (
              <Moon className="h-8 w-8 text-primary-foreground" />
            ) : (
              <Sunrise className="h-8 w-8 text-accent-foreground" />
            )}
          </div>
        </div>

        {/* Header text */}
        <div className="text-center space-y-1">
          <h1 className="text-3xl font-bold text-foreground">
            {isLogin ? "Welcome back" : "You're not alone"}
          </h1>
          <p className="text-muted-foreground">
            {isLogin ? "Your mindspace is waiting" : "Let's build your safe space"}
          </p>
        </div>

        <Card className="bg-card/70 backdrop-blur-sm border-border/50 shadow-xl">
          <CardHeader className="pb-0" />
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="input-glow rounded-lg">
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="border-border/50 bg-background/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="input-glow rounded-lg">
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="border-border/50 bg-background/50"
                  />
                </div>
              </div>
              <Button
                type="submit"
                className={`w-full font-semibold ${
                  isLogin
                    ? 'bg-gradient-to-r from-secondary to-primary hover:opacity-90'
                    : 'bg-gradient-to-r from-accent to-primary hover:opacity-90'
                }`}
                disabled={loading}
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLogin ? "Sign In" : "Sign Up"}
              </Button>
            </form>
            <div className="mt-4 text-center">
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-sm text-muted-foreground hover:text-primary transition-colors"
              >
                {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Motivational line */}
        <p className="text-center text-sm text-muted-foreground/70 italic">
          {motivationalQuotes}
        </p>
      </div>
    </div>
  );
};

export default Auth;
