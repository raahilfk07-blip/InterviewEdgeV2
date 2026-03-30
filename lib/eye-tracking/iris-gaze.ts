/**
 * Iris-based gaze scoring using MediaPipe Face Mesh (478 landmarks with refineLandmarks).
 * Indices follow MediaPipe / tfjs-models face-landmarks-detection (see package constants.js).
 *
 * - 468: left iris center (subject's anatomical left eye — appears on the right side of the image)
 * - 473: right iris center (subject's anatomical right eye)
 *
 * Eye contours are the full lid outlines used for bounding the iris in 2D.
 */

import type { Keypoint } from '@tensorflow-models/face-landmarks-detection'

/** Unique indices around the subject's left eye (mesh "LEFT_EYE" contour). */
export const SUBJECT_LEFT_EYE_CONTOUR = [
  263, 249, 390, 373, 374, 380, 381, 382, 362, 466, 388, 387, 386, 385, 384, 398,
] as const

/** Unique indices around the subject's right eye (mesh "RIGHT_EYE" contour). */
export const SUBJECT_RIGHT_EYE_CONTOUR = [
  33, 7, 163, 144, 145, 153, 154, 155, 133, 246, 161, 160, 159, 158, 157, 173,
] as const

export const IRIS_LEFT_CENTER = 468
export const IRIS_RIGHT_CENTER = 473

export interface IrisGazeMetrics {
  /** 0 = top of eye box, 1 = bottom */
  verticalLeft: number
  verticalRight: number
  /** 0 = min-x of eye box, 1 = max-x */
  horizontalLeft: number
  horizontalRight: number
  /** Average horizontal distance between eyes' midpoints and face box center / face width */
  headYawNorm: number
}

function boundsFromContour(kps: Keypoint[], indices: readonly number[]) {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (const i of indices) {
    const p = kps[i]
    if (!p) continue
    minX = Math.min(minX, p.x)
    maxX = Math.max(maxX, p.x)
    minY = Math.min(minY, p.y)
    maxY = Math.max(maxY, p.y)
  }
  return { minX, maxX, minY, maxY }
}

function normVertical(irisY: number, minY: number, maxY: number): number {
  const h = maxY - minY
  if (h < 4) return 0.5
  return (irisY - minY) / h
}

function normHorizontal(irisX: number, minX: number, maxX: number): number {
  const w = maxX - minX
  if (w < 4) return 0.5
  return (irisX - minX) / w
}

/**
 * Compute iris position normalized within each eye's 2D bounding box.
 */
export function computeIrisGazeMetrics(
  keypoints: Keypoint[],
  faceBox: { xMin: number; xMax: number; width: number; height: number }
): IrisGazeMetrics | null {
  if (keypoints.length < 478) return null

  const il = keypoints[IRIS_LEFT_CENTER]
  const ir = keypoints[IRIS_RIGHT_CENTER]
  if (!il || !ir) return null

  const bL = boundsFromContour(keypoints, SUBJECT_LEFT_EYE_CONTOUR)
  const bR = boundsFromContour(keypoints, SUBJECT_RIGHT_EYE_CONTOUR)

  if (
    !Number.isFinite(bL.minX) ||
    !Number.isFinite(bR.minX) ||
    bL.maxX - bL.minX < 4 ||
    bR.maxX - bR.minX < 4
  ) {
    return null
  }

  const verticalLeft = normVertical(il.y, bL.minY, bL.maxY)
  const verticalRight = normVertical(ir.y, bR.minY, bR.maxY)
  const horizontalLeft = normHorizontal(il.x, bL.minX, bL.maxX)
  const horizontalRight = normHorizontal(ir.x, bR.minX, bR.maxX)

  const eyeMidX = (il.x + ir.x) / 2
  const faceCenterX = faceBox.xMin + faceBox.width / 2
  const headYawNorm = faceBox.width > 0 ? Math.abs(eyeMidX - faceCenterX) / faceBox.width : 0

  return {
    verticalLeft,
    verticalRight,
    horizontalLeft,
    horizontalRight,
    headYawNorm,
  }
}

/**
 * Tunable bands — iris near center of eye opening = toward camera.
 * Kept intentionally wide: real webcams, face distance, and mesh noise push raw values
 * outside a tight band even when the user is looking at the lens.
 */
/** Wider bands — webcams, head position, and mesh noise often sit outside tight norms even when facing the lens */
export const GAZE_VERTICAL_MIN = 0.18
export const GAZE_VERTICAL_MAX = 0.82
export const GAZE_HORIZONTAL_MIN = 0.18
export const GAZE_HORIZONTAL_MAX = 0.82
/** Max |left − right| vertical iris norm — slight asymmetry is normal */
export const MAX_EYE_VERTICAL_DIFF = 0.26
/** Face can sit off-centre in the frame without being “not on camera” */
export const MAX_HEAD_YAW = 0.38

export interface GazeThresholds {
  vMin: number
  vMax: number
  hMin: number
  hMax: number
  maxEyeDiff: number
  maxHeadYaw: number
}

export const DEFAULT_GAZE_THRESHOLDS: GazeThresholds = {
  vMin: GAZE_VERTICAL_MIN,
  vMax: GAZE_VERTICAL_MAX,
  hMin: GAZE_HORIZONTAL_MIN,
  hMax: GAZE_HORIZONTAL_MAX,
  maxEyeDiff: MAX_EYE_VERTICAL_DIFF,
  maxHeadYaw: MAX_HEAD_YAW,
}

/**
 * Returns true when combined gaze is toward the camera.
 * Uses **average** vertical/horizontal iris position (more stable than requiring both eyes
 * in a narrow band — a common cause of false negatives when users are clearly on-camera).
 */
export function isCameraAlignedGaze(m: IrisGazeMetrics, t: GazeThresholds = DEFAULT_GAZE_THRESHOLDS): boolean {
  const { verticalLeft: vl, verticalRight: vr, horizontalLeft: hl, horizontalRight: hr, headYawNorm } = m

  const avgV = (vl + vr) / 2
  const avgH = (hl + hr) / 2

  const verticalOk =
    avgV >= t.vMin &&
    avgV <= t.vMax &&
    Math.abs(vl - vr) <= t.maxEyeDiff

  const horizontalOk =
    avgH >= t.hMin &&
    avgH <= t.hMax &&
    Math.abs(hl - hr) <= 0.34

  const yawOk = headYawNorm <= t.maxHeadYaw

  return verticalOk && horizontalOk && yawOk
}
