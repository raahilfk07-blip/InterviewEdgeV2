import type { GazeSample, GazeSegment } from '@/lib/types'
import {
  GAZE_VERTICAL_MAX,
  GAZE_VERTICAL_MIN,
  GAZE_HORIZONTAL_MIN,
  GAZE_HORIZONTAL_MAX,
} from '@/lib/eye-tracking/iris-gaze'
import { computeGazeSessionDerived } from '@/lib/eye-tracking/gaze-interpretation'

/** Human-readable direction for tooltips / legend */
export function gazeVerticalLabel(avgV: number): string {
  if (avgV < GAZE_VERTICAL_MIN) return 'Toward forehead / above camera'
  if (avgV > GAZE_VERTICAL_MAX) return 'Toward screen or notes (below camera)'
  return 'Toward camera lens'
}

export function gazeHorizontalLabel(avgH: number): string {
  if (avgH < GAZE_HORIZONTAL_MIN) return 'Glance to your left'
  if (avgH > GAZE_HORIZONTAL_MAX) return 'Glance to your right'
  return 'Horizontally centred'
}

function segmentKindLabel(k: GazeSegment['kind']): string {
  switch (k) {
    case 'on_camera':
      return 'On camera'
    case 'brief_glance_away':
      return 'Brief glance away'
    case 'sustained_off_camera':
      return 'Sustained off camera'
    case 'low_confidence':
      return 'Uncertain tracking'
    default:
      return k
  }
}

/**
 * Coaching copy for the review panel — uses segments when available, else samples-only summary.
 */
export function summarizeGazeTimeline(
  samples: GazeSample[],
  durationSec: number,
  segments?: GazeSegment[]
): string {
  if (samples.length === 0) {
    return 'We did not capture a gaze trace for this answer. Lighting, angle, or brief face loss can cause this — your spoken feedback still stands on its own.'
  }

  const derived = computeGazeSessionDerived(samples, durationSec)
  const { gazeTrackingSummary: s } = derived
  const segs = segments?.length ? segments : derived.gazeSegments
  const reliable = s.reliableCoverage >= 0.45 && s.meanConfidence >= 0.35

  const segLine =
    segs.length > 0
      ? (() => {
          const parts: string[] = []
          for (const seg of segs) {
            const d = Math.max(0, seg.endSec - seg.startSec)
            if (d < 0.2) continue
            parts.push(`${segmentKindLabel(seg.kind)} (~${d.toFixed(1)}s)`)
          }
          return parts.length ? `Segments: ${parts.slice(0, 6).join(' · ')}${parts.length > 6 ? '…' : ''}.` : ''
        })()
      : ''

  const verticalHint = (() => {
    const meanV = samples.reduce((a, x) => a + x.avgV, 0) / samples.length
    if (meanV > GAZE_VERTICAL_MAX + 0.04) {
      return ' On average, gaze sat lower — common when reading the screen instead of the lens.'
    }
    if (meanV < GAZE_VERTICAL_MIN - 0.04) {
      return ' Gaze was often slightly high — check you are not looking above the webcam.'
    }
    return ''
  })()

  if (!reliable || derived.gazeTrackingSummary.weightedPercent == null) {
    return [
      'Tracking quality was mixed, so treat this as directional.',
      segLine,
      verticalHint,
      ' Improve lighting and keep your face centred for a clearer read next time.',
    ]
      .filter(Boolean)
      .join(' ')
  }

  const p = derived.gazeTrackingSummary.weightedPercent
  const base = `Estimated camera engagement about ${p}% of reliable tracking time.${verticalHint}`

  const extras: string[] = []
  if (s.sustainedOffCount > 0) {
    extras.push(
      `${s.sustainedOffCount} longer off-camera stretch${s.sustainedOffCount > 1 ? 'es' : ''} — rehearse holding the lens on key claims.`
    )
  } else if (s.briefGlanceCount > 5) {
    extras.push('Several short glances — normal for thinking; aim to return to the lens quickly after each one.')
  }
  if (s.meanConfidence < 0.55 || s.reliableCoverage < 0.72) {
    extras.push('Confidence was moderate — use the strip as a guide, not a precise score.')
  }

  return [base, segLine, extras.join(' ')].filter(Boolean).join(' ')
}
