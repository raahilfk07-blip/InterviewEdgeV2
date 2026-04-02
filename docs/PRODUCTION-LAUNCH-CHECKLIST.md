# Interview Standard — Production Launch Checklist

Use this for a **staged preview deployment** first, then production rollout.

---

## 1) Environment Variables

Set these in Netlify: **Site configuration → Environment variables**.

### Required (core app)

| Variable | Required for | Notes |
|---|---|---|
| `OPENAI_API_KEY` | `/api/transcribe` | Whisper speech-to-text |
| `ANTHROPIC_API_KEY` | `/api/analyze`, `/api/parse-cv`, `/api/generate-cv-questions` | Claude analysis/CV flows |
| `NEXT_PUBLIC_SUPABASE_URL` | auth + DB clients | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | auth + DB clients | Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | privileged server paths | Server-side only secret |
| `NEXT_PUBLIC_SITE_URL` | OAuth/callback consistency | Canonical deployed URL, no trailing slash |

### Optional (feature flags / quality)

| Variable | Used by | Notes |
|---|---|---|
| `ANTHROPIC_ANALYSIS_MODEL` | `/api/analyze` | Optional model override |
| `ELEVENLABS_API_KEY` | `/api/tts` | If missing, app should fall back to browser TTS |
| `ELEVENLABS_VOICE_ID` | `/api/tts` | Optional custom voice |
| `R2_ENDPOINT` | `/api/upload-video`, `/api/video-url` | Cloudflare R2 endpoint |
| `R2_ACCESS_KEY_ID` | R2 signed URLs | Required for cloud video upload |
| `R2_SECRET_ACCESS_KEY` | R2 signed URLs | Required for cloud video upload |
| `R2_BUCKET_NAME` | R2 object storage | Required for cloud video upload |
| `R2_ACCOUNT_ID` | operational reference | Helpful for ops/docs |

> After updating env vars, trigger a fresh deploy.

---

## 2) Netlify Build Setup

1. Netlify → **Site configuration** → **Build & deploy**.
2. **Base directory**: leave blank (unless app is in subfolder).
3. **Publish directory**: leave blank for Next.js plugin flow.
4. **Build command**: `npm run build`.
5. Trigger **Clear cache and deploy site** after major env/config updates.

---

## 3) Supabase Auth + OAuth Setup

### Supabase URL config

Supabase Dashboard → **Authentication → URL Configuration**:

- **Site URL**: `https://<your-prod-domain>`
- **Redirect URLs** (must include all active environments):
  - `http://localhost:3000/auth/callback`
  - `https://<preview-domain>/auth/callback`
  - `https://<prod-domain>/auth/callback`

### Supabase providers

Supabase Dashboard → **Authentication → Providers**:

- Enable **Google**
- Enable **Azure (Microsoft)** if you want Microsoft sign-in enabled

### Google OAuth console

- Configure OAuth app in Google Cloud
- Redirect URI must be Supabase callback:
  - `https://<project-ref>.supabase.co/auth/v1/callback`

### Microsoft Entra (Azure AD)

- Configure app registration
- Redirect URI must be Supabase callback:
  - `https://<project-ref>.supabase.co/auth/v1/callback`
- Ensure scopes/permissions include: `openid profile email`

---

## 4) Cloudflare R2 Setup (Video Uploads)

1. Create/select R2 bucket.
2. Set all `R2_*` vars in Netlify (above).
3. Configure bucket CORS:
   - Methods: `PUT`, `GET`, `HEAD`
   - Origins: local + preview + prod app URLs
   - Headers: include `Content-Type`
4. Validate signed URL uploads from authenticated session only.

---

## 5) Branding / Metadata / Icons

Confirm the deployed app serves:

- `app/icon.png`
- `app/apple-icon.png`
- `public/favicon.png`
- `public/apple-touch-icon.png`

Check browser tab icon in Chrome and Safari on preview/prod.

---

## 6) Exact Staged QA Flow (Preview Deployment)

Run this in order:

1. **Landing + shell**
   - Load `/`
   - Verify navbar renders and no runtime red-screen.
   - Verify tab icon/favicon appears.

2. **Auth baseline**
   - Email signup/login works.
   - Logout works.

3. **Google OAuth**
   - Start from login page.
   - Complete OAuth round-trip.
   - Confirm redirect returns to app and session exists.

4. **Microsoft OAuth** (if enabled)
   - Repeat same round-trip checks.

5. **Interview single-question flow**
   - `/interview` setup works.
   - Camera/mic permission prompt works.
   - Record answer, transcribe, analyze, navigate to feedback.

6. **Mock interview flow**
   - `/mock` setup works.
   - Complete full mock sequence.
   - Results page renders with no crashes.

7. **CV flow**
   - Upload PDF and parse successfully.
   - Generate CV questions.
   - Handle invalid file type gracefully.

8. **TTS behavior**
   - Verify ElevenLabs voice when configured.
   - Temporarily unset ElevenLabs key in preview env and verify graceful fallback behavior.

9. **Feedback + persistence**
   - Feedback page loads after interview.
   - Save-response and sync-streak endpoints behave correctly for signed-in user.

10. **Dashboard data integrity**
    - History appears.
    - Stats/trends render without errors.

11. **R2 upload/video URL checks** (if enabled)
    - Signed-in interview stores video key.
    - Signed URL retrieval works for owner.
    - Signed-out flow degrades gracefully.

12. **Negative path sanity**
    - Remove one required env var in preview, redeploy, verify user-facing error is clear and route fails gracefully (no confusing stack traces).

---

## 7) Go/No-Go Gate

Promote preview to production only if all are true:

- [ ] Build succeeds (`npm run build`) with no type errors
- [ ] Required env vars set in host
- [ ] OAuth provider redirects confirmed end-to-end
- [ ] Interview and mock flows succeed
- [ ] CV parse + question generation succeed
- [ ] Feedback + dashboard persistence validated
- [ ] R2 uploads validated (or intentionally disabled with graceful UX)
- [ ] Chrome + Safari smoke checks pass

---

## 8) Known External Dependencies (Not Solvable in Code Alone)

- API key validity/quotas: OpenAI, Anthropic, ElevenLabs
- Supabase project config and provider enablement
- Google/Microsoft app-console setup
- R2 bucket policy/CORS correctness
- Browser camera/mic permissions on real user devices

