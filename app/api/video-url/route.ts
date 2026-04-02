import { NextRequest } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { getDownloadUrl } from '@/lib/r2'
import { videoUrlBodySchema } from '@/lib/schemas/api'
import { requireR2Storage, requireSupabasePublicEnv } from '@/lib/server-env'
import { jsonError } from '@/lib/api-response'

export async function POST(req: NextRequest) {
  try {
    const envErr = requireSupabasePublicEnv() ?? requireR2Storage()
    if (envErr) return envErr

    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 })
    }

    let json: unknown
    try {
      json = await req.json()
    } catch {
      return jsonError('Invalid JSON body', 400, 'INVALID_BODY')
    }
    const parsed = videoUrlBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid request body', code: 'INVALID_BODY', details: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const { videoKey } = parsed.data

    // Security: ensure the video belongs to this user
    if (!videoKey.startsWith(`recordings/${user.id}/`)) {
      return Response.json({ error: 'Forbidden' }, { status: 403 })
    }

    const url = await getDownloadUrl(videoKey)
    return Response.json({ url })
  } catch (err) {
    console.error('Video URL error:', err)
    return Response.json({ error: 'Failed to generate video URL' }, { status: 500 })
  }
}
