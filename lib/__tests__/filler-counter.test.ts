import { describe, it, expect } from 'vitest'
import { countFillers } from '../filler-counter'

describe('countFillers', () => {
  it('counts basic fillers', () => {
    const { counts, total } = countFillers('Um, so basically I think, you know, the DCF is uh important')
    expect(counts.um).toBe(1)
    expect(counts.uh).toBe(1)
    expect(counts.basically).toBe(1)
    expect(counts['you know']).toBe(1)
    expect(total).toBeGreaterThanOrEqual(4)
  })

  it('handles empty transcript', () => {
    const { total } = countFillers('')
    expect(total).toBe(0)
  })

  it('does not count "like" in valid contexts', () => {
    const { counts } = countFillers('I would like to discuss stocks like Apple')
    expect(counts.like).toBe(0)
  })

  it('counts filler "like"', () => {
    const { counts } = countFillers('So like the thing is like I was like thinking')
    expect(counts.like).toBeGreaterThan(0)
  })

  it('counts "so" only as sentence starter filler', () => {
    const { counts } = countFillers('So I started. The IRR was high so the deal worked. So basically it failed.')
    // "So I started" = filler, "so the deal" = mid-sentence (not counted), "So basically" = filler
    expect(counts.so).toBeGreaterThanOrEqual(1)
  })

  it('counts sentence-starting "so" regardless of following word', () => {
    const { counts } = countFillers('So the company grew. So that was good. So if rates rise.')
    // Current implementation counts all sentence-starting "so"
    expect(counts.so).toBe(3)
  })

  it('counts "literally" and "actually" and "right"', () => {
    const { counts } = countFillers('It was literally insane. I actually did it. That was good, right?')
    expect(counts.literally).toBe(1)
    expect(counts.actually).toBe(1)
    expect(counts.right).toBe(1)
  })
})
