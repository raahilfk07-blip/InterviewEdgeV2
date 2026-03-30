import { createClient } from '@/lib/supabase/client'

const FREE_LIMIT = 5

export async function checkUsageLimit(): Promise<{
  allowed: boolean
  used: number
  limit: number
  plan: string
}> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    const key = `ie_anon_usage_${new Date().toISOString().slice(0, 7)}`
    const used = parseInt(localStorage.getItem(key) || '0', 10)
    return { allowed: used < FREE_LIMIT, used, limit: FREE_LIMIT, plan: 'free' }
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('plan, monthly_usage, monthly_usage_reset_at')
    .eq('id', user.id)
    .single()

  if (!profile) return { allowed: true, used: 0, limit: FREE_LIMIT, plan: 'free' }

  if (profile.plan === 'pro' || profile.plan === 'season_pass') {
    return { allowed: true, used: profile.monthly_usage, limit: Infinity, plan: profile.plan }
  }

  // Reset counter on new month
  const resetDate = new Date(profile.monthly_usage_reset_at)
  const now = new Date()
  if (now.getMonth() !== resetDate.getMonth() || now.getFullYear() !== resetDate.getFullYear()) {
    await supabase
      .from('profiles')
      .update({ monthly_usage: 0, monthly_usage_reset_at: now.toISOString() })
      .eq('id', user.id)
    return { allowed: true, used: 0, limit: FREE_LIMIT, plan: 'free' }
  }

  return {
    allowed: profile.monthly_usage < FREE_LIMIT,
    used: profile.monthly_usage,
    limit: FREE_LIMIT,
    plan: 'free',
  }
}

export function incrementAnonUsage(): void {
  const key = `ie_anon_usage_${new Date().toISOString().slice(0, 7)}`
  const used = parseInt(localStorage.getItem(key) || '0', 10)
  localStorage.setItem(key, String(used + 1))
}
