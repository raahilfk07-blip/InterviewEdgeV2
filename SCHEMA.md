# Interview Standard — Database Schema

Last updated: April 2026
Database: Supabase (PostgreSQL)
Project: Interview Standard

## Tables

### 1. `profiles`

Extends Supabase `auth.users` with application-specific fields. Auto-created on signup via the `on_user_created` trigger.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | uuid | NO | — | Primary key. References `auth.users(id)` ON DELETE CASCADE. |
| email | text | YES | NULL | User email (copied from auth on signup). |
| name | text | YES | NULL | Display name (from OAuth metadata or email prefix). |
| plan | text | YES | 'free' | User plan. CHECK: `'free'`, `'pro'`, `'season_pass'`. |
| monthly_usage | integer | YES | 0 | Number of analysis calls this billing month. |
| monthly_usage_reset_at | timestamptz | YES | now() | When the monthly usage counter was last reset. |
| updated_at | timestamptz | YES | now() | Last profile update timestamp. |

**Indexes:**
- PRIMARY KEY on `id`

**RLS Policies:**
- SELECT own: `auth.uid() = id`
- UPDATE own: `auth.uid() = id`
- INSERT own: `auth.uid() = id`

---

### 2. `responses`

Stores every interview practice session result (both single-question and mock).

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | Primary key. Client can supply a UUID via the request body. |
| user_id | uuid | NO | — | References `profiles(id)` ON DELETE CASCADE. |
| question_id | text | NO | — | Question ID from the question bank (e.g. `'IB_T_001'`). |
| question_text | text | NO | — | Full question text at time of recording (denormalised for history display). |
| question_type | text | NO | — | Interview type: `'IB'`, `'PE'`, `'AM'`, `'HF'`, `'Consulting'`. |
| question_category | text | NO | — | Category: `'Technical'`, `'Behavioural'`, `'Fit'`, `'Commercial'`, `'Case'`, `'Deal'`. |
| transcript | text | YES | NULL | Whisper transcription of the spoken answer. NULL if transcription failed. |
| video_key | text | YES | NULL | Cloudflare R2 object key (e.g. `recordings/{userId}/{responseId}.webm`). NULL if upload skipped. |
| duration | integer | YES | NULL | Recording duration in seconds. |
| eye_contact_percent | integer | YES | NULL | Estimated eye contact % from MediaPipe gaze tracking (0-100). |
| overall_score | numeric(3,1) | YES | NULL | Weighted overall score (content*0.45 + structure*0.30 + communication*0.25), 0-10. |
| content_score | integer | YES | NULL | Content score from Claude analysis, 0-10. |
| structure_score | integer | YES | NULL | Structure score from Claude analysis, 0-10. |
| communication_score | integer | YES | NULL | Communication score from Claude analysis, 0-10. |
| analysis | jsonb | YES | NULL | Full Claude analysis JSON (scores, strengths, improvements, timestamped feedback, etc.). |
| filler_count | integer | YES | 0 | Total filler word count detected in transcript. |
| words_per_minute | integer | YES | NULL | Speaking pace. |
| is_mock | boolean | YES | false | Whether this response is part of a multi-question mock interview. |
| mock_session_id | uuid | YES | NULL | Groups responses from the same mock session. |
| source | text | YES | 'question_bank' | Where the question came from. CHECK: `'question_bank'`, `'cv'`, `'drill'`, `'firm_pack'`. |
| created_at | timestamptz | YES | now() | When the response was recorded. |

**Indexes:**
- PRIMARY KEY on `id`
- `idx_responses_user_id` on `(user_id)`
- `idx_responses_user_created` on `(user_id, created_at DESC)` — most common query pattern
- `idx_responses_mock_session` on `(mock_session_id)` WHERE `mock_session_id IS NOT NULL`

**RLS Policy:**
- ALL own: `auth.uid() = user_id`

---

### 3. `cv_data`

Stores parsed CV data for each user. One row per user (upsert on conflict of `user_id`).

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | Primary key. |
| user_id | uuid | NO | — | References `profiles(id)` ON DELETE CASCADE. UNIQUE constraint. |
| name | text | YES | NULL | Candidate name extracted from CV. |
| university | text | YES | NULL | University name. |
| degree | text | YES | NULL | Degree title. |
| graduation_year | text | YES | NULL | Expected or actual graduation year. |
| experiences | jsonb | YES | '[]'::jsonb | Array of work experiences (role, company, dates, bullets, skills, type). |
| skills | text[] | YES | '{}' | Array of identified skills. |
| interests | text[] | YES | '{}' | Array of interests/hobbies. |
| languages | text[] | YES | '{}' | Array of languages spoken. |
| profile_json | jsonb | YES | '{}'::jsonb | Extended parsed data: projects, screening memos, education details, parse quality. |
| uploaded_at | timestamptz | YES | now() | When the CV was uploaded. |

