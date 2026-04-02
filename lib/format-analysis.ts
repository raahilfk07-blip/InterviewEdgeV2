import type { AnalysisResult, FillerWords, TimestampedFeedback } from '@/lib/types'

/** Coerce JSONB / partial model output to finite scores (avoids NaN in UI). */
function finiteScore0to10(v: unknown): number {
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n)) return 0
  return Math.min(10, Math.max(0, n))
}

function finiteNonNegInt(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n) || n < 0) return fallback
  return Math.round(n)
}

function finiteNonNegative(v: unknown, fallback: number): number {
  const n = typeof v === 'number' ? v : Number(v)
  if (!Number.isFinite(n) || n < 0) return fallback
  return n
}

/**
 * Stable analysis object for UI and DB hydration — fills arrays/strings when older saves omit them.
 */
export function normalizeAnalysisResult(raw: unknown): AnalysisResult {
  const r = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
  const strengths = Array.isArray(r.strengths) ? (r.strengths as string[]) : []
  const improvements = Array.isArray(r.improvements) ? (r.improvements as string[]) : []
  const fillerWords: FillerWords =
    r.fillerWords && typeof r.fillerWords === 'object' && !Array.isArray(r.fillerWords)
      ? (r.fillerWords as FillerWords)
      : {}
  const keyPointsCovered = Array.isArray(r.keyPointsCovered) ? (r.keyPointsCovered as string[]) : []
  const keyPointsMissed = Array.isArray(r.keyPointsMissed) ? (r.keyPointsMissed as string[]) : []
  const timestampedFeedback = Array.isArray(r.timestampedFeedback)
    ? (r.timestampedFeedback as TimestampedFeedback[])
    : []

  return {
    ...(r as Partial<AnalysisResult>),
    contentScore: finiteScore0to10(r.contentScore),
    structureScore: finiteScore0to10(r.structureScore),
    communicationScore: finiteScore0to10(r.communicationScore),
    overallScore: finiteScore0to10(r.overallScore),
    strengths,
    improvements,
    fillerWords,
    fillerCount: finiteNonNegInt(r.fillerCount, 0),
    wordsPerMinute: finiteNonNegative(r.wordsPerMinute, 0),
    keyPointsCovered,
    keyPointsMissed,
    timestampedFeedback,
    summary: typeof r.summary === 'string' ? r.summary : '',
    modelComparison: typeof r.modelComparison === 'string' ? r.modelComparison : '',
  }
}

/** Human-readable labels for feedback UI */
export function formatAnswerClassification(c?: string | null): string {
  if (!c) return ''
  const map: Record<string, string> = {
    answered_directly: 'On brief',
    partial: 'Partial — major piece missing',
    too_vague: 'Too vague for the ask',
    too_theoretical: 'Too theoretical — light on application',
    technically_incomplete: 'Technically incomplete',
    lacked_numbers: 'Weak on numbers / quant',
    lacked_ownership: 'Weak ownership (“we” not “I”)',
    strong_underdeveloped: 'Strong idea, thin execution',
    strong_complete: 'Strong for the round',
    dodged_question: 'Did not answer the question',
  }
  return map[c] ?? c.replace(/_/g, ' ')
}
