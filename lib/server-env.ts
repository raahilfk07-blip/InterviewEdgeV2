import { jsonError } from '@/lib/api-response'
import type { NextResponse } from 'next/server'

export function requireOpenAIKey(): NextResponse | null {
  if (!process.env.OPENAI_API_KEY?.trim()) {
    return jsonError(
      'Speech transcription is not configured on the server (OPENAI_API_KEY).',
      503,
      'MISSING_OPENAI'
    )
  }
  return null
}

export function requireAnthropicKey(): NextResponse | null {
  if (!process.env.ANTHROPIC_API_KEY?.trim()) {
    return jsonError(
      'AI analysis is not configured on the server (ANTHROPIC_API_KEY).',
      503,
      'MISSING_ANTHROPIC'
    )
  }
  return null
}

export function requireSupabasePublicEnv(): NextResponse | null {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()) {
    return jsonError(
      'Authentication database is not configured (NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY).',
      503,
      'MISSING_SUPABASE'
    )
  }
  return null
}

export function isR2Configured(): boolean {
  return !!(
    process.env.R2_ENDPOINT?.trim() &&
    process.env.R2_ACCESS_KEY_ID?.trim() &&
    process.env.R2_SECRET_ACCESS_KEY?.trim() &&
    process.env.R2_BUCKET_NAME?.trim()
  )
}

export function requireR2Storage(): NextResponse | null {
  if (!isR2Configured()) {
    return jsonError(
      'Video cloud storage is not configured (R2_* environment variables). Upload is disabled until configured.',
      503,
      'STORAGE_NOT_CONFIGURED'
    )
  }
  return null
}
