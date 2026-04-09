import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { cvPremiumModel } from '@/lib/anthropic-models'
import { buildScreeningPrompt } from '@/lib/prompts/cv-screen'
import { requireAnthropicKey } from '@/lib/server-env'
import type { CVData } from '@/lib/cv-store'

export const maxDuration = 120
export const runtime = 'nodejs'

const ANTHROPIC_TIMEOUT_MS = 90_000

function jsonErr(message: string, status: number, code: string) {
  return Response.json({ error: message, code }, { status })
}

function extractJsonObject(raw: string): string {
  const stripped = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()
  try {
    JSON.parse(stripped)
    return stripped
  } catch {
    const start = stripped.indexOf('{')
    const end = stripped.lastIndexOf('}')
    if (start >= 0 && end > start) {
      return stripped.slice(start, end + 1)
    }
    return stripped
  }
}

export async function POST(req: NextRequest) {
  const t0 = Date.now()

  const missingKey = requireAnthropicKey()
  if (missingKey) return missingKey

  let cvData: CVData
  try {
    cvData = await req.json()
  } catch {
    return jsonErr('Invalid request body.', 400, 'SCREEN_CV_BAD_BODY')
  }

  if (!cvData?.name && !cvData?.experiences?.length) {
    return jsonErr('No CV data provided.', 400, 'SCREEN_CV_EMPTY')
  }

  const prompt = buildScreeningPrompt(cvData)

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
    timeout: ANTHROPIC_TIMEOUT_MS,
    maxRetries: 0,
  })

  try {
    const message = await anthropic.messages.create({
      model: cvPremiumModel(),
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''
    const cleaned = extractJsonObject(raw)

    let parsed: Record<string, unknown>
    try {
      parsed = JSON.parse(cleaned)
    } catch {
      return jsonErr('AI returned invalid screening data. Try again.', 422, 'SCREEN_CV_JSON_INVALID')
    }

    // Separate experience/project enrichments from screening fields
    const experienceEnrichments = Array.isArray(parsed.experiences) ? parsed.experiences : []
    const projectEnrichments = Array.isArray(parsed.projects) ? parsed.projects : []

    // Remove experience/project arrays from the screening object itself
    const { experiences: _e, projects: _p, ...screening } = parsed

    console.log(JSON.stringify({
      scope: 'screen-cv',
      event: 'success',
      duration_ms: Date.now() - t0,
    }))

    return Response.json({
      screening,
      experienceEnrichments,
      projectEnrichments,
    })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err)
    const lower = message.toLowerCase()
    const status = (err as { status?: number } | null)?.status

    if (lower.includes('timeout') || lower.includes('timed out') || lower.includes('abort')) {
      return jsonErr('Screening analysis timed out. Try again.', 504, 'SCREEN_CV_TIMEOUT')
    }
    if (status === 401 || lower.includes('authentication_error') || lower.includes('invalid x-api-key')) {
      return jsonErr('Screening unavailable due to server configuration.', 503, 'SCREEN_CV_AUTH')
    }
    if (status === 429 || lower.includes('rate_limit')) {
      return jsonErr('AI service is busy. Please wait a moment and try again.', 503, 'SCREEN_CV_RATE_LIMIT')
    }

    console.error(JSON.stringify({
      scope: 'screen-cv',
      event: 'error',
      message: message.slice(0, 300),
      duration_ms: Date.now() - t0,
    }))

    return jsonErr('Failed to generate screening memo. Try again.', 500, 'SCREEN_CV_SERVER')
  }
}
