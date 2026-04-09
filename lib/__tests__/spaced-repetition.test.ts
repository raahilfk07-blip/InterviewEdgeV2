import { describe, it, expect, beforeEach } from 'vitest'

// Mock localStorage for Node environment
const store: Record<string, string> = {}
beforeEach(() => {
  Object.keys(store).forEach(k => delete store[k])
  globalThis.localStorage = {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => { store[k] = v },
    removeItem: (k: string) => { delete store[k] },
    clear: () => Object.keys(store).forEach(k => delete store[k]),
    get length() { return Object.keys(store).length },
    key: (i: number) => Object.keys(store)[i] ?? null,
  } as Storage
})

import { recordQuestionAttempt, getDueQuestionIds, getQuestionMastery, selectNextQuestion, getSpacedRepStats } from '../spaced-repetition'

describe('recordQuestionAttempt', () => {
  it('creates mastery record on first attempt', () => {
    recordQuestionAttempt('Q1', 7, 'IB', 'Technical')
    const m = getQuestionMastery('Q1')
    expect(m).not.toBeNull()
    expect(m!.attemptCount).toBe(1)
    expect(m!.lastScore).toBe(7)
    expect(m!.bestScore).toBe(7)
  })

  it('increases interval on good scores', () => {
    recordQuestionAttempt('Q1', 8, 'IB', 'Technical')
    const m1 = getQuestionMastery('Q1')!
    const interval1 = m1.interval

    recordQuestionAttempt('Q1', 9, 'IB', 'Technical')
    const m2 = getQuestionMastery('Q1')!
    expect(m2.interval).toBeGreaterThan(interval1)
    expect(m2.attemptCount).toBe(2)
    expect(m2.bestScore).toBe(9)
  })

  it('resets interval on poor score', () => {
    recordQuestionAttempt('Q1', 8, 'IB', 'Technical')
    recordQuestionAttempt('Q1', 8, 'IB', 'Technical')
    const m1 = getQuestionMastery('Q1')!
    expect(m1.interval).toBeGreaterThan(2)

    recordQuestionAttempt('Q1', 2, 'IB', 'Technical')
    const m2 = getQuestionMastery('Q1')!
    expect(m2.interval).toBeLessThanOrEqual(1)
    expect(m2.masteryStreak).toBe(0)
  })

  it('tracks mastery streak', () => {
    recordQuestionAttempt('Q1', 8, 'IB', 'Technical')
    recordQuestionAttempt('Q1', 7, 'IB', 'Technical')
    recordQuestionAttempt('Q1', 9, 'IB', 'Technical')
    const m = getQuestionMastery('Q1')!
    expect(m.masteryStreak).toBe(3)
  })
})

describe('selectNextQuestion', () => {
  const pool = [
    { id: 'Q1', type: 'IB', category: 'Technical', difficulty: 'Medium' },
    { id: 'Q2', type: 'IB', category: 'Technical', difficulty: 'Easy' },
    { id: 'Q3', type: 'PE', category: 'Technical', difficulty: 'Hard' },
  ]

  it('returns a question from the pool', () => {
    const id = selectNextQuestion(pool, 'IB')
    expect(id).not.toBeNull()
    expect(['Q1', 'Q2']).toContain(id)
  })

  it('filters by type', () => {
    const id = selectNextQuestion(pool, 'PE')
    expect(id).toBe('Q3')
  })

  it('returns null for empty pool', () => {
    const id = selectNextQuestion([], 'IB')
    expect(id).toBeNull()
  })

  it('avoids recently practiced questions', () => {
    const history = [{ questionId: 'Q1', overallScore: 7 }, { questionId: 'Q2', overallScore: 8 }]
    // Both IB questions are in recent history, but pool is small so it should still return one
    const id = selectNextQuestion(pool, 'IB', undefined, history)
    expect(id).not.toBeNull()
  })
})

describe('getSpacedRepStats', () => {
  it('returns zero stats when empty', () => {
    const stats = getSpacedRepStats()
    expect(stats.totalAttempted).toBe(0)
    expect(stats.totalDue).toBe(0)
    expect(stats.totalMastered).toBe(0)
  })

  it('counts mastered questions correctly', () => {
    // Score >= 7 three times in a row = mastered
    recordQuestionAttempt('Q1', 8, 'IB', 'Technical')
    recordQuestionAttempt('Q1', 7, 'IB', 'Technical')
    recordQuestionAttempt('Q1', 9, 'IB', 'Technical')
    const stats = getSpacedRepStats()
    expect(stats.totalAttempted).toBe(1)
    expect(stats.totalMastered).toBe(1)
  })
})
