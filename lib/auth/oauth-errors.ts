/** Map Supabase / OAuth errors to actionable copy for login & signup */
export function mapOAuthErrorMessage(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('provider is not enabled') || m.includes('unsupported provider')) {
    return 'Google/Microsoft sign-in is not enabled in Supabase yet. Enable the provider in Supabase → Authentication → Providers.'
  }
  if (m.includes('invalid redirect') || m.includes('redirect') || m.includes('callback')) {
    return 'OAuth redirect URL mismatch. Add your deployed https://YOUR_SITE/auth/callback in Supabase → Authentication → URL Configuration.'
  }
  return message
}
