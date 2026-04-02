/**
 * Session-level interpretation: segments, weighted scores, coaching hints.
 */

import type { GazeSample, GazeSegment, GazeTrackingSummary } from '@/lib/types'

const SAMPLE_GAP_SEC = 0.35
/** Below this confidence, sample is "low_confidence" for segments */
export const LOW_CONF_THRESHOLD = 0.28
/** Glance shorter than this (seconds of off attention) stays brief_glance_away */
const BRIEF_GLANCE_MAX_SEC = 1.35
/** Sustained off-camera */
const SUSTAINED_OFF_MIN_SEC = 2.1

export interface WeightedEyeScore {
  /** 0–100, null if not enough reliable data */
  percent: number | null
  /** Fraction of session weight that was usable (confidence) */
  reliableCoverage: number
  /** Mean confidence of included samples */
  meanConfidence: number
}

/**
 * Confidence-weighted attention — ignores near-zero confidence samples for denominator.
 */
export function computeWeightedEyeContactPercent(samples: GazeSample[]): WeightedEyeScore {
  let sumW = 0
  let sumScore = 0
  let confSum = 0
  let confN = 0

  for (const s of samples) {
    const conf = s.confidence ?? 1
    const att = s.attentionScore ?? (s.aligned ? 0.75 : 0.25)
    if (conf < 0.08) continue
    sumW += conf
    sumScore += conf * att
    confSum += conf
    confN += 1
  }

  if (sumW < 0.5 || confN < 2) {
    return {
      percent: null,
      reliableCoverage: 0,
      meanConfidence: confN ? confSum / confN : 0,
    }
  }

  const reliableCoverage = Math.min(1, sumW / Math.max(samples.length * 0.65, sumW))
  return {
    percent: Math.round((sumScore / sumW) * 100),
    reliableCoverage,
    meanConfidence: confSum / confN,
  }
}

export function buildGazeSegments(samples: GazeSample[], durationSec: number): GazeSegment[] {
  if (samples.length === 0) return []

  const sorted = [...samples].sort((a, b) => a.t - b.t)
  const segments: GazeSegment[] = []

  /** Pre-classification bucket before duration splits brief vs sustained */
  type RawKind = 'on_camera' | 'off_camera' | 'low_confidence'

  type RawSeg = {
    start: number
    end: number
    kind: RawKind
  }

  const raw: RawSeg[] = []
  let cur: RawSeg | null = null

  const flushCur = (endT: number) => {
    if (cur) {
      cur.end = endT
      raw.push(cur)
      cur = null
    }
  }

  for (let i = 0; i < sorted.length; i++) {
    const s = sorted[i]
    const nextT = i < sorted.length - 1 ? sorted[i + 1].t : durationSec
    const dt = Math.max(SAMPLE_GAP_SEC, nextT - s.t)
    const conf = s.confidence ?? 1
    const att = s.attentionScore ?? (s.aligned ? 0.8 : 0.2)

    let kind: RawKind
    if (conf < LOW_CONF_THRESHOLD) kind = 'low_confidence'
    else if (att >= 0.52) kind = 'on_camera'
    else kind = 'off_camera'

    if (!cur || cur.kind !== kind) {
      flushCur(s.t)
      cur = { start: s.t, end: nextT, kind }
    } else {
      cur.end = nextT
    }
  }
  flushCur(durationSec)

  for (const r of raw) {
    const dur = Math.max(0, r.end - r.start)
    if (dur < 0.05) continue

    let kind: GazeSegment['kind']
    if (r.kind === 'on_camera' || r.kind === 'low_confidence') {
      kind = r.kind
    } else {
      if (dur <= BRIEF_GLANCE_MAX_SEC) kind = 'brief_glance_away'
      else if (dur >= SUSTAINED_OFF_MIN_SEC) kind = 'sustained_off_camera'
      else kind = 'brief_glance_away'
    }

    segments.push({
      startSec: r.start,
      endSec: r.end,
      kind,
    })
  }

  return mergeAdjacentSameKind(segments)
}

function mergeAdjacentSameKind(segments: GazeSegment[]): GazeSegment[] {
  const out: GazeSegment[] = []
  for (const seg of segments) {
    const prev = out[out.length - 1]
    if (prev && prev.kind === seg.kind && seg.startSec - prev.endSec < 0.2) {
      prev.endSec = seg.endSec
    } else {
      out.push({ ...seg })
    }
  }
  return out
}

