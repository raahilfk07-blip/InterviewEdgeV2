/**
 * Blink detection using eye aspect ratio from MediaPipe landmarks.
 * Upper eyelid: 159 (right eye), 386 (left eye)
 * Lower eyelid: 145 (right eye), 374 (left eye)
 * Eye corners: 33/133 (right), 263/362 (left)
 */

interface Keypoint { x: number; y: number; z?: number }

export interface BlinkState {
  /** Rolling blink count */
  blinkCount: number
  /** Whether eye is currently closed */
  eyeClosed: boolean
  /** Previous EAR for edge detection */
  prevEAR: number
  /** Blinks per minute (rolling) */
  blinksPerMinute: number
  /** Timestamps of recent blinks for BPM calculation */
  recentBlinkTimes: number[]
}

const EAR_CLOSE_THRESHOLD = 0.18
const EAR_OPEN_THRESHOLD = 0.22

export function createBlinkState(): BlinkState {
  return {
    blinkCount: 0,
    eyeClosed: false,
    prevEAR: 0.3,
    blinksPerMinute: 0,
    recentBlinkTimes: [],
  }
}

function eyeAspectRatio(
  keypoints: Keypoint[],
  upperIdx: number,
  lowerIdx: number,
  leftCornerIdx: number,
  rightCornerIdx: number
): number {
  const upper = keypoints[upperIdx]
  const lower = keypoints[lowerIdx]
  const left = keypoints[leftCornerIdx]
  const right = keypoints[rightCornerIdx]
  if (!upper || !lower || !left || !right) return 0.3

  const vertical = Math.abs(upper.y - lower.y)
  const horizontal = Math.abs(right.x - left.x)
  if (horizontal < 1) return 0.3
  return vertical / horizontal
}

export function updateBlinkDetection(state: BlinkState, keypoints: Keypoint[], nowMs: number): void {
  if (keypoints.length < 478) return

  // Average EAR across both eyes
  const earRight = eyeAspectRatio(keypoints, 159, 145, 33, 133)
  const earLeft = eyeAspectRatio(keypoints, 386, 374, 263, 362)
  const ear = (earRight + earLeft) / 2

  // Detect blink: transition from open to closed
  if (!state.eyeClosed && ear < EAR_CLOSE_THRESHOLD) {
    state.eyeClosed = true
  } else if (state.eyeClosed && ear > EAR_OPEN_THRESHOLD) {
    state.eyeClosed = false
    state.blinkCount++
    state.recentBlinkTimes.push(nowMs)

    // Keep only last 60 seconds of blink times
    const cutoff = nowMs - 60000
    state.recentBlinkTimes = state.recentBlinkTimes.filter(t => t > cutoff)

    // Calculate BPM
    if (state.recentBlinkTimes.length >= 2) {
      const span = (state.recentBlinkTimes[state.recentBlinkTimes.length - 1] - state.recentBlinkTimes[0]) / 1000
      if (span > 5) {
        state.blinksPerMinute = Math.round((state.recentBlinkTimes.length / span) * 60)
      }
    }
  }

  state.prevEAR = ear
}

/** Normal blink rate is 15-20 per minute. Stress increases it, deep focus decreases it. */
export function interpretBlinkRate(bpm: number): 'relaxed' | 'normal' | 'elevated' | 'stressed' {
  if (bpm < 10) return 'relaxed'
  if (bpm <= 22) return 'normal'
  if (bpm <= 35) return 'elevated'
  return 'stressed'
}
