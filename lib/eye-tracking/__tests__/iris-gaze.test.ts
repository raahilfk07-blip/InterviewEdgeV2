import { describe, it, expect } from 'vitest'
import { computeIrisGazeMetrics, isCameraAlignedGaze, estimateHeadPose, DEFAULT_GAZE_THRESHOLDS } from '../iris-gaze'

// Helper: generate 478 keypoints with a face looking straight at camera
function makeStraightFace(videoW = 640, videoH = 480) {
  const kps = Array.from({ length: 478 }, (_, i) => ({ x: videoW / 2, y: videoH / 2, z: 0, name: String(i) }))

  // Position key landmarks for a centred face
  const cx = videoW / 2, cy = videoH / 2
  const faceW = videoW * 0.3, faceH = videoH * 0.4

  // Left eye contour (indices 33, 7, 163, 144, 145, 153, 154, 155, 133, 246, 161, 160, 159, 158, 157, 173)
  const leftEyeCx = cx - faceW * 0.15, leftEyeCy = cy - faceH * 0.05
  const leftEyeW = faceW * 0.12, leftEyeH = faceH * 0.04
  const leftEyeContour = [33, 7, 163, 144, 145, 153, 154, 155, 133, 246, 161, 160, 159, 158, 157, 173]
  leftEyeContour.forEach((idx, i) => {
    const angle = (i / leftEyeContour.length) * Math.PI * 2
    kps[idx] = { x: leftEyeCx + Math.cos(angle) * leftEyeW, y: leftEyeCy + Math.sin(angle) * leftEyeH, z: 0, name: String(idx) }
  })
  // Left iris centre (468) — dead centre of left eye
  kps[468] = { x: leftEyeCx, y: leftEyeCy, z: 0, name: '468' }

  // Right eye contour (263, 249, 390, 373, 374, 380, 381, 382, 362, 466, 388, 387, 386, 385, 384, 398)
  const rightEyeCx = cx + faceW * 0.15, rightEyeCy = cy - faceH * 0.05
  const rightEyeW = faceW * 0.12, rightEyeH = faceH * 0.04
  const rightEyeContour = [263, 249, 390, 373, 374, 380, 381, 382, 362, 466, 388, 387, 386, 385, 384, 398]
  rightEyeContour.forEach((idx, i) => {
    const angle = (i / rightEyeContour.length) * Math.PI * 2
    kps[idx] = { x: rightEyeCx + Math.cos(angle) * rightEyeW, y: rightEyeCy + Math.sin(angle) * rightEyeH, z: 0, name: String(idx) }
  })
  // Right iris centre (473) — dead centre of right eye
  kps[473] = { x: rightEyeCx, y: rightEyeCy, z: 0, name: '473' }

  // Head pose landmarks
  kps[1] = { x: cx, y: cy + faceH * 0.1, z: 0, name: '1' } // nose tip
  kps[152] = { x: cx, y: cy + faceH * 0.45, z: 0, name: '152' } // chin
  kps[33] = kps[33] // left eye outer (already set)
  kps[263] = kps[263] // right eye outer (already set)
  kps[61] = { x: cx - faceW * 0.08, y: cy + faceH * 0.25, z: 0, name: '61' } // left mouth
  kps[291] = { x: cx + faceW * 0.08, y: cy + faceH * 0.25, z: 0, name: '291' } // right mouth

  const faceBox = {
    xMin: cx - faceW / 2, xMax: cx + faceW / 2,
    yMin: cy - faceH / 2, yMax: cy + faceH / 2,
    width: faceW, height: faceH,
  }

  return { keypoints: kps, faceBox }
}

describe('computeIrisGazeMetrics', () => {
  it('returns null for fewer than 478 keypoints', () => {
    const result = computeIrisGazeMetrics([], { xMin: 0, xMax: 100, width: 100, height: 100 })
    expect(result).toBeNull()
  })

  it('returns metrics with vertical and horizontal values near 0.5 for direct gaze', () => {
    const { keypoints, faceBox } = makeStraightFace()
    const result = computeIrisGazeMetrics(keypoints, faceBox)
    expect(result).not.toBeNull()
    if (!result) return
    expect(result.verticalLeft).toBeGreaterThan(0.3)
    expect(result.verticalLeft).toBeLessThan(0.7)
    expect(result.verticalRight).toBeGreaterThan(0.3)
    expect(result.verticalRight).toBeLessThan(0.7)
    expect(result.horizontalLeft).toBeGreaterThan(0.3)
    expect(result.horizontalLeft).toBeLessThan(0.7)
    expect(result.horizontalRight).toBeGreaterThan(0.3)
    expect(result.horizontalRight).toBeLessThan(0.7)
    expect(result.headYawNorm).toBeLessThan(0.1)
  })

  it('detects looking right (iris shifted to right of eye box)', () => {
    const { keypoints, faceBox } = makeStraightFace()
    // Shift both irises to the right of their eye boxes
    keypoints[468].x += 20
    keypoints[473].x += 20
    const result = computeIrisGazeMetrics(keypoints, faceBox)
    expect(result).not.toBeNull()
    if (!result) return
    expect(result.horizontalLeft).toBeGreaterThan(0.6)
    expect(result.horizontalRight).toBeGreaterThan(0.6)
  })
})

describe('isCameraAlignedGaze', () => {
  it('returns true for centred gaze', () => {
    const metrics = { verticalLeft: 0.45, verticalRight: 0.45, horizontalLeft: 0.5, horizontalRight: 0.5, headYawNorm: 0.02 }
    expect(isCameraAlignedGaze(metrics)).toBe(true)
  })

  it('returns false for extreme yaw', () => {
    const metrics = { verticalLeft: 0.5, verticalRight: 0.5, horizontalLeft: 0.5, horizontalRight: 0.5, headYawNorm: 0.8 }
    expect(isCameraAlignedGaze(metrics)).toBe(false)
  })
})

describe('estimateHeadPose', () => {
  it('returns near-zero angles for straight face', () => {
    const { keypoints } = makeStraightFace()
    const pose = estimateHeadPose(keypoints)
    expect(pose).not.toBeNull()
    if (!pose) return
    expect(Math.abs(pose.yawDeg)).toBeLessThan(20)
    expect(Math.abs(pose.rollDeg)).toBeLessThan(5)
  })

  it('returns null for insufficient keypoints', () => {
    expect(estimateHeadPose([])).toBeNull()
  })
})
