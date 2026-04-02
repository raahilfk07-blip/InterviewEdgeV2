import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

/**
 * OAuth / magic-link return: exchanges ?code= for session cookies on the redirect response.
 *
 * Supabase Dashboard → Authentication → URL Configuration → Redirect URLs must include:
 *   http://localhost:3000/auth/callback
 *   https://YOUR_PRODUCTION_DOMAIN/auth/callback
 *
 * Enable providers: Authentication → Providers → Google, Azure (Microsoft).
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const nextRaw = url.searchParams.get('next') ?? '/dashboard'
  const next = nextRaw.startsWith('/') && !nextRaw.startsWith('//') ? nextRaw : '/dashboard'
  const origin = url.origin

  const errorRedirect = (msg: string) =>
    NextResponse.redirect(`${origin}/auth/login?error=${encodeURIComponent(msg)}`)

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()) {
    return errorRedirect('Server is missing Supabase configuration (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY).')
  }

  if (!code) {
    const desc = url.searchParams.get('error_description') || url.searchParams.get('error') || 'missing_code'
    return errorRedirect(desc)
  }

  let response = NextResponse.redirect(`${origin}${next}`)

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options)
          })
        },
      },
    }
  )

  const { error } = await supabase.auth.exchangeCodeForSession(code)

  if (error) {
    return errorRedirect(error.message)
  }

  return response
}
