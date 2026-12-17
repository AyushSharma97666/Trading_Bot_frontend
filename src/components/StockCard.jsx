import Plot from 'react-plotly.js'
import Badge from './Badge'
import { changeBadge, volumeBadge, scoreBadge } from './badges'
import './StockCard.css'

export default function StockCard({ stock, rangeDays }) {
  const bars = stock.history.slice(-rangeDays)
  const dates = bars.map((b) => b.date)

  const change = changeBadge(stock.pChange)
  const volume = volumeBadge(stock.volumeIndication)
  const score = scoreBadge(stock.score)

  return (
    <div className="stock-card">
      <div className="stock-card-header">
        <div>
          <h4>{stock.symbol}</h4>
          {stock.company && <p className="muted">{stock.company}</p>}
        </div>
        <a
          className="screener-link"
          href={`https://www.screener.in/company/${stock.symbol}/`}
          target="_blank"
          rel="noreferrer"
        >
          Screener ↗
        </a>
      </div>

      <div className="stock-card-badges">
        <Badge color={change.color}>{change.text}</Badge>
        <Badge color={volume.color}>{volume.text}</Badge>
        <Badge color={score.color}>{score.text}</Badge>
      </div>

      <p className="muted">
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
            increasing: { line: { color: '#1e7a34' } },
            decreasing: { line: { color: '#c42b2b' } },
          },
          {
            type: 'scatter',
            mode: 'lines',
            x: dates,
            y: bars.map((b) => b.ema),
            line: { color: '#1f6feb', width: 1.5 },
            name: '200d EMA',
          },
          {
            type: 'scatter',
            mode: 'lines',
            x: [dates[0], dates[dates.length - 1]],
            y: [stock.yearHigh, stock.yearHigh],
            line: { color: '#888', width: 1, dash: 'dash' },
            name: '52W high',
          },
        ]}
        layout={{
          height: 320,
          margin: { l: 44, r: 10, t: 10, b: 30 },
          xaxis: { rangeslider: { visible: false } },
          showlegend: false,
          paper_bgcolor: 'rgba(0,0,0,0)',
          plot_bgcolor: 'rgba(0,0,0,0)',
        }}
        config={{ displayModeBar: false, responsive: true }}
        style={{ width: '100%' }}
        useResizeHandler
      />
    </div>
  )
}
