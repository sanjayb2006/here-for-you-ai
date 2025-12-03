-- Create moods table for tracking daily mood entries
CREATE TABLE public.moods (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users ON DELETE CASCADE,
  mood_value INTEGER NOT NULL CHECK (mood_value >= 1 AND mood_value <= 5),
  mood_emoji TEXT NOT NULL,
  mood_label TEXT NOT NULL,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for faster queries by user and date
CREATE INDEX idx_moods_user_id ON public.moods(user_id);
CREATE INDEX idx_moods_created_at ON public.moods(created_at DESC);

-- Enable Row Level Security
ALTER TABLE public.moods ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own moods
CREATE POLICY "Users can view their own moods" 
ON public.moods 
FOR SELECT 
USING (auth.uid() = user_id);

-- Policy: Users can insert their own moods
CREATE POLICY "Users can insert their own moods" 
ON public.moods 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own moods
CREATE POLICY "Users can delete their own moods" 
ON public.moods 
FOR DELETE 
USING (auth.uid() = user_id);