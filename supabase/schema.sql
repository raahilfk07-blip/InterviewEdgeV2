-- Interview Standard — Complete Database Schema
-- Run this against a fresh Supabase project to recreate all tables.
-- Requires: Supabase Auth enabled with Google and Microsoft providers.

-- ════════════════════════════════════════════════════════════════════
-- 1. PROFILES
-- ════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text,
  name text,
  plan text DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'season_pass')),
  monthly_usage integer DEFAULT 0,
  monthly_usage_reset_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ════════════════════════════════════════════════════════════════════
-- 2. RESPONSES
-- ════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id text NOT NULL,
  question_text text NOT NULL,
  question_type text NOT NULL,
  question_category text NOT NULL,
  transcript text,
  video_key text,
  duration integer,
  eye_contact_percent integer,
  overall_score numeric(3,1),
  content_score integer,
  structure_score integer,
  communication_score integer,
  analysis jsonb,
  filler_count integer DEFAULT 0,
  words_per_minute integer,
  is_mock boolean DEFAULT false,
  mock_session_id uuid,
  source text DEFAULT 'question_bank' CHECK (source IN ('question_bank', 'cv', 'drill', 'firm_pack')),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_responses_user_id
  ON public.responses (user_id);

CREATE INDEX IF NOT EXISTS idx_responses_user_created
  ON public.responses (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_responses_mock_session
  ON public.responses (mock_session_id)
  WHERE mock_session_id IS NOT NULL;

ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own responses"
  ON public.responses FOR ALL
  USING (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════════
-- 3. CV_DATA
-- ════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.cv_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name text,
  university text,
  degree text,
  graduation_year text,
  experiences jsonb DEFAULT '[]'::jsonb,
  skills text[] DEFAULT '{}',
  interests text[] DEFAULT '{}',
  languages text[] DEFAULT '{}',
  profile_json jsonb DEFAULT '{}'::jsonb,
  uploaded_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.cv_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own CV"
  ON public.cv_data FOR ALL
  USING (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════════
-- 4. STREAKS
-- ════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.streaks (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  current_streak integer DEFAULT 0,
  longest_streak integer DEFAULT 0,
  last_practice_date date,
  total_days_practised integer DEFAULT 0,
  practice_history date[] DEFAULT '{}',
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own streak"
  ON public.streaks FOR ALL
  USING (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════════
-- 5. DRILL_RESULTS
-- ════════════════════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS public.drill_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  weak_spot text NOT NULL,
  questions_completed integer,
  avg_score numeric(3,1),
  previous_avg numeric(3,1),
  improvement numeric(3,1),
  completed_at timestamptz DEFAULT now()
);

ALTER TABLE public.drill_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own drills"
  ON public.drill_results FOR ALL
  USING (auth.uid() = user_id);

-- ════════════════════════════════════════════════════════════════════
-- 6. TRIGGERS — Auto-create profile + streak on signup
-- ════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'name',
      NEW.raw_user_meta_data->>'full_name',
      split_part(NEW.email, '@', 1)
    )
  );
  INSERT INTO public.streaks (user_id) VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ════════════════════════════════════════════════════════════════════
-- 7. RPC FUNCTIONS
-- ════════════════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.increment_usage(user_uuid uuid)
RETURNS VOID AS $$
BEGIN
  IF auth.uid() IS NULL OR user_uuid IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  UPDATE public.profiles
  SET monthly_usage = monthly_usage + 1,
      updated_at = now()
  WHERE id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
