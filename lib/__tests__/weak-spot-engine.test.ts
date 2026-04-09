import { describe, it, expect } from 'vitest'
import { analyseWeakSpots } from '../weak-spot-engine'
import type { ProgressEntry } from '../progress-store'

function makeEntry(overrides: Partial<ProgressEntry>): ProgressEntry {
  return {
    id: 'test',
    questionId: 'Q1',
    questionText: 'Test',
    interviewType: 'IB',
    category: 'Technical',
    overallScore: 5,
    contentScore: 5,
    structureScore: 5,
    communicationScore: 5,
    eyeContactPercent: 80,
    fillerCount: 2,
    wpm: 140,
    duration: 60,
    isMock: false,
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

describe('analyseWeakSpots', () => {
  it('returns null for fewer than 2 sessions', () => {
    expect(analyseWeakSpots([])).toBeNull()
    expect(analyseWeakSpots([makeEntry({})])).toBeNull()
  })

  it('identifies weakest dimension correctly', () => {
    const history = [
      makeEntry({ contentScore: 3, structureScore: 7, communicationScore: 7 }),
      makeEntry({ contentScore: 2, structureScore: 8, communicationScore: 6 }),
    ]
    const result = analyseWeakSpots(history)
    expect(result).not.toBeNull()
    expect(result!.weakestDimension).toBe('content')
  })

  it('identifies high filler count as a weakness', () => {
    const history = [
      makeEntry({ fillerCount: 10 }),
      makeEntry({ fillerCount: 12 }),
    ]
    const result = analyseWeakSpots(history)
    expect(result!.specificWeaknesses.some(w => w.toLowerCase().includes('filler'))).toBe(true)
  })

  it('generates a drill plan', () => {
    const history = [
      makeEntry({ contentScore: 3, structureScore: 7, communicationScore: 7 }),
      makeEntry({ contentScore: 4, structureScore: 6, communicationScore: 8 }),
    ]
    const result = analyseWeakSpots(history)
    expect(result!.recommendedPlan).toBeDefined()
    expect(result!.recommendedPlan.questions.length).toBeGreaterThan(0)
    expect(result!.recommendedPlan.title).toBeTruthy()
  })
})
