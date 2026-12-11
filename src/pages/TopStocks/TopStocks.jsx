import { useState } from 'react'
import FiltersPanel from '../../components/FiltersPanel'
import StockCard from '../../components/StockCard'
import { fetchTopStocks } from '../../api/tradingApi'

const CHART_RANGES = { '3M': 63, '6M': 126, '1Y': 252, '2Y': 504 }
const DEFAULT_FILTERS = { source: '52w', index: 'NIFTY 500', minChange: 0, topN: 10 }

export default function TopStocks() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [chartRange, setChartRange] = useState('6M')

  async function handleSubmit() {
    if (loading) return
    setLoading(true)
    setError(null)
    try {
      const data = await fetchTopStocks(filters)
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-[1800px] space-y-6 px-4 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Top Stocks</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Finds the day's strongest stocks near a 52-week high & as per index, then shows a candlestick chart (with 200-day EMA)
          for each one. Click through to a stock's screener matrix for the full fundamentals scorecard.
        </p>
      </div>

      <FiltersPanel filters={filters} onChange={setFilters} onSubmit={handleSubmit} loading={loading} />

      {error && (
        <div className="rounded-xl border border-negative/30 bg-negative/10 px-4 py-3 text-sm text-negative">
          Could not load the stocks: {error}
        </div>
      )}

      {!result && !loading && !error && (
        <p className="text-sm text-ink-muted">
          Choose what you are looking for above, then click <strong>Find top stocks</strong>.
        </p>
      )}

      {result && (
        <>
          <p className="text-sm text-ink-muted">
            Results from {new Date(result.asOf).toLocaleString()} ·{' '}
            {result.source === 'index' && `Index (${result.index})`}
            {result.source === 'ipo' && 'IPO Stocks 2026'}
            {result.source !== 'index' && result.source !== 'ipo' && '52 Week High (EQ)'}
          </p>

          {result.stocks.length === 0 ? (
            <p className="text-sm text-ink-muted">
              No stocks matched the selected filter. Tip: set "Up at least this much today" to Any.
            </p>
          ) : (
            <>
              <div className="flex gap-2">
                {Object.keys(CHART_RANGES).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setChartRange(r)}
                    className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                      chartRange === r
                        ? 'border-accent bg-accent text-accent-ink'
                        : 'border-border bg-surface text-ink-muted hover:border-accent/50'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                {result.stocks.map((s) => (
                  <StockCard key={s.symbol} stock={s} rangeDays={CHART_RANGES[chartRange]} />
                ))}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
