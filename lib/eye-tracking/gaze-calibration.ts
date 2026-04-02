import type { IrisGazeMetrics } from '@/lib/eye-tracking/iris-gaze'

export interface GazeCalibration {
  /** Rolling centre when user faces the lens during prep */
  avgV: number
  avgH: number
  sampleCount: number
  ready: boolean
}

const EMA_PREP = 0.12
const MIN_CONF_FOR_CAL = 0.42

export function createEmptyCalibration(): GazeCalibration {
  return { avgV: 0.5, avgH: 0.5, sampleCount: 0, ready: false }
}

/**
 * Update rolling baseline while user is in prep (faces the lens).
 */
export function updatePrepCalibration(
  cal: GazeCalibration,
  metrics: IrisGazeMetrics,
  confidence: number
): void {
  if (confidence < MIN_CONF_FOR_CAL) return

  const avgV = (metrics.verticalLeft + metrics.verticalRight) / 2
  const avgH = (metrics.horizontalLeft + metrics.horizontalRight) / 2

  if (!cal.ready || cal.sampleCount < 1) {
    cal.avgV = avgV
    cal.avgH = avgH
    cal.sampleCount += 1
    cal.ready = cal.sampleCount >= 3
    return
  }

  const a = EMA_PREP
  cal.avgV = a * avgV + (1 - a) * cal.avgV
  cal.avgH = a * avgH + (1 - a) * cal.avgH
  cal.sampleCount += 1
  cal.ready = true
}
