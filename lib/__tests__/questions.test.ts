import { describe, it, expect } from 'vitest'
import { questions, getQuestion, getRandomQuestion, getCategories } from '../questions'

describe('question bank integrity', () => {
  it('has at least 90 questions', () => {
    expect(questions.length).toBeGreaterThanOrEqual(90)
  })

  it('every question has required fields', () => {
    for (const q of questions) {
      expect(q.id).toBeTruthy()
      expect(q.type).toBeTruthy()
      expect(q.category).toBeTruthy()
      expect(q.difficulty).toBeTruthy()
      expect(q.text).toBeTruthy()
      expect(q.text.length).toBeGreaterThan(10)
      expect(q.prepTime).toBeGreaterThan(0)
      expect(q.answerTime).toBeGreaterThan(0)
      expect(q.keyPoints.length).toBeGreaterThanOrEqual(2)
      expect(q.modelAnswer).toBeTruthy()
      expect(q.modelAnswer.length).toBeGreaterThan(50)
    }
  })

  it('has no duplicate question IDs', () => {
    const ids = questions.map(q => q.id)
    const unique = new Set(ids)
    expect(unique.size).toBe(ids.length)
  })

  it('covers all 5 interview types', () => {
    const types = new Set(questions.map(q => q.type))
    expect(types).toContain('IB')
    expect(types).toContain('PE')
    expect(types).toContain('AM')
    expect(types).toContain('HF')
    expect(types).toContain('Consulting')
  })
})

describe('getQuestion', () => {
  it('returns question for valid ID', () => {
    const q = getQuestion(questions[0].id)
    expect(q).toBeDefined()
    expect(q!.id).toBe(questions[0].id)
  })

  it('returns undefined for invalid ID', () => {
    expect(getQuestion('NONEXISTENT')).toBeUndefined()
  })
})

describe('getRandomQuestion', () => {
  it('returns a question for valid type', () => {
    const q = getRandomQuestion('IB')
    expect(q).toBeDefined()
    expect(q!.type).toBe('IB')
  })

  it('filters by category', () => {
    const q = getRandomQuestion('IB', 'Technical')
    expect(q).toBeDefined()
    expect(q!.type).toBe('IB')
    expect(q!.category).toBe('Technical')
  })

  it('falls back to full bank for nonexistent type', () => {
    const q = getRandomQuestion('FAKE' as any)
    // getRandomQuestion falls back to the full question bank when filter yields nothing
    expect(q).toBeDefined()
  })
})

describe('getCategories', () => {
  it('returns categories for IB', () => {
    const cats = getCategories('IB')
    expect(cats.length).toBeGreaterThan(0)
    expect(cats).toContain('Technical')
  })
})
