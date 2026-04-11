
-- Recovery programs table
CREATE TABLE public.recovery_programs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  addiction_type TEXT NOT NULL CHECK (addiction_type IN ('gambling', 'social_media', 'pornography', 'substances')),
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  streak_count INTEGER NOT NULL DEFAULT 0,
  longest_streak INTEGER NOT NULL DEFAULT 0,
  current_week INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT true,
  last_checkin_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, addiction_type)
);

ALTER TABLE public.recovery_programs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own programs" ON public.recovery_programs FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own programs" ON public.recovery_programs FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own programs" ON public.recovery_programs FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own programs" ON public.recovery_programs FOR DELETE USING (auth.uid() = user_id);

-- Recovery check-ins table
CREATE TABLE public.recovery_checkins (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  program_id UUID NOT NULL REFERENCES public.recovery_programs(id) ON DELETE CASCADE,
  feeling TEXT NOT NULL CHECK (feeling IN ('struggling', 'holding_on', 'feeling_strong')),
  ai_response TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.recovery_checkins ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own checkins" ON public.recovery_checkins FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own checkins" ON public.recovery_checkins FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Trigger journal table
CREATE TABLE public.recovery_triggers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  program_id UUID NOT NULL REFERENCES public.recovery_programs(id) ON DELETE CASCADE,
  trigger_text TEXT NOT NULL,
  context TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.recovery_triggers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own triggers" ON public.recovery_triggers FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own triggers" ON public.recovery_triggers FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Recovery chat sessions
CREATE TABLE public.recovery_chat_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  addiction_type TEXT NOT NULL CHECK (addiction_type IN ('gambling', 'social_media', 'pornography', 'substances')),
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.recovery_chat_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own recovery sessions" ON public.recovery_chat_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can create their own recovery sessions" ON public.recovery_chat_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own recovery sessions" ON public.recovery_chat_sessions FOR UPDATE USING (auth.uid() = user_id);

-- Recovery messages
CREATE TABLE public.recovery_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES public.recovery_chat_sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.recovery_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their recovery messages" ON public.recovery_messages FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.recovery_chat_sessions WHERE id = recovery_messages.session_id AND user_id = auth.uid())
);
CREATE POLICY "Users can insert their recovery messages" ON public.recovery_messages FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM public.recovery_chat_sessions WHERE id = recovery_messages.session_id AND user_id = auth.uid())
);

-- Updated_at trigger for recovery_programs
CREATE OR REPLACE FUNCTION public.update_recovery_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_recovery_programs_updated_at
  BEFORE UPDATE ON public.recovery_programs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_recovery_updated_at();
