import { NextRequest } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { requireSupabasePublicEnv } from '@/lib/server-env'

export async function POST(req: NextRequest) {
  try {
    const envErr = requireSupabasePublicEnv()
    if (envErr) return envErr

    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return Response.json({ error: 'Not authenticated', code: 'NOT_AUTHENTICATED' }, { status: 401 })

    const today = new Date().toISOString().split('T')[0]

    const { data: streak } = await supabase
      .from('streaks')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!streak) return Response.json({ synced: false })

    // Already recorded today
    if (streak.last_practice_date === today) {
      return Response.json({ synced: true, streak: streak.current_streak })
    }

    const yesterday = new Date(Date.now() - 86_400_000).toISOString().split('T')[0]
    const newStreak = streak.last_practice_date === yesterday ? streak.current_streak + 1 : 1

    const history: string[] = streak.practice_history || []
    if (!history.includes(today)) history.push(today)

    const { error } = await supabase
      .from('streaks')
      .update({
        current_streak: newStreak,
        longest_streak: Math.max(newStreak, streak.longest_streak || 0),
        last_practice_date: today,
        total_days_practised: history.length,
        practice_history: history,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)

    if (error) console.error('Streak sync error:', error)

    return Response.json({ synced: !error, streak: newStreak })
  } catch (err) {
    console.error('Streak sync error:', err)
    return Response.json({ synced: false }, { status: 500 })
  }
}
