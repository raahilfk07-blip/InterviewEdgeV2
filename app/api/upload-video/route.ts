import { NextRequest } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { getUploadUrl, generateVideoKey } from '@/lib/r2'
import { uploadVideoBodySchema } from '@/lib/schemas/api'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const json = await req.json()
    const parsed = uploadVideoBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid request body', details: parsed.error.flatten().fieldErrors }, { status: 400 })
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
