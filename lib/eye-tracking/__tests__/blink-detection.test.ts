import { describe, it, expect } from 'vitest'
import { createBlinkState, updateBlinkDetection, interpretBlinkRate } from '../blink-detection'

function makeKeypoints(earLeft: number, earRight: number) {
  // Create 478 keypoints with specific eye landmarks for EAR calculation
  const kps = Array.from({ length: 478 }, () => ({ x: 100, y: 100, z: 0 }))

  // Right eye: upper=159, lower=145, corners=33,133
  // Set vertical gap based on desired EAR
  const eyeWidth = 30
  kps[33] = { x: 80, y: 100, z: 0 }   // left corner
  kps[133] = { x: 110, y: 100, z: 0 }  // right corner
  kps[159] = { x: 95, y: 100 - earRight * eyeWidth / 2, z: 0 } // upper
  kps[145] = { x: 95, y: 100 + earRight * eyeWidth / 2, z: 0 } // lower

  // Left eye: upper=386, lower=374, corners=263,362
  kps[263] = { x: 180, y: 100, z: 0 }
  kps[362] = { x: 210, y: 100, z: 0 }
  kps[386] = { x: 195, y: 100 - earLeft * eyeWidth / 2, z: 0 }
  kps[374] = { x: 195, y: 100 + earLeft * eyeWidth / 2, z: 0 }

  return kps
}

describe('blink detection', () => {
  it('starts with zero blinks', () => {
    const state = createBlinkState()
    expect(state.blinkCount).toBe(0)
    expect(state.eyeClosed).toBe(false)
  })

  it('detects a blink when eyes close then open', () => {
    const state = createBlinkState()
    const now = Date.now()

    // Eyes open (high EAR)
    updateBlinkDetection(state, makeKeypoints(0.3, 0.3), now)
    expect(state.eyeClosed).toBe(false)
    expect(state.blinkCount).toBe(0)

    // Eyes close (low EAR)
    updateBlinkDetection(state, makeKeypoints(0.1, 0.1), now + 100)
    expect(state.eyeClosed).toBe(true)
    expect(state.blinkCount).toBe(0) // Not counted until reopen

    // Eyes open again = blink complete
    updateBlinkDetection(state, makeKeypoints(0.3, 0.3), now + 250)
    expect(state.eyeClosed).toBe(false)
    expect(state.blinkCount).toBe(1)
  })

  it('does not count sustained closed eyes as multiple blinks', () => {
    const state = createBlinkState()
    const now = Date.now()

    updateBlinkDetection(state, makeKeypoints(0.3, 0.3), now)
    updateBlinkDetection(state, makeKeypoints(0.1, 0.1), now + 100)
    updateBlinkDetection(state, makeKeypoints(0.1, 0.1), now + 200) // Still closed
    updateBlinkDetection(state, makeKeypoints(0.1, 0.1), now + 300) // Still closed
    updateBlinkDetection(state, makeKeypoints(0.3, 0.3), now + 400) // Open

    expect(state.blinkCount).toBe(1) // Only one blink, not three
  })

  it('ignores insufficient keypoints', () => {
    const state = createBlinkState()
    updateBlinkDetection(state, [], Date.now())
    expect(state.blinkCount).toBe(0)
  })
})

describe('interpretBlinkRate', () => {
  it('classifies blink rates correctly', () => {
    expect(interpretBlinkRate(5)).toBe('relaxed')
    expect(interpretBlinkRate(16)).toBe('normal')
    expect(interpretBlinkRate(28)).toBe('elevated')
    expect(interpretBlinkRate(40)).toBe('stressed')
  })
})
