import { describe, expect, it } from 'vitest'
import { buildTopStocksParams } from '../api/tradingApi'

describe('buildTopStocksParams', () => {
  it('omits the index parameter for the 52-week-high source', () => {
    const params = buildTopStocksParams({ source: '52w', index: 'NIFTY 500', minChange: 0, topN: 10 })
    expect(params.has('index')).toBe(false)
    expect(params.get('source')).toBe('52w')
    expect(params.get('minChange')).toBe('0')
    expect(params.get('topN')).toBe('10')
  })

  it('includes the index parameter for the index source', () => {
    const params = buildTopStocksParams({ source: 'index', index: 'NIFTY PHARMA', minChange: 2, topN: 5 })
    expect(params.get('index')).toBe('NIFTY PHARMA')
    expect(params.get('minChange')).toBe('2')
  })
})
