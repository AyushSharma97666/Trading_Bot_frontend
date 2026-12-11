function ResultPill({ result }) {
  const classes =
    result === 'Yes'
      ? 'bg-positive/15 text-positive'
      : result === 'No'
        ? 'bg-negative/15 text-negative'
        : 'bg-neutral/15 text-neutral'
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${classes}`}>{result}</span>
}

export default function ScreenerMatrixTable({ matrix }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">{matrix.symbol}</h2>
          {matrix.company_name && <p className="text-sm text-ink-muted">{matrix.company_name}</p>}
        </div>
        <p className="text-sm text-ink-muted">
          Score: <span className="font-semibold text-ink">{matrix.score_text}</span>
          {matrix.source_url && (
            <>
              {' · '}
              <a href={matrix.source_url} target="_blank" rel="noreferrer" className="text-accent hover:underline">
                Source ↗
              </a>
            </>
          )}
        </p>
      </div>

      {matrix.checks.length === 0 ? (
        <p className="text-sm text-ink-muted">No fundamentals data available for this symbol.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-border text-left text-ink-muted">
                <th className="py-2 pr-2 font-medium">Parameter</th>
                <th className="py-2 pr-2 font-medium [font-variant-numeric:tabular-nums]">Latest</th>
                <th className="py-2 pr-2 font-medium [font-variant-numeric:tabular-nums]">Benchmark</th>
                <th className="py-2 font-medium">Result</th>
              </tr>
            </thead>
            <tbody>
              {matrix.checks.map((check) => (
                <tr key={check.parameter} className="border-b border-border/60">
                  <td className="py-2 pr-2 text-ink">{check.parameter}</td>
                  <td className="py-2 pr-2 text-ink-muted [font-variant-numeric:tabular-nums]">{check.latest}</td>
                  <td className="py-2 pr-2 text-ink-muted [font-variant-numeric:tabular-nums]">
                    {check.benchmark}
                  </td>
                  <td className="py-2">
                    <ResultPill result={check.result} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
