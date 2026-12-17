import { describe, expect, it } from 'vitest'
import { changeBadge, scoreBadge, volumeBadge } from '../components/badges'

describe('changeBadge', () => {
  it('marks a positive change green with a plus sign', () => {
    expect(changeBadge(2.5)).toEqual({ color: 'green', text: '+2.50% today' })
  })

  it('marks a negative change red without a plus sign', () => {
    expect(changeBadge(-1.2)).toEqual({ color: 'red', text: '-1.20% today' })
  })
})

describe('volumeBadge', () => {
  it('reads an "Above" indication as green', () => {
    expect(volumeBadge('Above Average Volume').color).toBe('green')
  })

  it('reads a "Below" indication as gray', () => {
    expect(volumeBadge('Below Average Volume').color).toBe('gray')
  })
})

describe('scoreBadge', () => {
  it('is gray when the score is unavailable', () => {
    expect(scoreBadge({ status: 'error', got: null, total: null }).color).toBe('gray')
  })

  it('is green at or above a 70% pass rate', () => {
    expect(scoreBadge({ status: 'ok', got: 5, total: 7 }).color).toBe('green')
  })

  it('is orange between 40% and 70%', () => {
    expect(scoreBadge({ status: 'ok', got: 3, total: 7 }).color).toBe('orange')
  })

  it('is red below 40%', () => {
    expect(scoreBadge({ status: 'ok', got: 1, total: 7 }).color).toBe('red')
  })
})
