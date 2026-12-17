import { useState } from 'react'
import FiltersPanel from '../../components/FiltersPanel'
import SummaryMetrics from '../../components/SummaryMetrics'
import StockCard from '../../components/StockCard'
import { fetchTopStocks } from '../../api/topStocksApi'
import './TopStocks.css'

const CHART_RANGES = { '3M': 63, '6M': 126, '1Y': 252, '2Y': 504 }
const DEFAULT_FILTERS = { source: '52w', index: 'NIFTY 500', minChange: 0, topN: 5 }

function formatScore(score) {
  return score.status !== 'ok' || score.total == null ? 'N/A' : `${score.got}/${score.total}`
}

function toCsv(stocks) {
  const header = 'Symbol,Company,% Change,LTP,52W High,Volume Indication,Score\n'
  const rows = stocks.map((s) =>
    [s.symbol, s.company, s.pChange, s.ltp, s.yearHigh, s.volumeIndication, formatScore(s.score)].join(','),
  )
  return header + rows.join('\n')
}

export default function TopStocks() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [tab, setTab] = useState('charts')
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

  function downloadCsv() {
    if (!result) return
    const blob = new Blob([toCsv(result.stocks)], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `top_stocks_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="top-stocks-page">
      <h1>🏆 Top Stocks Near Their 52-Week High</h1>
      <p className="muted">
        Finds the day's strongest stocks at or near a 52-week high, then adds a candlestick chart
        (with 200-day EMA), a volume check and a fundamentals score from Screener.
      </p>

      <FiltersPanel filters={filters} onChange={setFilters} onSubmit={handleSubmit} loading={loading} />

      {error && <div className="error-banner">Could not load the stocks: {error}</div>}

      {!result && !loading && (
        <p className="muted">
          Choose what you are looking for above, then click <strong>▶️ Find top stocks</strong>.
        </p>
      )}

      {result && (
        <>
          <p className="muted result-meta">
            🕒 Results from {new Date(result.asOf).toLocaleString()} ·{' '}
            {result.source === 'index' ? `Index (${result.index})` : '52 Week High (EQ)'}
          </p>

          <SummaryMetrics stocks={result.stocks} />

          {result.stocks.length === 0 ? (
            <p className="muted">
              No stocks matched the selected filter. Tip: set "Up at least this much today" to Any.
            </p>
          ) : (
            <>
              <div className="tabs">
                <button className={tab === 'charts' ? 'tab-active' : ''} onClick={() => setTab('charts')}>
                  🕯️ Charts
                </button>
                <button className={tab === 'table' ? 'tab-active' : ''} onClick={() => setTab('table')}>
                  📋 Table
                </button>
              </div>

              {tab === 'charts' && (
                <>
                  <div className="chart-range-row">
                    {Object.keys(CHART_RANGES).map((r) => (
                      <button
                        key={r}
                        className={`pill ${chartRange === r ? 'pill-active' : ''}`}
                        onClick={() => setChartRange(r)}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <div className="stock-card-grid">
                    {result.stocks.map((s) => (
                      <StockCard key={s.symbol} stock={s} rangeDays={CHART_RANGES[chartRange]} />
                    ))}
                  </div>
                </>
              )}

              {tab === 'table' && (
                <>
                  <table className="stocks-table">
                    <thead>
                      <tr>
                        <th>Symbol</th>
                        <th>Company</th>
                        <th>% Change</th>
                        <th>LTP</th>
                        <th>52W High</th>
                        <th>Volume Indication</th>
                        <th>Score</th>
                        <th>Screener</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.stocks.map((s) => (
                        <tr key={s.symbol}>
                          <td>{s.symbol}</td>
                          <td>{s.company}</td>
                          <td>{s.pChange.toFixed(2)}%</td>
                          <td>{s.ltp}</td>
                          <td>{s.yearHigh}</td>
                          <td>{s.volumeIndication}</td>
                          <td>{formatScore(s.score)}</td>
                          <td>
                            <a href={`https://www.screener.in/company/${s.symbol}/`} target="_blank" rel="noreferrer">
                              Open ↗
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="primary-button" onClick={downloadCsv}>
                    ⬇️ Download CSV
                  </button>
                </>
              )}
            </>
          )}
        </>
      )}
    </div>
  )
}
