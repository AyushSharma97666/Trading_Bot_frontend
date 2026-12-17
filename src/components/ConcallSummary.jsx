import { useEffect, useState } from 'react'
import { fetchConcallInsights } from '../api/concallApi'
import ConcallSummaryCard from './ConcallSummaryCard'

const NOT_FOUND_STATUS = 404

export default function ConcallSummary({ symbol }) {
  // Keyed by symbol, same as ScreenerMatrixPage, so a previous symbol's
  // result is never shown while the next one loads.
  const [result, setResult] = useState({ symbol: null, concall: null, error: null })

  useEffect(() => {
    let cancelled = false

    fetchConcallInsights(symbol)
      .then((concall) => {
        if (!cancelled) setResult({ symbol, concall, error: null })
      })
      .catch((error) => {
        if (cancelled) return
        if (error.status !== NOT_FOUND_STATUS) console.error('Concall summary request failed:', error)
        setResult({ symbol, concall: null, error })
      })

    return () => {
      cancelled = true
    }
  }, [symbol])

  if (result.symbol !== symbol) {
    return <p className="text-sm text-ink-muted">Loading concall summary for {symbol}…</p>
  }

  if (result.error?.status === NOT_FOUND_STATUS) {
    return <p className="text-sm text-ink-muted">No concall summary available for {symbol} yet.</p>
  }

  if (result.error) {
    return (
      <div className="rounded-xl border border-negative/30 bg-negative/10 px-4 py-3 text-sm text-negative">
        Could not load the concall summary for {symbol}. Please try again later.
      </div>
    )
  }

  return <ConcallSummaryCard key={symbol} concall={result.concall} />
}
