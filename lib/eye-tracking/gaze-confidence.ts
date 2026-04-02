/**
 * Confidence for iris gaze samples — separates "we don't know" from "looking away".
 */

import type { IrisGazeMetrics } from '@/lib/eye-tracking/iris-gaze'

export interface FaceBoxLike {
  xMin: number
  yMin: number
  xMax: number
  yMax: number
  width: number
  height: number
}

export interface ConfidenceContext {
  metrics: IrisGazeMetrics | null
  faceBox: FaceBoxLike
  videoWidth: number
  videoHeight: number
  /** Previous face box centre (pixels), for jitter detection */
  prevFaceCenter: { x: number; y: number } | null
}

/**
 * Returns 0–1. Low values mean the sample should not drive live UI or scoring.
 */
export function computeTrackingConfidence(ctx: ConfidenceContext): number {
  const { metrics, faceBox, videoWidth, videoHeight, prevFaceCenter } = ctx

  if (!metrics || videoWidth < 32 || videoHeight < 32) return 0

  const frameArea = videoWidth * videoHeight
  const faceArea = Math.max(0, faceBox.width) * Math.max(0, faceBox.height)
  const faceFrac = faceArea / frameArea

  let c = 1
  if (faceFrac < 0.03) c *= 0.45
  else if (faceFrac < 0.055) c *= 0.72
  else if (faceFrac < 0.08) c *= 0.88

  if (metrics.headYawNorm > 0.42) c *= 0.55
  else if (metrics.headYawNorm > 0.32) c *= 0.78

  const cx = faceBox.xMin + faceBox.width / 2
  const cy = faceBox.yMin + faceBox.height / 2

  if (prevFaceCenter) {
    const jump =
      Math.hypot(cx - prevFaceCenter.x, cy - prevFaceCenter.y) /
      Math.max(videoWidth, videoHeight)
    if (jump > 0.22) c *= 0.35
    else if (jump > 0.12) c *= 0.65
  }

  return Math.max(0, Math.min(1, c))
}