**Indexes:**
- PRIMARY KEY on `id`
- UNIQUE on `user_id`

**RLS Policy:**
- ALL own: `auth.uid() = user_id`

---

### 4. `streaks`

Tracks daily practice streaks per user. Auto-created on signup via the `on_user_created` trigger.

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| user_id | uuid | NO | — | Primary key. References `profiles(id)` ON DELETE CASCADE. |
| current_streak | integer | YES | 0 | Current consecutive days practised. |
| longest_streak | integer | YES | 0 | All-time longest streak. |
| last_practice_date | date | YES | NULL | Last date the user practised (YYYY-MM-DD). |
| total_days_practised | integer | YES | 0 | Total unique days with at least one practice session. |
| practice_history | date[] | YES | '{}' | Array of practice dates for calendar display. |
| updated_at | timestamptz | YES | now() | Last update timestamp. |

**Indexes:**
- PRIMARY KEY on `user_id`

**RLS Policy:**
- ALL own: `auth.uid() = user_id`

---

### 5. `drill_results`

Stores results of targeted drill sessions (weak spot practice).

| Column | Type | Nullable | Default | Description |
|--------|------|----------|---------|-------------|
| id | uuid | NO | gen_random_uuid() | Primary key. |
| user_id | uuid | NO | — | References `profiles(id)` ON DELETE CASCADE. |
| weak_spot | text | NO | — | The dimension being drilled (e.g. `'content'`, `'structure'`). |
| questions_completed | integer | YES | NULL | Number of questions completed in this drill. |
| avg_score | numeric(3,1) | YES | NULL | Average score across drill questions. |
| previous_avg | numeric(3,1) | YES | NULL | Average score before this drill (for delta). |
| improvement | numeric(3,1) | YES | NULL | Score delta (avg_score - previous_avg). |
| completed_at | timestamptz | YES | now() | When the drill was completed. |

**Indexes:**
- PRIMARY KEY on `id`

**RLS Policy:**
- ALL own: `auth.uid() = user_id`

---

## RPC Functions

### `increment_usage(user_uuid uuid)`

Called after each response is saved. Increments `monthly_usage` in `profiles`. Validates that the caller matches the target user.

```sql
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
```

---

## Triggers

### `on_user_created`

Fires AFTER INSERT on `auth.users`. Calls `handle_new_user()` which:
1. Inserts a row into `profiles` with id, email, and name (from OAuth metadata or email prefix).
2. Inserts a row into `streaks` with the new `user_id`.

```sql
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
```

---

## Auth

Authentication is handled by Supabase Auth with two OAuth providers:
- **Google** (primary)
- **Microsoft Azure AD** (secondary)

No email/password authentication is configured.

OAuth callback URL: `{NEXT_PUBLIC_SITE_URL}/auth/callback`

---

## Storage

Video recordings are stored in **Cloudflare R2**, not Supabase Storage.

- Bucket: `interview-sim-videos`
- Key pattern: `recordings/{userId}/{responseId}.webm`
- Access: presigned URLs (PUT 5 min, GET 1 hr)

---

## JSONB Structures

### `responses.analysis`

Full Claude analysis result. See `lib/schemas/api.ts` (`analysisResultSchema`) for the Zod definition.

Key fields: `contentScore`, `structureScore`, `communicationScore`, `overallScore`, `strengths[]`, `improvements[]`, `fillerWords{}`, `keyPointsCovered[]`, `keyPointsMissed[]`, `timestampedFeedback[]`, `summary`, `modelComparison`, `coachNote`, `nextFocusArea`, `answerClassification`, `interviewerJudgement`.

### `cv_data.profile_json`

Extended CV data beyond the flat columns. See `lib/cv-store.ts` for full type definitions.

```
{
  projects: CVProject[]
  screening: CVScreening | null
  education: CVEducation[]
  parseQuality: CVParseQuality | null
}
```

### `cv_data.experiences`

Array of work experience objects. See `CVExperience` in `lib/cv-store.ts`.

```
[
  {
    id, company, role, type, startDate, endDate,
    bullets[], skills[], interviewable,
    experienceSignal, bulletInsights[]
  }
]
```
