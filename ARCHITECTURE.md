# AI Finance Interview Simulator — Architecture

## System Overview

```
Browser (Next.js Client)
├── Interview Setup Page       → Question selection UI
├── Session Page               → Video recording + eye tracking
│   ├── MediaRecorder API      → Captures video+audio
│   └── MediaPipe Face Mesh    → Iris-based camera gaze (TF.js, client-side)
└── Feedback Page              → Analysis dashboard

Next.js API Routes (Server)
├── /api/transcribe            → OpenAI Whisper (speech → text)
└── /api/analyze               → Anthropic Claude (text → structured feedback)

External Services
├── OpenAI Whisper API         → Speech-to-text
└── Anthropic Claude API       → Interview content analysis
```

## Technology Stack

| Layer | Choice | Reason |
|-------|--------|--------|
| Frontend + Routing | Next.js 15 (App Router) | Full-stack, API routes built-in |
| Styling | Tailwind CSS | Rapid UI, consistent design tokens |
| Video Recording | MediaRecorder API (browser-native) | No library needed |
| Eye Tracking | MediaPipe Face Mesh + iris (`@tensorflow-models/face-landmarks-detection`) | True iris-in-eye gaze vs screen; TF Hub weights |
| Speech-to-Text | OpenAI Whisper-1 | Best accuracy, accepts webm/mp4 directly |
| AI Analysis | Anthropic Claude Sonnet 4.6 | Superior reasoning for nuanced feedback |
| State (MVP) | In-memory module store + localStorage | Simple, no DB needed for MVP |
| Icons | Lucide React | Clean, consistent icon set |

## Data Flow

```
1. User selects question (type, category, difficulty)
   └── Random question selected from lib/questions.ts

2. Session Page mounts
   ├── Camera/mic permissions requested
   ├── MediaPipe Face Mesh (iris) loads from TensorFlow Hub on first use
   └── Phase state machine initialised: idle

3. Interview recording
   ├── PREP phase: 30s countdown, read question
   ├── RECORDING phase:
   │   ├── MediaRecorder collects 1s video chunks
   │   ├── Iris gaze sampled ~4–5×/s: iris centers vs eyelid contours
   │   │   └── EMA-smoothed; “looking” = irises centered in both eyes + low head yaw
   │   └── Real-time eye contact badge shown on video
   └── STOP → Blob assembled from chunks

4. Processing pipeline
   ├── Blob → FormData → POST /api/transcribe
   │   └── OpenAI Whisper → {transcript}
   ├── {question, transcript, duration, keyPoints} → POST /api/analyze
   │   └── Claude Sonnet → {AnalysisResult JSON}
   └── Results stored in sessionStore (module) + localStorage

5. Feedback page
   ├── Reads from sessionStore.getResponse()
   ├── Video replay from Object URL (blob)
   └── Renders scores, transcript, eye contact, model answer
```

## Eye Contact Detection Algorithm

See `docs/EYE_TRACKING.md` for the product spec. Implementation: `hooks/useEyeContact.ts` + `lib/eye-tracking/iris-gaze.ts`.

```
Every ~220ms during recording (video mode, staticImageMode: false):
  1. estimateFaces() with refineLandmarks → 478 points (iris indices 468, 473)
  2. If no face → isLooking = false

  3. For each eye, build a 2D box from MediaPipe eyelid contours
  4. Normalize iris center within that box → vertical & horizontal ∈ [0,1]
  5. EMA-smooth metrics; require both eyes in band + similar + low yaw vs face box

  6. eyeContactPercent = lookingFrames / totalFrames × 100

Target: ≥ 80% (HireVue-style guidance)
```

## Database Schema (Phase 2 — Supabase)

```sql
-- Users
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email       TEXT UNIQUE NOT NULL,
  full_name   TEXT,
  tier        TEXT DEFAULT 'free' CHECK (tier IN ('free', 'pro')),
  created_at  TIMESTAMPTZ DEFAULT now()
);

-- Saved responses
CREATE TABLE responses (
  id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id              UUID REFERENCES users(id) ON DELETE CASCADE,
  question_id          TEXT NOT NULL,
  question_text        TEXT NOT NULL,
  interview_type       TEXT NOT NULL,
  question_category    TEXT NOT NULL,
  transcript           TEXT,
  video_url            TEXT,    -- S3/R2 key
  duration_seconds     INTEGER,
  eye_contact_percent  INTEGER,
  content_score        NUMERIC(4,1),
  structure_score      NUMERIC(4,1),
  communication_score  NUMERIC(4,1),
  overall_score        NUMERIC(4,1),
  analysis_json        JSONB,   -- Full AnalysisResult
  created_at           TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX responses_user_id_idx ON responses(user_id);
CREATE INDEX responses_created_at_idx ON responses(created_at DESC);
```

## MVP Scope vs Phases

### Phase 1 (MVP — this codebase)
- [x] Video recording via MediaRecorder API
- [x] Real-time eye contact tracking (face-api.js)
- [x] Speech-to-text via Whisper API
- [x] Content analysis via Claude API
- [x] 40+ question bank (IB, PE, AM, HF, Consulting)
- [x] Feedback dashboard (scores, transcript, model answer, filler words)
- [x] In-memory session store

### Phase 2
- [ ] Supabase auth + PostgreSQL
- [ ] Cloudflare R2 / S3 video storage
- [ ] Progress tracking dashboard
- [ ] Full mock interview mode (5–8 questions, no breaks)
- [ ] Rapid fire mode (30s each)
- [ ] Stripe payments integration

### Phase 3
- [ ] Pitch/tone analysis (librosa / Deepgram)
- [ ] Firm-specific question sets (GS, JPM, KKR, Blackstone)
- [ ] Peer benchmarking (anonymised)
- [ ] Mobile app (React Native)

## Quick Start

```bash
# 1. Clone and install
npm install

# 2. Download eye tracking models (~2MB)
npm run setup

# 3. Set up environment variables
cp .env.local.example .env.local
# Add OPENAI_API_KEY and ANTHROPIC_API_KEY

# 4. Run development server
npm run dev
```

Open http://localhost:3000
