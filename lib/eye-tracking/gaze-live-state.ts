/**
 * Hysteresis + dwell for live attention UI — avoids flicker from a single noisy boolean.
 */

export type LiveAttentionLabel = 'on_camera' | 'drifting' | 'off_camera' | 'uncertain'

export type TrackingQualityLabel = 'strong' | 'moderate' | 'weak' | 'unavailable'

const ENTER_ON_TICKS = 3
const LEAVE_ON_TICKS = 4
const UNCERTAIN_CONF = 0.26
const ON_THRESHOLD = 0.52
const OFF_THRESHOLD = 0.38

export interface LiveStateMachine {
  /** Smoothed 0–1 attention */
  smooth: number
  /** Consecutive ticks above / below thresholds */
  highStreak: number
  lowStreak: number
  /** Latched UI state */
  latched: LiveAttentionLabel
}

export function createLiveStateMachine(): LiveStateMachine {
  return { smooth: 0.5, highStreak: 0, lowStreak: 0, latched: 'uncertain' }
}

const SMOOTH_ALPHA = 0.28

/**
 * Update EMA + hysteresis. `confidence` down-weights the update when tracking is poor.
 */
export function stepLiveAttention(
  m: LiveStateMachine,
  rawAttention: number,
  confidence: number
): LiveAttentionLabel {
  const w = Math.max(0.15, confidence)
  const a = SMOOTH_ALPHA * w
  m.smooth = a * rawAttention + (1 - a) * m.smooth

  if (confidence < UNCERTAIN_CONF) {
    m.highStreak = 0
    m.lowStreak = 0
    m.latched = 'uncertain'
    return m.latched
  }

  if (m.smooth >= ON_THRESHOLD) {
    m.highStreak++
    m.lowStreak = 0
    if (m.highStreak >= ENTER_ON_TICKS) m.latched = 'on_camera'
  } else if (m.smooth <= OFF_THRESHOLD) {
    m.lowStreak++
    m.highStreak = 0
    if (m.lowStreak >= LEAVE_ON_TICKS) m.latched = 'off_camera'
  } else {
    m.highStreak = 0
    m.lowStreak = 0
    if (m.latched === 'on_camera' || m.latched === 'off_camera') {
      m.latched = 'drifting'
    }
  }

  return m.latched
}

export function trackingQualityFromConfidence(meanConf: number, modelsLoaded: boolean, loadError: boolean): TrackingQualityLabel {
  if (!modelsLoaded || loadError) return 'unavailable'
  if (meanConf >= 0.62) return 'strong'
  if (meanConf >= 0.4) return 'moderate'
  return 'weak'
}
