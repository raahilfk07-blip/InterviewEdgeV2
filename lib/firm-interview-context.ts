import { FIRMS_BY_TYPE } from '@/lib/firm-questions'

/**
 * Non-factual tone overlay for analysis/interviewer prompts when a firm is selected.
 * Does not invent deals — nudges expectations and bar-setting only.
 */
export function getFirmInterviewerOverlay(
  firm: string | undefined | null,
  interviewType: string
): string {
  if (!firm?.trim()) return ''

  const tierHint = (() => {
    for (const row of Object.values(FIRMS_BY_TYPE)) {
      const hit = row.find((f) => f.value === firm)
      if (hit) return hit.tier
    }
    return null
  })()

  const tierLine = tierHint
    ? `Firm tier context: ${firm} is positioned as ${tierHint} — calibrate expectations for depth and polish accordingly.`
    : `Firm: ${firm} — expect the candidate to show they understand how this firm differentiates (without inventing facts).`

  return `${tierLine} Push slightly harder on firm-relevant specifics when the answer is generic; do not fabricate deals or statistics. Interview type: ${interviewType}.`
}
