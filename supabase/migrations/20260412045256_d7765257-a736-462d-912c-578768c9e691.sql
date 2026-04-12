
CREATE TABLE public.custom_recovery_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  description TEXT NOT NULL,
  ai_plan TEXT,
  addiction_label TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.custom_recovery_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own custom plans" ON public.custom_recovery_plans FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own custom plans" ON public.custom_recovery_plans FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own custom plans" ON public.custom_recovery_plans FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own custom plans" ON public.custom_recovery_plans FOR DELETE USING (auth.uid() = user_id);

CREATE TRIGGER update_custom_recovery_plans_updated_at
BEFORE UPDATE ON public.custom_recovery_plans
FOR EACH ROW
EXECUTE FUNCTION public.update_recovery_updated_at();
