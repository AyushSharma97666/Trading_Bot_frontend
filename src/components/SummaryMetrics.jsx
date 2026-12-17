import './SummaryMetrics.css'

export default function SummaryMetrics({ stocks }) {
  const changes = stocks.map((s) => s.pChange)
  const best = changes.length ? Math.max(...changes) : null
  const avg = changes.length ? changes.reduce((a, b) => a + b, 0) / changes.length : null
  const aboveAvgVolume = stocks.filter((s) => s.volumeIndication.startsWith('Above')).length

  const metrics = [
    { label: 'Stocks found', value: stocks.length },
    { label: 'Best day change', value: best === null ? '—' : `${best >= 0 ? '+' : ''}${best.toFixed(2)}%` },
    { label: 'Average day change', value: avg === null ? '—' : `${avg >= 0 ? '+' : ''}${avg.toFixed(2)}%` },
    { label: '🔊 Volume above average', value: `${aboveAvgVolume} / ${stocks.length}` },
  ]

  return (
    <div className="summary-metrics">
      {metrics.map((m) => (
        <div key={m.label} className="metric-card">
          <div className="metric-value">{m.value}</div>
          <div className="muted">{m.label}</div>
        </div>
      ))}
    </div>
  )
}
