import { useId, useRef, useState } from 'react'
import {
  DOCUMENT_TABS,
  deepDiveBadge,
  getDefaultDocType,
  getSections,
  getUnavailableMessage,
  isMissing,
} from '../utils/concallSummary'
import Badge from './Badge'

function getNextTabIndex(key, currentIndex) {
  const lastIndex = DOCUMENT_TABS.length - 1
  switch (key) {
    case 'ArrowRight':
      return currentIndex === lastIndex ? 0 : currentIndex + 1
    case 'ArrowLeft':
      return currentIndex === 0 ? lastIndex : currentIndex - 1
    case 'Home':
      return 0
    case 'End':
      return lastIndex
    default:
      return null
  }
}

function DocumentTabs({ selected, onSelect, idPrefix }) {
  const tabRefs = useRef([])

  function handleKeyDown(event, index) {
    const nextIndex = getNextTabIndex(event.key, index)
    if (nextIndex === null) return
    event.preventDefault()
    onSelect(DOCUMENT_TABS[nextIndex].docType)
    tabRefs.current[nextIndex].focus()
  }

  return (
    <div role="tablist" aria-label="Concall document" className="mb-4 flex gap-2">
      {DOCUMENT_TABS.map(({ docType, label }, index) => {
        const isSelected = docType === selected
        return (
          <button
            key={docType}
            ref={(element) => {
              tabRefs.current[index] = element
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${docType}`}
            aria-selected={isSelected}
            aria-controls={`${idPrefix}-panel`}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onSelect(docType)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              isSelected
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-border bg-surface text-ink-muted hover:border-accent'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

function DocumentSummary({ document }) {
  const unavailableMessage = getUnavailableMessage(document)
  if (unavailableMessage) return <p className="text-sm text-ink-muted">{unavailableMessage}</p>

  const { headline, deep_dive_recommended: recommendation, deep_dive_reason: reason } = document.summary
  const badge = deepDiveBadge(recommendation)
  const { visible, missingLabels } = getSections(document)

  return (
    <div className="space-y-4 break-words">
      {!isMissing(headline) && <p className="font-display text-lg font-semibold leading-snug text-ink">{headline}</p>}

      {badge && (
        <div className="space-y-2">
          <Badge color={badge.color}>{badge.text}</Badge>
          {!isMissing(reason) && <p className="text-sm text-ink-muted">{reason}</p>}
        </div>
      )}

      {visible.map(({ label, text }) => (
        <section key={label} className="border-t border-border pt-4">
          <h3 className="text-sm font-semibold text-ink">{label}</h3>
          <p className="mt-1 text-sm leading-relaxed text-ink-muted">{text}</p>
        </section>
      ))}

      {missingLabels.length > 0 && (
        <p className="border-t border-border pt-4 text-xs text-ink-muted">
          Not mentioned in this document: {missingLabels.join(', ')}
        </p>
      )}
    </div>
  )
}

export default function ConcallSummaryCard({ concall }) {
  const [selected, setSelected] = useState(() => getDefaultDocType(concall.documents))
  const idPrefix = useId()
  const selectedDocument = concall.documents[selected]

  return (
    <div className="rounded-2xl border border-border bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="font-display text-lg font-semibold text-ink">Concall Summary</h2>
          {concall.concall_label && <p className="text-sm text-ink-muted">{concall.concall_label}</p>}
        </div>
        {selectedDocument.source_url && (
          <a
            href={selectedDocument.source_url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-accent hover:underline"
          >
            Source ↗
          </a>
        )}
      </div>

      <DocumentTabs selected={selected} onSelect={setSelected} idPrefix={idPrefix} />

      <div
        role="tabpanel"
        id={`${idPrefix}-panel`}
        aria-labelledby={`${idPrefix}-tab-${selected}`}
        tabIndex={0}
        className="rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        <DocumentSummary document={selectedDocument} />
      </div>

      <p className="mt-5 text-xs text-ink-muted">
        AI-generated from company filings. Verify against the source document.
      </p>
    </div>
  )
}
