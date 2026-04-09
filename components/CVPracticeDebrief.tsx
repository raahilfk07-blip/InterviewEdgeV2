'use client'

import { CheckCircle2, AlertTriangle, XCircle } from 'lucide-react'
import clsx from 'clsx'
import type { CVScreening } from '@/lib/cv-store'

interface PracticeResult {
  questionId: string
  overallScore: number
  /** Optional: cvProbeKind or whyAsked for matching */
  cvProbeKind?: string | null
  whyAsked?: string | null
  targetLabel?: string | null
}

interface CVPracticeDebriefProps {
  screening: CVScreening
  results: PracticeResult[]
}

type ConcernStatus = 'addressed' | 'partial' | 'unaddressed'

interface ConcernItem {
  text: string
  source: string
  status: ConcernStatus
  matchedScore?: number
}

function matchConcernToResults(concern: string, results: PracticeResult[]): { status: ConcernStatus; score?: number } {
  const lower = concern.toLowerCase()

  // Try to find a practice result whose whyAsked / targetLabel / probeKind relates to this concern
  const matched = results.find((r) => {
    const fields = [r.whyAsked, r.targetLabel, r.cvProbeKind].filter(Boolean).join(' ').toLowerCase()
    // Check for keyword overlap — simple heuristic
    const words = lower.split(/\s+/).filter((w) => w.length > 4)
    return words.some((w) => fields.includes(w))
  })

  if (!matched) return { status: 'unaddressed' }
  if (matched.overallScore >= 7) return { status: 'addressed', score: matched.overallScore }
  if (matched.overallScore >= 4) return { status: 'partial', score: matched.overallScore }
  return { status: 'unaddressed', score: matched.overallScore }
}

function buildConcernItems(screening: CVScreening, results: PracticeResult[]): ConcernItem[] {
  const items: ConcernItem[] = []

  for (const concern of screening.gapsOrConcerns ?? []) {
    const { status, score } = matchConcernToResults(concern, results)
    items.push({ text: concern, source: 'Gap / concern', status, matchedScore: score })
  }

  for (const point of screening.verificationPoints ?? []) {
    const { status, score } = matchConcernToResults(point, results)
    items.push({ text: point, source: 'Verification point', status, matchedScore: score })
  }

  for (const check of screening.credibilityChecks ?? []) {
    const { status, score } = matchConcernToResults(check, results)
    items.push({ text: check, source: 'Credibility check', status, matchedScore: score })
  }

  return items
}

const STATUS_CONFIG: Record<ConcernStatus, { icon: typeof CheckCircle2; color: string; label: string }> = {
  addressed: { icon: CheckCircle2, color: 'text-steel', label: 'Addressed' },
  partial: { icon: AlertTriangle, color: 'text-warning', label: 'Partially addressed' },
  unaddressed: { icon: XCircle, color: 'text-danger', label: 'Not addressed' },
}

export function CVPracticeDebrief({ screening, results }: CVPracticeDebriefProps) {
  const items = buildConcernItems(screening, results)
  if (items.length === 0) return null

  const addressed = items.filter((i) => i.status === 'addressed').length
  const partial = items.filter((i) => i.status === 'partial').length
  const unaddressed = items.filter((i) => i.status === 'unaddressed').length

  return (
    <div className="rounded-xl border border-border/60 bg-card p-5 shadow-card">
      <h3 className="mb-1 font-heading text-sm font-bold text-foreground">
        CV screening debrief
      </h3>
      <p className="mb-4 text-xs text-muted-fg">
        How your practice answers map to the concerns a real interviewer would have after reading your CV.
      </p>

      <div className="mb-4 flex flex-wrap gap-3 text-xs font-semibold">
        {addressed > 0 && (
          <span className="flex items-center gap-1 text-steel">
            <CheckCircle2 className="h-3.5 w-3.5" /> {addressed} addressed
          </span>
        )}
        {partial > 0 && (
          <span className="flex items-center gap-1 text-warning">
            <AlertTriangle className="h-3.5 w-3.5" /> {partial} partial
          </span>
        )}
        {unaddressed > 0 && (
          <span className="flex items-center gap-1 text-danger">
            <XCircle className="h-3.5 w-3.5" /> {unaddressed} not addressed
          </span>
        )}
      </div>

      <ul className="space-y-2">
        {items.map((item, i) => {
          const cfg = STATUS_CONFIG[item.status]
          const Icon = cfg.icon
          return (
            <li key={i} className="flex items-start gap-2.5">
              <Icon className={clsx('mt-0.5 h-4 w-4 flex-shrink-0', cfg.color)} />
              <div className="min-w-0 flex-1">
                <p className="text-sm leading-snug text-foreground">{item.text}</p>
                <p className="text-[10px] text-muted-fg">
                  {item.source}
                  {item.matchedScore != null && ` · Score: ${item.matchedScore}/10`}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
