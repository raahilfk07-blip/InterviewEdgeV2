/**
 * Debounced "face is in frame" for live UI — separate from gaze confidence.
 *
 * The tfjs Face Mesh path with staticImageMode:false can intermittently return
 * zero faces when tracking/association hiccups; a single miss must not zero
 * the presence score or the UI stays on "finding face" forever.
 */

export interface FacePresenceState {
  /** Running score; lock when >= LOCK_THRESHOLD */
  score: number
  consecutiveAbsent: number
  locked: boolean
}

const LOCK_THRESHOLD = 2
const SCORE_ON_HIT = 2
const SCORE_ON_MISS = 1
/** After this many consecutive misses, clear lock */
const ABSENT_TO_UNLOCK = 10

export function createFacePresenceLock(): FacePresenceState {
  return { score: 0, consecutiveAbsent: 0, locked: false }
}

/**
 * @param faceDetected — faces.length > 0 from estimateFaces
 */
export function updateFacePresenceLock(state: FacePresenceState, faceDetected: boolean): void {
  if (faceDetected) {
    state.score = Math.min(20, state.score + SCORE_ON_HIT)
    state.consecutiveAbsent = 0
    if (state.score >= LOCK_THRESHOLD) state.locked = true
    return
  }

  state.consecutiveAbsent += 1
  state.score = Math.max(0, state.score - SCORE_ON_MISS)

  if (state.consecutiveAbsent >= ABSENT_TO_UNLOCK || state.score <= 0) {
    state.locked = false
    if (state.consecutiveAbsent >= ABSENT_TO_UNLOCK) {
      state.score = 0
    }
  }
}
