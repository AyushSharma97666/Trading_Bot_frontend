import { describe, expect, it } from 'vitest'
import {
  deepDiveBadge,
  getDefaultDocType,
  getSections,
  getUnavailableMessage,
  isMissing,
} from '../utils/concallSummary'

const SUMMARY = {
  headline: 'Strong quarter',
  segment_performance: 'Not mentioned',
  future_growth_outlook: 'Revenue guidance raised',
  order_book_expansion: 'Not mentioned.',
  capacity_and_investment: 'New plant',
  risks_and_headwinds: 'Input costs',
  new_developments: 'New brand',
  capital_allocation_and_returns: 'Debt free',
}

describe('isMissing', () => {
  it.each([null, undefined, '', '   ', 'Not mentioned', 'not mentioned.', ' NOT MENTIONED '])(
    'treats %j as missing',
    (value) => {
      expect(isMissing(value)).toBe(true)
    },
  )

  it('keeps real text that merely contains the phrase', () => {
    expect(isMissing('Order book was not mentioned, but demand is strong.')).toBe(false)
  })
})

describe('getSections', () => {
  it('splits visible sections, in display order, from missing ones', () => {
    const { visible, missingLabels } = getSections({ summary: SUMMARY })
    expect(visible.map(({ label }) => label)).toEqual([
      'Growth outlook',
      'Capacity & investment',
      'New developments',
      'Capital allocation & returns',
      'Risks & headwinds',
    ])
    expect(visible[0].text).toBe('Revenue guidance raised')
    expect(missingLabels).toEqual(['Segment performance', 'Order book'])
  })

  it('shows tone and Q&A guidance when present', () => {
    const { visible } = getSections({ summary: SUMMARY, management_tone: 'Upbeat', guidance_changed_in_qa: 'None' })
    expect(visible.slice(-2).map(({ label }) => label)).toEqual(['Management tone', 'Guidance changes in Q&A'])
  })

  it('never lists absent tone or Q&A guidance as missing', () => {
    const { missingLabels } = getSections({ summary: SUMMARY, management_tone: null, guidance_changed_in_qa: null })
    expect(missingLabels).not.toContain('Management tone')
    expect(missingLabels).not.toContain('Guidance changes in Q&A')
  })
})

describe('getUnavailableMessage', () => {
  it.each([
    ['not_available', 'The company has not published this document.'],
    ['not_extracted', 'Summary not generated yet.'],
    ['failed', 'This document could not be downloaded.'],
    ['available', 'No summary available for this document.'],
  ])('explains a %s document without a summary', (status, message) => {
    expect(getUnavailableMessage({ status, summary: null })).toBe(message)
  })

  it('returns null when there is a summary', () => {
    expect(getUnavailableMessage({ status: 'available', summary: SUMMARY })).toBeNull()
  })
})

describe('getDefaultDocType', () => {
  it.each([
    ['available', 'available', 'transcript'],
    ['available', 'not_available', 'transcript'],
    ['failed', 'available', 'ppt'],
    ['not_available', 'not_extracted', 'transcript'],
  ])('transcript %s + ppt %s opens %s', (transcript, ppt, expected) => {
    expect(getDefaultDocType({ transcript: { status: transcript }, ppt: { status: ppt } })).toBe(expected)
  })
})

describe('deepDiveBadge', () => {
  it.each([
    ['Yes', 'green'],
    ['Maybe', 'orange'],
    ['No', 'gray'],
  ])('colours %s as %s', (recommendation, color) => {
    expect(deepDiveBadge(recommendation)).toEqual({ color, text: `Deep dive recommended: ${recommendation}` })
  })

  it('has no badge without a recommendation', () => {
    expect(deepDiveBadge(undefined)).toBeNull()
  })
})
