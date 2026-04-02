-- Existing projects: add profile_json; harden increment_usage RPC (caller must match auth.uid())

ALTER TABLE public.cv_data ADD COLUMN IF NOT EXISTS profile_json JSONB DEFAULT '{}'::jsonb;

CREATE OR REPLACE FUNCTION public.increment_usage(user_uuid UUID)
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
