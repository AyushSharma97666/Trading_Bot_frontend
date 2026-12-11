import { describe, expect, it } from 'vitest'
import { normalizeSymbol } from '../utils/normalizeSymbol'

describe('normalizeSymbol', () => {
  it('trims and uppercases', () => {
    expect(normalizeSymbol('  tcs  ')).toBe('TCS')
  })

  it('strips characters outside the allowed symbol set', () => {
    expect(normalizeSymbol('m&m.')).toBe('M&M.')
    expect(normalizeSymbol('tcs!! ltd')).toBe('TCSLTD')
  })

  it('returns an empty string for blank input', () => {
    expect(normalizeSymbol('   ')).toBe('')
  })
})
