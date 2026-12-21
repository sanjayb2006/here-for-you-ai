import { SupportLink } from "@/components/Support";
import { useState, useEffect, useRef, useMemo } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, Moon, Sunrise, ArrowLeft, Eye, EyeOff, Check } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import AnimatedBackground from "@/components/AnimatedBackground";

const getPasswordStrength = (pw: string): { label: string; color: string; width: string } => {
  if (!pw) return { label: "", color: "", width: "0%" };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: "Weak", color: "bg-destructive", width: "33%" };
  if (score <= 3) return { label: "Medium", color: "bg-yellow-500", width: "66%" };
  return { label: "Strong", color: "bg-green-500", width: "100%" };
};

const Auth = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const navigate = useNavigate();
  const { session, loading: authLoading } = useAuth();
  const emailRef = useRef<HTMLInputElement>(null);

  const isValidEmail = useMemo(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email), [email]);
  const passwordStrength = useMemo(() => getPasswordStrength(password), [password]);

  // Clear password & errors when switching modes; refocus email
  useEffect(() => {
    setPassword("");
    setShowPassword(false);
    setErrors({});
    setTimeout(() => emailRef.current?.focus(), 100);
  }, [isLogin]);

  // Auto-focus email on mount
  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <SupportLink />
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
    } else if (!isValidEmail) {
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
            setLoading(false);
            toast.error(
              <span>
                Incorrect password. Please try again.{" "}
                <button
                  onClick={() => { setIsLogin(false); toast.dismiss(); }}
                  className="underline font-semibold text-primary"
                >
                  Sign up instead?
                </button>
              </span>
            );
          } else {
            setLoading(false);
            toast.error("Something went wrong. Please check your connection and try again.");
          }
          return;
        }
        toast.success("Welcome back 🌙 Good to see you again");
        setTimeout(() => navigate("/"), 2000);
        return; // keep loading state until redirect — don't hit finally
      } else {
        const { error, data } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) {
          setLoading(false);
          if (error.message.includes("fetch") || error.message.includes("network")) {
            toast.error("Something went wrong. Please check your connection and try again.");
          } else {
            toast.error(error.message);
          }
          return;
        }
        if (data.user && data.user.identities && data.user.identities.length === 0) {
          setLoading(false);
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
        toast.success("Welcome to WAH 🌱 Check your email to confirm your account!");
        setLoading(false);
      }
    } catch {
      toast.error("Something went wrong. Please check your connection and try again.");
      setLoading(false);
    }
  };

  const motivationalQuote = isLogin
    ? "Every day is a chance to feel a little better 🌙"
    : "Your journey to a healthier mind starts here 🌱";

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 bg-background transition-all duration-500">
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
          <SupportLink />
          <p className="text-muted-foreground">
            {isLogin ? "Your mindspace is waiting" : "Create your WAH account"}
          </p>
        </div>

        <Card className="bg-card/70 backdrop-blur-sm border-border/50 shadow-xl">
          <CardHeader className="pb-0" />
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <div className="input-glow rounded-lg relative">
                  <Input
                    ref={emailRef}
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrors(prev => ({ ...prev, email: undefined })); }}
                    className="border-border/50 bg-background/50 h-11 pr-9"
                  />
                  {email && isValidEmail && (
                    <Check className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                  )}
                </div>
                {errors.email && <p className="text-xs text-destructive font-medium">{errors.email}</p>}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="input-glow rounded-lg relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setErrors(prev => ({ ...prev, password: undefined })); }}
                    className="border-border/50 bg-background/50 h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                    tabIndex={-1}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && <p className="text-xs text-destructive font-medium">{errors.password}</p>}

                {/* Password strength indicator (Sign Up only) */}
                {!isLogin && password && (
                  <div className="space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${passwordStrength.color}`}
                        style={{ width: passwordStrength.width }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Password strength: <span className="font-medium">{passwordStrength.label}</span>
                    </p>
                  </div>
                )}

                {/* Forgot password (Sign In only) */}
                {isLogin && (
                  <button
                    type="button"
                    onClick={() => toast.info("Password reset coming soon 🔒")}
                    className="text-xs text-muted-foreground hover:text-primary transition-colors"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>

              <Button
                type="submit"
                className={`w-full h-11 font-semibold transition-all duration-500 active:scale-[0.98] ${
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
