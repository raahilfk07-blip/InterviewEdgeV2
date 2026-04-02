/**
 * Soft attention score (0–1) — detection output separate from binary aligned/not.
 */

import type { IrisGazeMetrics } from '@/lib/eye-tracking/iris-gaze'
import {
  DEFAULT_GAZE_THRESHOLDS,
  type GazeThresholds,
  isCameraAlignedGaze,
} from '@/lib/eye-tracking/iris-gaze'
import type { GazeCalibration } from '@/lib/eye-tracking/gaze-calibration'

const CAL_MIN_SAMPLES = 8
/** Max deviation from calibrated centre that still maps to a high score */
const CAL_RADIUS_V = 0.14
const CAL_RADIUS_H = 0.16

/**
 * Map distance from "camera zone" centre to 0–1 (1 = best).
 */
export function computeSoftAttentionScore(
  m: IrisGazeMetrics,
  thresholds: GazeThresholds = DEFAULT_GAZE_THRESHOLDS,
  calibration: GazeCalibration | null
): number {
  const vl = m.verticalLeft
  const vr = m.verticalRight
  const hl = m.horizontalLeft
  const hr = m.horizontalRight
  const avgV = (vl + vr) / 2
  const avgH = (hl + hr) / 2

  if (calibration?.ready && calibration.sampleCount >= CAL_MIN_SAMPLES) {
    const dV = Math.abs(avgV - calibration.avgV) / CAL_RADIUS_V
    const dH = Math.abs(avgH - calibration.avgH) / CAL_RADIUS_H
    const yawPenalty = Math.max(0, (m.headYawNorm - thresholds.maxHeadYaw * 0.85) / 0.15)
    const symV = Math.abs(vl - vr) / thresholds.maxEyeDiff
    const symH = Math.abs(hl - hr) / 0.34
    const raw = 1 - Math.max(0, Math.min(1, (dV + dH) / 2)) * 0.92
    const symPenalty = Math.max(0, symV - 1) * 0.25 + Math.max(0, symH - 1) * 0.2
    return Math.max(0, Math.min(1, raw * (1 - yawPenalty * 0.5) - symPenalty))
  }

  // Generic model: distance from band centre + threshold compliance
  const vMid = (thresholds.vMin + thresholds.vMax) / 2
  const hMid = (thresholds.hMin + thresholds.hMax) / 2
  const vHalf = (thresholds.vMax - thresholds.vMin) / 2
  const hHalf = (thresholds.hMax - thresholds.hMin) / 2

  const inBandV = Math.abs(avgV - vMid) <= vHalf
  const inBandH = Math.abs(avgH - hMid) <= hHalf
  const distV = Math.abs(avgV - vMid) / Math.max(vHalf, 0.08)
  const distH = Math.abs(avgH - hMid) / Math.max(hHalf, 0.08)
  const dist = Math.hypot(Math.min(distV, 1.8), Math.min(distH, 1.8)) / Math.SQRT2

  let score = Math.max(0, 1 - dist * 0.55)
  if (isCameraAlignedGaze(m, thresholds)) score = Math.max(score, 0.72)
  if (!inBandV || !inBandH) score *= 0.85
  if (m.headYawNorm > thresholds.maxHeadYaw) score *= 0.55

  return Math.max(0, Math.min(1, score))
}
