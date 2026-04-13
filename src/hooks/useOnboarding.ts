import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

interface OnboardingData {
  current_feeling: string | null;
  primary_need: string | null;
  chosen_persona: string | null;
  completed: boolean;
}

export const useOnboarding = () => {
  const { user } = useAuth();
  const [onboarding, setOnboarding] = useState<OnboardingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setOnboarding(null);
      setLoading(false);
      return;
    }

    const fetch = async () => {
      const { data } = await supabase
        .from("user_onboarding")
        .select("current_feeling, primary_need, chosen_persona, completed")
        .eq("user_id", user.id)
        .maybeSingle();

      setOnboarding(data as OnboardingData | null);
      setLoading(false);
    };

    fetch();
  }, [user]);

  const needsOnboarding = !loading && user && (!onboarding || !onboarding.completed);

  return { onboarding, loading, needsOnboarding };
};
