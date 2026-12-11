const SOURCE_LABELS = {
  '52w': 'New 52-week highs (NSE)',
  index: 'Index stocks near their high',
  ipo: 'IPO stocks 2026',
}
const INDEX_OPTIONS = ['NIFTY 500', 'NIFTY PHARMA', 'NIFTY METAL']
const MIN_CHANGE_OPTIONS = [0, 1, 2, 3]
const TOP_N_OPTIONS = [5, 10, 15, 25]

function Pill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
        active
          ? 'border-accent bg-accent text-accent-ink'
          : 'border-border bg-surface text-ink-muted hover:border-accent/50 hover:text-ink'
      }`}
    >
      {children}
    </button>
  )
}

export default function FiltersPanel({ filters, onChange, onSubmit, loading }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <h3 className="mb-4 font-display text-base font-semibold text-ink">What are you looking for?</h3>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-ink-muted">Stock list</label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(SOURCE_LABELS).map(([key, label]) => (
                <Pill key={key} active={filters.source === key} onClick={() => onChange({ ...filters, source: key })}>
                  {label}
                </Pill>
              ))}
            </div>
          </div>

          {filters.source === 'index' && (
            <div>
              <label className="mb-2 block text-sm font-medium text-ink-muted">Index</label>
              <div className="flex flex-wrap gap-2">
                {INDEX_OPTIONS.map((idx) => (
                  <Pill key={idx} active={filters.index === idx} onClick={() => onChange({ ...filters, index: idx })}>
                    {idx}
                  </Pill>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <label className="mb-2 block text-sm font-medium text-ink-muted">Up at least this much today</label>
            <div className="flex flex-wrap gap-2">
              {MIN_CHANGE_OPTIONS.map((pct) => (
                <Pill
                  key={pct}
                  active={filters.minChange === pct}
                  onClick={() => onChange({ ...filters, minChange: pct })}
                >
                  {pct === 0 ? 'Any' : `>= ${pct}%`}
                </Pill>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-ink-muted">How many stocks</label>
            <div className="flex flex-wrap gap-2">
              {TOP_N_OPTIONS.map((n) => (
                <Pill key={n} active={filters.topN === n} onClick={() => onChange({ ...filters, topN: n })}>
                  Top {n}
                </Pill>
              ))}
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={loading}
        className="mt-5 w-full rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
      >
        {loading ? 'Finding stocks…' : 'Find top stocks'}
      </button>
    </div>
  )
}
