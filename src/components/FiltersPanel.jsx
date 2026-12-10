import './FiltersPanel.css'

const SOURCE_LABELS = {
  '52w': '🆕 New 52-week highs (NSE)',
  index: '📊 Index stocks near their high',
}
const INDEX_OPTIONS = ['NIFTY 500', 'NIFTY PHARMA', 'NIFTY METAL']
const MIN_CHANGE_OPTIONS = [0, 1, 2, 3]
const TOP_N_OPTIONS = [5, 10, 15, 25]

function Pill({ active, onClick, children }) {
  return (
    <button type="button" className={`pill ${active ? 'pill-active' : ''}`} onClick={onClick}>
      {children}
    </button>
  )
}

export default function FiltersPanel({ filters, onChange, onSubmit, loading }) {
  return (
    <div className="filters-panel">
      <h3>🎯 What are you looking for?</h3>
      <div className="filters-row">
        <div className="filter-group">
          <label>Stock list</label>
          <div className="pill-group">
            {Object.entries(SOURCE_LABELS).map(([key, label]) => (
              <Pill key={key} active={filters.source === key} onClick={() => onChange({ ...filters, source: key })}>
                {label}
              </Pill>
            ))}
          </div>

          {filters.source === 'index' && (
            <div className="pill-group">
              {INDEX_OPTIONS.map((idx) => (
                <Pill key={idx} active={filters.index === idx} onClick={() => onChange({ ...filters, index: idx })}>
                  {idx}
                </Pill>
              ))}
            </div>
          )}
        </div>

        <div className="filter-group">
          <label>Up at least this much today</label>
          <div className="pill-group">
            {MIN_CHANGE_OPTIONS.map((pct) => (
              <Pill key={pct} active={filters.minChange === pct} onClick={() => onChange({ ...filters, minChange: pct })}>
                {pct === 0 ? 'Any' : `≥ ${pct}%`}
              </Pill>
            ))}
          </div>

          <label>How many stocks</label>
          <div className="pill-group">
            {TOP_N_OPTIONS.map((n) => (
              <Pill key={n} active={filters.topN === n} onClick={() => onChange({ ...filters, topN: n })}>
                Top {n}
              </Pill>
            ))}
          </div>
        </div>
      </div>

      <button type="button" className="primary-button" onClick={onSubmit} disabled={loading}>
        {loading ? 'Finding stocks…' : '▶️ Find top stocks'}
      </button>
    </div>
  )
}
