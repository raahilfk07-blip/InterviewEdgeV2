-- ══════════════════════════════════════════════════════════════════════
-- INTERVIEW SIMULATOR — DATABASE SCHEMA
-- Run this in Supabase Dashboard → SQL Editor → New Query
-- ══════════════════════════════════════════════════════════════════════

-- User profiles (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT,
  name TEXT,
  plan TEXT DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'season_pass')),
  monthly_usage INTEGER DEFAULT 0,
  monthly_usage_reset_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CV data
CREATE TABLE public.cv_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT,
  university TEXT,
  degree TEXT,
  graduation_year TEXT,
  experiences JSONB DEFAULT '[]'::jsonb,
  skills TEXT[] DEFAULT '{}',
  interests TEXT[] DEFAULT '{}',
  languages TEXT[] DEFAULT '{}',
  uploaded_at TIMESTAMPTZ DEFAULT NOW(),
  /** Projects, screening, education — full structure beyond flat columns */
  profile_json JSONB DEFAULT '{}'::jsonb,
  UNIQUE(user_id)
);

-- Practice responses
CREATE TABLE public.responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL,
  question_text TEXT NOT NULL,
  question_type TEXT NOT NULL,
  question_category TEXT NOT NULL,
  transcript TEXT,
  video_key TEXT,
  duration INTEGER,
  eye_contact_percent INTEGER,
  overall_score NUMERIC(3,1),
  content_score INTEGER,
  structure_score INTEGER,
  communication_score INTEGER,
  analysis JSONB,
  filler_count INTEGER DEFAULT 0,
  words_per_minute INTEGER,
  is_mock BOOLEAN DEFAULT FALSE,
  mock_session_id UUID,
  source TEXT DEFAULT 'question_bank' CHECK (source IN ('question_bank', 'cv', 'drill', 'firm_pack')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Streak tracking
CREATE TABLE public.streaks (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  current_streak INTEGER DEFAULT 0,
  longest_streak INTEGER DEFAULT 0,
  last_practice_date DATE,
  total_days_practised INTEGER DEFAULT 0,
  practice_history DATE[] DEFAULT '{}',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Drill results
CREATE TABLE public.drill_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  weak_spot TEXT NOT NULL,
  questions_completed INTEGER,
  avg_score NUMERIC(3,1),
  previous_avg NUMERIC(3,1),
  improvement NUMERIC(3,1),
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_responses_user_id ON public.responses(user_id);
CREATE INDEX idx_responses_user_created ON public.responses(user_id, created_at DESC);
CREATE INDEX idx_responses_mock_session ON public.responses(mock_session_id) WHERE mock_session_id IS NOT NULL;

-- ── Row Level Security ───────────────────────────────────────────────

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cv_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drill_results ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can manage own CV" ON public.cv_data FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own responses" ON public.responses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own streak" ON public.streaks FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own drills" ON public.drill_results FOR ALL USING (auth.uid() = user_id);

-- ── Auto-create profile on signup ────────────────────────────────────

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

-- ── Usage counter RPC ────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION increment_usage(user_uuid UUID)
RETURNS VOID AS $$
BEGIN
  IF auth.uid() IS NULL OR user_uuid IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'not authorized';
  END IF;
  UPDATE public.profiles
  SET monthly_usage = monthly_usage + 1,
      updated_at = NOW()
  WHERE id = user_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;
