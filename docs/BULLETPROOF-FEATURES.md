# Bulletproofing Interview Standard — prompt + checklist

Copy the **prompt** below into Cursor (or any coding agent) when you want a full pass over the product.

---

## Prompt (for AI / future audits)

You are hardening a Next.js 15 app (Interview Standard): finance interview simulator with camera, Whisper transcription, Claude analysis, optional ElevenLabs TTS, Supabase auth + optional R2 video, CV upload + parsing, mock + live sessions, dashboard history.

**Goals**

1. **API routes** — Every handler: validate input (zod where applicable), return consistent JSON `{ error: string, code?: string }`, correct HTTP status (400/401/403/413/503/500), never leak stack traces or secrets to the client. Check required env vars early and return 503 with a clear code (`MISSING_OPENAI`, `MISSING_ANTHROPIC`, `MISSING_SUPABASE`, `STORAGE_NOT_CONFIGURED`).
2. **Optional services** — TTS, R2 upload: if env missing, return 503 with actionable message; client must degrade gracefully (browser TTS already exists for interviews).
3. **Auth** — OAuth errors mapped to user-facing hints (provider disabled, redirect mismatch). Callback route fails safely if Supabase env missing.
4. **Middleware** — Never crash the whole site if Supabase client init fails; still serve pages.
5. **Client** — `fetchWithRetry` callers should surface `error` from JSON body; add helpers to parse non-JSON failures.
6. **UI** — `app/error.tsx` and `app/global-error.tsx` with reset link home; no blank screens on chunk errors.
7. **Security** — Preserve existing checks (e.g. video key prefix = user id); no PII in logs.

**Deliverables**: small shared modules (`lib/server-env.ts`, `lib/api-response.ts`), route updates, error boundaries, short note in this file on what was done.

---

## Manual QA checklist (you)

- [ ] Netlify: all env vars set; `NEXT_PUBLIC_SITE_URL` matches site.
- [ ] Supabase: redirect URLs include `/auth/callback` for prod + localhost.
- [ ] Google OAuth: redirect URI in Google Cloud = Supabase `.../auth/v1/callback`.
- [ ] Interview flow: deny mic → clear error; short recording → transcription handles empty.
- [ ] CV: PDF + DOCX + wrong type rejected with message.
- [ ] Dashboard: logged out shows local history; logged in loads DB when configured.

---

## Implemented in repo (maintenance)

- **`docs/BULLETPROOF-FEATURES.md`** — this prompt + QA checklist.
- **`lib/api-response.ts`** — `jsonError()` with optional `code` for clients.
- **`lib/server-env.ts`** — `requireOpenAIKey`, `requireAnthropicKey`, `requireSupabasePublicEnv`, `requireR2Storage` / `isR2Configured`.
- **`lib/auth/oauth-errors.ts`** — shared `mapOAuthErrorMessage` for login/signup.
- **`lib/api-client.ts`** — `readApiErrorMessage()` for failed responses.
- **`middleware.ts`** — skips Supabase when env missing; try/catch so middleware never crashes the site.
- **`app/error.tsx`**, **`app/global-error.tsx`** — recovery UI.
- **API routes** — env guards on transcribe, analyze, parse-cv, generate-cv-questions, upload-video, video-url, save-response, sync-streak, tts; auth callback redirects if Supabase env missing.
