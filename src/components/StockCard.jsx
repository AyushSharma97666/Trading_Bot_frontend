import Plot from 'react-plotly.js'
import { Link } from 'react-router-dom'
import Badge from './Badge'
import { changeBadge, volumeBadge, scoreBadge } from './badges'

export default function StockCard({ stock, rangeDays }) {
  const bars = stock.history.slice(-rangeDays)
  const dates = bars.map((b) => b.date)

  const change = changeBadge(stock.pChange)
  const volume = volumeBadge(stock.volumeIndication)
  const score = scoreBadge(stock.score)

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
      <div className="flex items-start justify-between">
        <div>
          <h4 className="font-display text-base font-semibold text-ink">{stock.symbol}</h4>
          {stock.company && <p className="text-sm text-ink-muted">{stock.company}</p>}
        </div>
        <a
          href={`https://www.screener.in/company/${stock.symbol}/`}
          target="_blank"
          rel="noreferrer"
          className="text-sm text-accent hover:underline"
        >
          Screener ↗
        </a>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge color={change.color}>{change.text}</Badge>
        <Badge color={volume.color}>{volume.text}</Badge>
        <Badge color={score.color}>{score.text}</Badge>
      </div>

      <p className="text-sm text-ink-muted">
        Price: {stock.ltp} · 52W High: {stock.yearHigh}
      </p>

      <Plot
        data={[
          {
            type: 'candlestick',
            x: dates,
            open: bars.map((b) => b.open),
            high: bars.map((b) => b.high),
            low: bars.map((b) => b.low),
            close: bars.map((b) => b.close),
            name: stock.symbol,
            increasing: { line: { color: '#1f7a4d' } },
            decreasing: { line: { color: '#b1293b' } },
          },
          {
            type: 'scatter',
            mode: 'lines',
            x: dates,
            y: bars.map((b) => b.ema),
            line: { color: '#b8842e', width: 1.5 },
            name: '200d EMA',
          },
          {
            type: 'scatter',
            mode: 'lines',
            x: [dates[0], dates[dates.length - 1]],
            y: [stock.yearHigh, stock.yearHigh],
            line: { color: '#9aa3b5', width: 1, dash: 'dash' },
            name: '52W high',
          },
        ]}
        layout={{
          height: 420,
          margin: { l: 48, r: 16, t: 10, b: 30 },
          xaxis: { rangeslider: { visible: false } },
          showlegend: false,
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: 'rgba(0,0,0,0)',
        }}
        config={{ displayModeBar: false, responsive: true }}
        style={{ width: '100%' }}
        useResizeHandler
      />

      <Link
        to={`/matrix/${stock.symbol}`}
        className="rounded-xl border border-accent/30 bg-accent/10 px-3 py-2 text-center text-sm font-medium text-accent hover:bg-accent/20"
      >
        View screener matrix
      </Link>
    </div>
  )
}
