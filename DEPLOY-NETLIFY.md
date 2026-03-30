# Deploy on Netlify (short version)

## If the build failed with “publish directory cannot be the same as the base directory”

That happens when Netlify’s **Publish directory** is set to `.` or the repo root. The Next.js plugin does not allow that.

**Do this:**

1. Netlify → your site → **Site configuration** → **Build & deploy**.
2. Under **Build settings**, click **Configure** (or **Edit settings**).
3. **Publish directory** — **delete the whole value**. Leave the field **blank**.
4. **Base directory** — leave **blank** (unless your Next app lives in a subfolder like `apps/web`).
5. **Build command** — should be `npm run build` (or leave default; `netlify.toml` sets it).
6. Save, then **Deploys** → **Trigger deploy** → **Clear cache and deploy site**.

You do not need to type a publish path for Next.js — the `@netlify/plugin-nextjs` in this repo handles output.

---

## After the build works

**Environment variables** (same menu area → **Environment variables**):

| Variable | What to paste |
|----------|----------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → anon public key |
| `NEXT_PUBLIC_SITE_URL` | Your site, e.g. `https://yoursite.netlify.app` (no `/` at the end) |
| `OPENAI_API_KEY` | For transcription |
| `ANTHROPIC_API_KEY` | For scoring |

Redeploy after saving variables.

**Supabase login (production):**

- **Authentication** → **URL Configuration** → **Site URL** = your Netlify URL.
- **Redirect URLs** — add:
  - `http://localhost:3000/auth/callback`
  - `https://yoursite.netlify.app/auth/callback`

**Google login:** In Google Cloud OAuth, **redirect URI** must be Supabase’s `https://xxxxx.supabase.co/auth/v1/callback` (copy from Supabase → Providers → Google), **not** your Netlify URL.

---

## One-page checklist

1. Clear **Publish directory** in Netlify → redeploy.  
2. Add env vars → redeploy.  
3. Set Supabase **Site URL** + **Redirect URLs**.  
4. Optional: enable Google/Azure in Supabase + their consoles.

That’s it.
