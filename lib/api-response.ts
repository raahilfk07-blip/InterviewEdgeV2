import { NextResponse } from 'next/server'

/** Stable codes for clients and support — not secrets */
export type ApiErrorCode =
  | 'MISSING_ENV'
  | 'MISSING_OPENAI'
  | 'MISSING_ANTHROPIC'
  | 'MISSING_SUPABASE'
  | 'STORAGE_NOT_CONFIGURED'
  | 'INVALID_BODY'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'PAYLOAD_TOO_LARGE'
  | 'UPSTREAM_ERROR'
  | 'SERVER_ERROR'

export function jsonError(
  message: string,
  status: number,
  code?: ApiErrorCode
): NextResponse {
  return NextResponse.json(code ? { error: message, code } : { error: message }, { status })
}
