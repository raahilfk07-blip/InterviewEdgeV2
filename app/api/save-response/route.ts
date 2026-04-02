import { NextRequest } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { saveResponseBodySchema } from '@/lib/schemas/api'
import { requireSupabasePublicEnv } from '@/lib/server-env'

export async function POST(req: NextRequest) {
  try {
    const envErr = requireSupabasePublicEnv()
    if (envErr) return envErr

    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Not authenticated', code: 'NOT_AUTHENTICATED' }, { status: 401 })
    }

    let json: unknown
    try {
      json = await req.json()
    } catch {
      return Response.json({ error: 'Invalid JSON body', code: 'INVALID_BODY' }, { status: 400 })
    }
    const parsed = saveResponseBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json(
        { error: 'Invalid request body', code: 'INVALID_BODY', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const body = parsed.data

    const row: Record<string, unknown> = {
      user_id: user.id,
      question_id: body.questionId,
      question_text: body.questionText,
      question_type: body.questionType,
      question_category: body.questionCategory,
      transcript: body.transcript,
      video_key: body.videoKey ?? null,
      duration: body.duration,
      eye_contact_percent: body.eyeContactPercent,
      overall_score: body.overallScore,
      content_score: body.contentScore,
      structure_score: body.structureScore,
      communication_score: body.communicationScore,
      analysis: body.analysis ?? null,
      filler_count: body.fillerCount ?? null,
      words_per_minute: body.wordsPerMinute ?? null,
      is_mock: body.isMock,
      mock_session_id: body.mockSessionId ?? null,
      source: body.source,
    }
    if (body.id) row.id = body.id

    const { error } = await supabase.from('responses').insert(row as never)

    if (error) {
      console.error('Save response error:', error)
      return Response.json({ saved: false, reason: error.message }, { status: 500 })
    }

    const { error: rpcError } = await supabase.rpc('increment_usage', { user_uuid: user.id })
    if (rpcError) {
      console.error('increment_usage failed after insert (response still saved):', rpcError)
      return Response.json({ saved: true, usageIncrementFailed: true })
    }

    return Response.json({ saved: true })
  } catch (err) {
    console.error('Save response error:', err)
    return Response.json({ saved: false, reason: 'server_error' }, { status: 500 })
  }
}
