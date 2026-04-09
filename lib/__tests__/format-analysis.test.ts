import { describe, it, expect } from 'vitest'
import { normalizeAnalysisResult, formatAnswerClassification } from '../format-analysis'

describe('normalizeAnalysisResult', () => {
  it('handles completely empty input', () => {
    const result = normalizeAnalysisResult({})
    expect(result.contentScore).toBe(0)
    expect(result.structureScore).toBe(0)
    expect(result.communicationScore).toBe(0)
    expect(result.overallScore).toBe(0)
    expect(result.strengths).toEqual([])
    expect(result.improvements).toEqual([])
    expect(result.summary).toBe('')
    expect(result.fillerCount).toBe(0)
  })

  it('clamps scores to 0-10 range', () => {
    const result = normalizeAnalysisResult({ contentScore: 15, structureScore: -3, communicationScore: 'abc' })
    expect(result.contentScore).toBe(10)
    expect(result.structureScore).toBe(0)
    expect(result.communicationScore).toBe(0)
  })

  it('preserves valid data', () => {
    const input = {
      contentScore: 7,
      structureScore: 8,
      communicationScore: 6,
      overallScore: 7.1,
      strengths: ['Good structure'],
      improvements: ['Add numbers'],
      summary: 'Decent answer.',
      fillerCount: 3,
      wordsPerMinute: 140,
    }
    const result = normalizeAnalysisResult(input)
    expect(result.contentScore).toBe(7)
    expect(result.strengths).toEqual(['Good structure'])
    expect(result.summary).toBe('Decent answer.')
  })

  it('handles null input', () => {
    const result = normalizeAnalysisResult(null)
    expect(result.contentScore).toBe(0)
    expect(result.strengths).toEqual([])
  })
})

describe('formatAnswerClassification', () => {
  it('returns readable label for known classification', () => {
    expect(formatAnswerClassification('answered_directly')).toBe('On brief')
    expect(formatAnswerClassification('dodged_question')).toBe('Did not answer the question')
    expect(formatAnswerClassification('strong_complete')).toBe('Strong for the round')
  })

  it('returns empty string for null/undefined', () => {
    expect(formatAnswerClassification(null)).toBe('')
    expect(formatAnswerClassification(undefined)).toBe('')
  })

  it('formats unknown classifications by replacing underscores', () => {
    expect(formatAnswerClassification('some_new_type')).toBe('some new type')
  })
})
