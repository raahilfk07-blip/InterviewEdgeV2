import { describe, it, expect } from 'vitest'
import { hashToIndex } from '../hash'

describe('hashToIndex', () => {
  it('returns index within bounds', () => {
    for (let i = 0; i < 100; i++) {
      const idx = hashToIndex(`seed_${i}`, 5)
      expect(idx).toBeGreaterThanOrEqual(0)
      expect(idx).toBeLessThan(5)
    }
  })

  it('is deterministic', () => {
    const a = hashToIndex('test', 10)
    const b = hashToIndex('test', 10)
    expect(a).toBe(b)
  })

  it('distributes across range', () => {
    const counts = new Map<number, number>()
    for (let i = 0; i < 1000; i++) {
      const idx = hashToIndex(`seed_${i}`, 5)
      counts.set(idx, (counts.get(idx) ?? 0) + 1)
    }
    // Each bucket should have at least some hits
    for (let i = 0; i < 5; i++) {
      expect(counts.get(i) ?? 0).toBeGreaterThan(50)
    }
  })
})
