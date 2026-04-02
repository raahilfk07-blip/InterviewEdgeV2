import { NextRequest } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { cvDataUpsertSchema } from '@/lib/schemas/api'
import { requireSupabasePublicEnv } from '@/lib/server-env'
import { normalizeCVData, type CVData } from '@/lib/cv-store'
import { jsonError } from '@/lib/api-response'

function rowToCVData(row: {
  name: string | null
  university: string | null
  degree: string | null
  graduation_year: string | null
  experiences: unknown
  skills: string[] | null
  interests: string[] | null
  languages: string[] | null
  uploaded_at: string | null
  profile_json: unknown
}): CVData {
  const extra = (row.profile_json && typeof row.profile_json === 'object'
    ? row.profile_json
    : {}) as Partial<CVData>
  return normalizeCVData({
    name: row.name ?? extra.name ?? '',
    university: row.university ?? extra.university ?? null,
    degree: row.degree ?? extra.degree ?? null,
    graduationYear: row.graduation_year ?? extra.graduationYear ?? null,
    screening: extra.screening ?? null,
    parseQuality: extra.parseQuality ?? null,
    education: extra.education ?? [],
    experiences: Array.isArray(row.experiences)
      ? (row.experiences as CVData['experiences'])
      : (extra.experiences ?? []),
    projects: extra.projects ?? [],
    skills: row.skills ?? extra.skills ?? [],
    interests: row.interests ?? extra.interests ?? [],
    languages: row.languages ?? extra.languages ?? [],
    uploadedAt: row.uploaded_at ?? extra.uploadedAt ?? new Date().toISOString(),
  })
}

export async function GET() {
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

    const { data, error } = await supabase.from('cv_data').select('*').eq('user_id', user.id).maybeSingle()

    if (error) {
      console.error('cv_data GET:', error)
      return Response.json({ error: 'Failed to load CV' }, { status: 500 })
    }
    if (!data) {
      return Response.json({ cv: null })
    }

    return Response.json({ cv: rowToCVData(data) })
  } catch (err) {
    console.error('cv-data GET:', err)
    return Response.json({ error: 'Server error' }, { status: 500 })
  }
}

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
    const parsed = cvDataUpsertSchema.safeParse(json)
    if (!parsed.success) {
      return Response.json(
        { error: 'Invalid CV payload', code: 'INVALID_BODY', details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const body = normalizeCVData(parsed.data as unknown)

    const profile_json = {
      projects: body.projects,
      screening: body.screening,
      education: body.education,
      parseQuality: body.parseQuality,
    }

    const { error } = await supabase.from('cv_data').upsert(
      {
        user_id: user.id,
        name: body.name,
        university: body.university,
        degree: body.degree,
        graduation_year: body.graduationYear,
        experiences: body.experiences as unknown,
        skills: body.skills,
        interests: body.interests,
        languages: body.languages,
        profile_json,
        uploaded_at: body.uploadedAt,
      },
      { onConflict: 'user_id' }
    )

    if (error) {
      console.error('cv_data upsert:', error)
      return Response.json({ error: 'Failed to save CV', saved: false }, { status: 500 })
    }

    return Response.json({ saved: true })
  } catch (err) {
    console.error('cv-data POST:', err)
    return Response.json({ error: 'Server error', saved: false }, { status: 500 })
  }
}

export async function DELETE() {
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

    const { error } = await supabase.from('cv_data').delete().eq('user_id', user.id)
    if (error) {
      console.error('cv_data DELETE:', error)
      return Response.json({ deleted: false }, { status: 500 })
    }

    return Response.json({ deleted: true })
  } catch (err) {
    console.error('cv-data DELETE:', err)
    return Response.json({ deleted: false }, { status: 500 })
  }
}
