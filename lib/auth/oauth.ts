import type { SupabaseClient } from '@supabase/supabase-js'

export type OAuthProvider = 'google' | 'azure'

/**
 * Public site URL for OAuth redirects (must match Supabase “Site URL” / redirect allow-list).
 * Set in production (e.g. Netlify): NEXT_PUBLIC_SITE_URL=https://yourdomain.netlify.app
 * Without it, the browser falls back to `window.location.origin` (fine for localhost).
 */
export function getOAuthRedirectBase(): string {
  if (typeof window !== 'undefined') {
    return window.location.origin
  }
  const env = process.env.NEXT_PUBLIC_SITE_URL
  if (env) return env.replace(/\/$/, '')
  return ''
}

export function getAuthCallbackUrl(nextPath = '/dashboard'): string {
  const base = getOAuthRedirectBase()
  const next = nextPath.startsWith('/') ? nextPath : `/${nextPath}`
  const qs = `?next=${encodeURIComponent(next)}`
  return `${base}/auth/callback${qs}`
}

/**
 * Google or Microsoft (Azure AD). Enable both in Supabase → Authentication → Providers.
 * Microsoft uses the `azure` provider (Entra ID).
 */
export async function startOAuthSignIn(
  supabase: SupabaseClient,
  provider: OAuthProvider,
  options?: { next?: string }
) {
  const next = options?.next ?? '/dashboard'
  const redirectTo = getAuthCallbackUrl(next)

  return supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo,
      ...(provider === 'google' && {
        queryParams: { prompt: 'select_account' },
      }),
      ...(provider === 'azure' && {
        scopes: 'email openid profile',
      }),
    },
  })
}
