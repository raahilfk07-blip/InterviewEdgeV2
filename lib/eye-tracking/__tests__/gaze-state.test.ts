import { describe, it, expect } from 'vitest'
import { createLiveStateMachine, stepLiveAttention } from '../gaze-live-state'
import { createFacePresenceLock, updateFacePresenceLock } from '../face-presence-lock'
import { computeSoftAttentionScore } from '../gaze-soft-score'

describe('stepLiveAttention hysteresis', () => {
  it('stays uncertain when face not locked', () => {
    const m = createLiveStateMachine()
    const label = stepLiveAttention(m, 0.9, 0.8, false)
    expect(label).toBe('uncertain')
  })

  it('transitions to on_camera after consecutive high attention ticks', () => {
    const m = createLiveStateMachine()
    stepLiveAttention(m, 0.8, 0.7, true)
    const label = stepLiveAttention(m, 0.8, 0.7, true)
    expect(label).toBe('on_camera')
  })

  it('does not flicker off on a single low tick', () => {
    const m = createLiveStateMachine()
    stepLiveAttention(m, 0.8, 0.7, true)
    stepLiveAttention(m, 0.8, 0.7, true)
    expect(m.latched).toBe('on_camera')
    // One low tick should not immediately switch to off_camera
    const label = stepLiveAttention(m, 0.1, 0.7, true)
    expect(label).not.toBe('off_camera')
  })

  it('transitions to off_camera after sustained low attention', () => {
    const m = createLiveStateMachine()
    stepLiveAttention(m, 0.8, 0.7, true)
    stepLiveAttention(m, 0.8, 0.7, true)
    // Sustained low
    for (let i = 0; i < 10; i++) stepLiveAttention(m, 0.05, 0.7, true)
    expect(m.latched).toBe('off_camera')
  })
})

describe('facePresenceLock', () => {
  it('locks after threshold hits', () => {
    const state = createFacePresenceLock()
    updateFacePresenceLock(state, true)
    expect(state.locked).toBe(true) // LOCK_THRESHOLD is 2, score starts at 0, +2 per hit
  })

  it('does not unlock on a single miss', () => {
    const state = createFacePresenceLock()
    updateFacePresenceLock(state, true)
    updateFacePresenceLock(state, true)
    expect(state.locked).toBe(true)
    updateFacePresenceLock(state, false)
    expect(state.locked).toBe(true) // Single miss should not unlock
  })

  it('unlocks after 10 consecutive misses', () => {
    const state = createFacePresenceLock()
    updateFacePresenceLock(state, true)
    updateFacePresenceLock(state, true)
    for (let i = 0; i < 10; i++) updateFacePresenceLock(state, false)
    expect(state.locked).toBe(false)
  })
})

describe('computeSoftAttentionScore', () => {
  it('returns high score for direct gaze', () => {
    const metrics = { verticalLeft: 0.45, verticalRight: 0.45, horizontalLeft: 0.5, horizontalRight: 0.5, headYawNorm: 0.02 }
    const score = computeSoftAttentionScore(metrics, undefined, null)
    expect(score).toBeGreaterThan(0.7)
  })

  it('returns low score for extreme gaze', () => {
    const metrics = { verticalLeft: 0.1, verticalRight: 0.9, horizontalLeft: 0.1, horizontalRight: 0.9, headYawNorm: 0.6 }
    const score = computeSoftAttentionScore(metrics, undefined, null)
    expect(score).toBeLessThanOrEqual(0.4)
  })
})
