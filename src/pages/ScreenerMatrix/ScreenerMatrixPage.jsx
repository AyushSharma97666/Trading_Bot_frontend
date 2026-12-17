import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { fetchScreenerMatrix } from '../../api/tradingApi'
import ConcallSummary from '../../components/ConcallSummary'
import ScreenerMatrixTable from '../../components/ScreenerMatrixTable'
import { normalizeSymbol } from '../../utils/normalizeSymbol'

export default function ScreenerMatrixPage() {
  const { symbol } = useParams()
  const navigate = useNavigate()

  // React's "adjust state during render" pattern: keeps the search box in
  // sync with the route param (e.g. clicking a different stock's "View
  // screener matrix" link) without a setState call inside the effect below.
  const [syncedSymbol, setSyncedSymbol] = useState(symbol)
  const [query, setQuery] = useState(symbol ?? '')
  if (symbol !== syncedSymbol) {
    setSyncedSymbol(symbol)
    setQuery(symbol ?? '')
  }

  // Keyed by symbol so a route-param change is visible as "not loaded yet"
  // without an extra setState call at the top of the effect below.
  const [result, setResult] = useState({ symbol: null, matrix: null, error: null })

  useEffect(() => {
    if (!symbol) return undefined

    let cancelled = false

    fetchScreenerMatrix(symbol)
      .then((data) => {
        if (!cancelled) setResult({ symbol, matrix: data, error: null })
      })
      .catch((err) => {
        if (!cancelled) setResult({ symbol, matrix: null, error: err.message })
      })

    return () => {
      cancelled = true
    }
  }, [symbol])

  function handleSearch(event) {
    event.preventDefault()
    const clean = normalizeSymbol(query)
    if (clean) navigate(`/matrix/${clean}`)
  }

  const loading = Boolean(symbol) && result.symbol !== symbol
  const matrix = loading ? null : result.matrix
  const error = loading ? null : result.error

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <div>
        <h1 className="font-display text-2xl font-semibold text-ink">Screener Matrix</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Look up any NSE symbol's fundamentals scorecard — the same 7 Yes/No checks Screener.in reports.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="e.g. TCS, INFY, RELIANCE"
          className="flex-1 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
        />
        <button
          type="submit"
          className="rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:opacity-90"
        >
          Look up
        </button>
      </form>

      {!symbol && <p className="text-sm text-ink-muted">Enter a symbol above to see its fundamentals matrix.</p>}

      {symbol && loading && <p className="text-sm text-ink-muted">Loading fundamentals for {symbol}…</p>}

      {symbol && error && (
        <div className="rounded-xl border border-negative/30 bg-negative/10 px-4 py-3 text-sm text-negative">
          Could not load {symbol}: {error}
        </div>
      )}

      {symbol && matrix && !loading && !error && <ScreenerMatrixTable matrix={matrix} />}

      {symbol && <ConcallSummary symbol={symbol} />}
    </div>
  )
}
