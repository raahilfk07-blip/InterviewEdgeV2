import { NextRequest } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { drillResultBodySchema } from '@/lib/schemas/api'
import { requireSupabasePublicEnv } from '@/lib/server-env'
import { jsonError } from '@/lib/api-response'

export async function POST(req: NextRequest) {
  try {
    const envErr = requireSupabasePublicEnv()
    if (envErr) return envErr

    const supabase = await createServerSupabase()
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return Response.json({ error: 'Not authenticated', code: 'NOT_AUTHENTICATED' }, { status: 401 })
    }

    let json: unknown
    try {
      json = await req.json()
    } catch {
      return jsonError('Invalid JSON body', 400, 'INVALID_BODY')
    }
    const parsed = drillResultBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json(
        { error: 'Invalid body', code: 'INVALID_BODY', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const b = parsed.data
    const { error } = await supabase.from('drill_results').insert({
      user_id: user.id,
      weak_spot: b.weakSpot,
      questions_completed: b.questionsCompleted,
      avg_score: b.avgScore,
      previous_avg: b.previousAvg,
      improvement: b.improvement,
    })

    if (error) {
      console.error('drill_results insert:', error)
      return Response.json({ saved: false }, { status: 500 })
    }

    return Response.json({ saved: true })
  } catch (err) {
    console.error('drill-result POST:', err)
    return Response.json({ saved: false }, { status: 500 })
  }
}
