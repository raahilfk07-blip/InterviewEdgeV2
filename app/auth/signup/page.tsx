'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Loader2, AlertCircle, CheckCircle2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { startOAuthSignIn } from '@/lib/auth/oauth'
import { mapOAuthErrorMessage } from '@/lib/auth/oauth-errors'
import { BrandLogo } from '@/components/BrandLogo'

function SignupForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState<'google' | 'azure' | null>(null)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setLoading(true)
    setError('')

    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name, name } },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setDone(true)
    }
  }

  async function handleOAuth(provider: 'google' | 'azure') {
    setOauthLoading(provider)
    setError('')

    const supabase = createClient()
    const { error } = await startOAuthSignIn(supabase, provider, { next: '/dashboard' })

    if (error) {
      setError(mapOAuthErrorMessage(error.message))
      setOauthLoading(null)
    }
  }

  const oauthBusy = oauthLoading !== null

  if (done) {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-foreground bg-card shadow-pop">
            <CheckCircle2 className="h-8 w-8 text-steel" />
          </div>
          <h2 className="font-heading mb-2 text-xl font-extrabold text-foreground">Check your email</h2>
          <p className="text-sm text-slate-700">
            We sent a confirmation link to <span className="font-semibold text-foreground">{email}</span>. Open it to
            activate your account.
          </p>
          <Link
            href="/auth/login"
            className="btn-pop mt-6 inline-block rounded-full border-2 border-foreground bg-accent px-6 py-2.5 text-sm font-heading font-bold text-accent-fg shadow-pop"
          >
            Back to sign in
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-background px-4">
      <div className="w-full max-w-sm">
        <div className="mx-auto rounded-xl border-2 border-foreground bg-card p-8 shadow-pop">
          <div className="mb-8 text-center">
            <div className="mb-4 flex justify-center">
              <BrandLogo />
            </div>
            <h1 className="font-heading text-2xl font-extrabold text-foreground">Create account</h1>
            <p className="mt-1 text-sm text-muted-fg">One account per candidate - your Interview Standard progress syncs securely</p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border-2 border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={() => handleOAuth('google')}
            disabled={oauthBusy || loading}
            className="btn-pop mb-3 flex w-full items-center justify-center gap-3 rounded-full border-2 border-foreground bg-card px-4 py-3 text-sm font-heading font-semibold text-foreground shadow-pop transition disabled:opacity-50"
          >
            {oauthLoading === 'google' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            Continue with Google
          </button>

          <button
            type="button"
            onClick={() => handleOAuth('azure')}
            disabled={oauthBusy || loading}
            className="btn-pop mb-4 flex w-full items-center justify-center gap-3 rounded-full border-2 border-foreground bg-card px-4 py-3 text-sm font-heading font-semibold text-foreground shadow-pop transition disabled:opacity-50"
          >
            {oauthLoading === 'azure' ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden>
                <path fill="#f25022" d="M1 1h10v10H1z" />
                <path fill="#00a4ef" d="M13 1h10v10H13z" />
                <path fill="#7fba00" d="M1 13h10v10H1z" />
                <path fill="#ffb900" d="M13 13h10v10H13z" />
              </svg>
            )}
            Continue with Microsoft
          </button>

          <div className="relative mb-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-card px-3 text-muted-fg">or</span>
            </div>
          </div>

          <form onSubmit={handleSignup} className="flex flex-col gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-heading font-semibold uppercase tracking-wider text-muted-fg">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoComplete="name"
                placeholder="Your name"
                className="w-full rounded-lg border-2 border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-fg/60 outline-none focus:border-steel focus:shadow-pop-steel"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-heading font-semibold uppercase tracking-wider text-muted-fg">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                placeholder="you@school.edu"
                className="w-full rounded-lg border-2 border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-fg/60 outline-none focus:border-steel focus:shadow-pop-steel"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-heading font-semibold uppercase tracking-wider text-muted-fg">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Min. 8 characters"
                className="w-full rounded-lg border-2 border-border bg-card px-4 py-2.5 text-sm text-foreground placeholder:text-muted-fg/60 outline-none focus:border-steel focus:shadow-pop-steel"
              />
            </div>
            <button
              type="submit"
              disabled={loading || oauthBusy}
              className="btn-pop mt-1 flex items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent py-2.5 font-heading text-sm font-bold text-accent-fg shadow-pop transition hover:bg-accent/80 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create account
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-fg">
            Already have an account?{' '}
            <Link href="/auth/login" className="font-semibold text-accent hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function SignupPage() {
  return <SignupForm />
}
