import { useState, useEffect } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Moon, Sunrise, ArrowLeft } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AnimatedBackground from "@/components/AnimatedBackground";

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const navigate = useNavigate();
  const { session, loading: authLoading } = useAuth();

  // Clear password when switching modes
  useEffect(() => {
    setPassword("");
    setErrors({});
  }, [isLogin]);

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

  const validate = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};
    if (!email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }
    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          if (error.message.includes("Invalid login credentials")) {
            // Could be wrong password or non-existent email
            toast.error(
              <span>
                Incorrect email or password.{" "}
                <button
                  onClick={() => { setIsLogin(false); toast.dismiss(); }}
                  className="underline font-semibold text-primary"
                >
                  Sign up instead?
                </button>
              </span>
            );
          } else {
            toast.error(error.message);
          }
          return;
        }
        toast.success("Welcome back! 💜");
        navigate("/");
      } else {
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        // Supabase returns a user with identities=[] when email already exists (and email confirmations are on)
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          toast.error(
            <span>
              An account with this email already exists.{" "}
              <button
                onClick={() => { setIsLogin(true); toast.dismiss(); }}
                className="underline font-semibold text-primary"
              >
                Sign in instead
              </button>
            </span>
          );
          return;
        }
        toast.success("Check your email to confirm your account! 📧");
      }
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const motivationalQuote = isLogin
    ? "Every day is a chance to feel a little better 🌙"
    : "Your journey to a healthier mind starts here 🌱";

  return (
    <div className={`min-h-screen relative flex items-center justify-center p-6 bg-background transition-all duration-500 ${isLogin ? '' : ''}`}>
      <AnimatedBackground />

      {/* Back button */}
      <button
        onClick={() => navigate("/")}
        className="absolute top-6 left-6 z-20 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <div className="relative z-10 w-full max-w-md space-y-6 page-enter">
        {/* Icon */}
        <div className="flex justify-center">
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shadow-xl transition-all duration-500 ${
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
        <div className="text-center space-y-1 transition-all duration-500">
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
                    onChange={(e) => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: undefined })); }}
                    className="border-border/50 bg-background/50"
                  />
                </div>
                {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="input-glow rounded-lg">
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: undefined })); }}
                    className="border-border/50 bg-background/50"
                  />
                </div>
                {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
              </div>
              <Button
                type="submit"
                className={`w-full font-semibold transition-all duration-500 ${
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
        <p className="text-center text-sm text-muted-foreground/70 italic transition-all duration-500">
          {motivationalQuote}
        </p>
      </div>
    </div>
  );
};

export default Auth;
