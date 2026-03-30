import { NextRequest } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { getDownloadUrl } from '@/lib/r2'
import { videoUrlBodySchema } from '@/lib/schemas/api'

export async function POST(req: NextRequest) {
  try {
    const supabase = await createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const json = await req.json()
    const parsed = videoUrlBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid request body', details: parsed.error.flatten().fieldErrors }, { status: 400 })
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