/** Session-level gaze bundle — single canonical shape for record → store → feedback */
export interface GazeSessionDerived {
  /** Final scalar for APIs and `SessionResponse.eyeContactPercent` (0 when uncertain) */
  eyeContactPercent: number
  gazeTrackingSummary: GazeTrackingSummary
  gazeSegments: GazeSegment[]
}

/** Full derived session stats for persistence and feedback UI */
export function computeGazeSessionDerived(samples: GazeSample[], durationSec: number): GazeSessionDerived {
  const weighted = computeWeightedEyeContactPercent(samples)
  const segments = buildGazeSegments(samples, durationSec)
  const summary = summarizeTrackingForFeedback(weighted, segments)
  return {
    eyeContactPercent: weighted.percent ?? 0,
    gazeTrackingSummary: summary,
    gazeSegments: segments,
  }
}

export function summarizeTrackingForFeedback(w: WeightedEyeScore, segments: GazeSegment[]): GazeTrackingSummary {
  const sustained = segments.filter((s) => s.kind === 'sustained_off_camera')
  const brief = segments.filter((s) => s.kind === 'brief_glance_away')
  const lowConf = segments.filter((s) => s.kind === 'low_confidence')

  return {
    weightedPercent: w.percent,
    reliableCoverage: w.reliableCoverage,
    meanConfidence: w.meanConfidence,
    sustainedOffCount: sustained.length,
    briefGlanceCount: brief.length,
    lowConfidenceSpanApproxSec: lowConf.reduce((a, s) => a + (s.endSec - s.startSec), 0),
  }
}

/**
 * Narrative line for feedback card — avoids fake precision when data is weak.
 */
export function buildEyeContactFeedbackLine(params: {
  percent: number | null
  summary: GazeTrackingSummary
  durationSec: number
}): { headline: string; detail: string; degraded: boolean } {
  const { percent, summary, durationSec } = params
  const cov = summary.reliableCoverage
  const degraded = percent == null || cov < 0.45 || summary.meanConfidence < 0.38

  if (percent == null || degraded) {
    return {
      headline: 'Camera alignment — limited data',
      detail:
        'Face tracking was intermittent, so we are not showing a precise percentage. ' +
        'Improve lighting, face the camera squarely, and keep your face in frame for a clearer read next time.',
      degraded: true,
    }
  }

  const p = percent
  let headline =
    p >= 78
      ? 'Strong camera connection'
      : p >= 58
        ? 'Solid camera connection with room to tighten'
        : 'Camera connection needs work'

  const parts: string[] = []
  parts.push(
    `Estimated camera engagement about ${p}% of reliable tracking time — brief glances are normal; we weight longer look-aways more.`
  )

  if (summary.sustainedOffCount > 0) {
    parts.push(
      `${summary.sustainedOffCount} stretch${summary.sustainedOffCount > 1 ? 'es' : ''} of sustained off-camera time — practice holding the lens when making key points.`
    )
  } else if (summary.briefGlanceCount > 4) {
    parts.push('Several short glances away — fine for thinking, but cluster your notes so you return to the lens faster.')
  }

  if (cov < 0.72 || summary.meanConfidence < 0.55) {
    parts.push('Tracking confidence was moderate — treat this as directional, not exact.')
  }

  if (durationSec > 30 && summary.lowConfidenceSpanApproxSec > durationSec * 0.25) {
    parts.push('Parts of the clip had weak face lock — results are less precise when lighting or angle is difficult.')
  }

  return { headline, detail: parts.join(' '), degraded: false }
}

/** Moments where transcript flags overlap sustained off-camera gaze (coaching, not statistical claims). */
export function describeGazeTranscriptOverlap(params: {
  segments: GazeSegment[]
  timestampedFeedback: { time: number; type: string; message: string }[]
  durationSec: number
}): string | null {
  const { segments, timestampedFeedback, durationSec } = params
  const sustained = segments.filter((s) => s.kind === 'sustained_off_camera')
  if (sustained.length === 0 || timestampedFeedback.length === 0) return null

  const hits: string[] = []
  for (const seg of sustained) {
    for (const fb of timestampedFeedback) {
      if (fb.time < 0 || fb.time > durationSec + 0.5) continue
      if (fb.time >= seg.startSec - 0.3 && fb.time <= seg.endSec + 0.3) {
        const label = fb.type === 'warning' ? 'a flagged moment' : 'a noted moment'
        hits.push(`${label} around ${Math.round(fb.time)}s lined up with longer off-camera time`)
        break
      }
    }
  }
  if (hits.length === 0) return null
  return `Where delivery feedback and gaze overlap: ${hits.slice(0, 2).join('; ')}. Use replay to see both — correlation is directional, not proof of cause.`
}
