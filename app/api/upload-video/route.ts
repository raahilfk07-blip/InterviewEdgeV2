import { NextRequest } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { getUploadUrl, generateVideoKey } from '@/lib/r2'
import { uploadVideoBodySchema } from '@/lib/schemas/api'
import { requireR2Storage, requireSupabasePublicEnv } from '@/lib/server-env'
import { jsonError } from '@/lib/api-response'

export async function POST(req: NextRequest) {
  try {
    const envErr = requireSupabasePublicEnv() ?? requireR2Storage()
    if (envErr) return envErr

    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json(
        {
          error: 'Sign in to get a presigned upload URL. Without a session, videos are not sent to R2.',
          code: 'NOT_AUTHENTICATED',
        },
        { status: 401 }
      )
    }

    let json: unknown
    try {
      json = await req.json()
    } catch {
      return jsonError('Invalid JSON body', 400, 'INVALID_BODY')
    }
    const parsed = uploadVideoBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid request body', code: 'INVALID_BODY', details: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const { responseId, contentType } = parsed.data

    const key = generateVideoKey(user.id, responseId)
    const uploadUrl = await getUploadUrl(key, contentType || 'video/webm')

    return Response.json({ uploadUrl, videoKey: key })
  } catch (err) {
    console.error('Upload URL error:', err)
    return Response.json({ error: 'Failed to generate upload URL' }, { status: 500 })
  }
}
