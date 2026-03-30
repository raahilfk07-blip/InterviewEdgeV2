import type { GazeSample } from '@/lib/types'
import {
  GAZE_VERTICAL_MAX,
  GAZE_VERTICAL_MIN,
  GAZE_HORIZONTAL_MIN,
  GAZE_HORIZONTAL_MAX,
} from '@/lib/eye-tracking/iris-gaze'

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

/**
 * Short coaching copy for the review panel (spec: explain what the chart shows).
 */
export function summarizeGazeTimeline(samples: GazeSample[]): string {
  if (samples.length === 0) {
    return 'Eye tracking did not capture a timeline for this answer. The overall eye-contact score still reflects sampled moments.'
  }
  const alignedN = samples.filter((s) => s.aligned).length
  const alignedPct = Math.round((alignedN / samples.length) * 100)
  const meanV = samples.reduce((a, s) => a + s.avgV, 0) / samples.length
  const meanH = samples.reduce((a, s) => a + s.avgH, 0) / samples.length

  const verticalHint =
    meanV > GAZE_VERTICAL_MAX + 0.04
      ? ' On average your gaze sat lower in the frame — typical when reading the screen instead of the lens.'
      : meanV < GAZE_VERTICAL_MIN - 0.04
        ? ' Your gaze was often slightly high — check you are not looking above the webcam.'
        : ''

  const horizontalHint =
    meanH < GAZE_HORIZONTAL_MIN - 0.05 || meanH > GAZE_HORIZONTAL_MAX + 0.05
      ? ' Horizontal movement suggests occasional side glances away from centre.'
      : ''

  return `Across this answer, about ${alignedPct}% of tracked moments matched “eyes on camera” (${samples.length} samples).${verticalHint}${horizontalHint}`
}
