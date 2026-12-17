export const DOCUMENT_TABS = [
  { docType: 'transcript', label: 'Transcript' },
  { docType: 'ppt', label: 'Presentation' },
]

const SUMMARY_SECTIONS = [
  { key: 'future_growth_outlook', label: 'Growth outlook' },
  { key: 'segment_performance', label: 'Segment performance' },
  { key: 'order_book_expansion', label: 'Order book' },
  { key: 'capacity_and_investment', label: 'Capacity & investment' },
  { key: 'new_developments', label: 'New developments' },
  { key: 'capital_allocation_and_returns', label: 'Capital allocation & returns' },
  { key: 'risks_and_headwinds', label: 'Risks & headwinds' },
]

// Shown when present, but never reported as missing.
const OPTIONAL_SECTIONS = [
  { key: 'management_tone', label: 'Management tone' },
  { key: 'guidance_changed_in_qa', label: 'Guidance changes in Q&A' },
]

const DEEP_DIVE_COLORS = { Yes: 'green', Maybe: 'orange', No: 'gray' }

const STATUS_MESSAGES = {
  not_available: 'The company has not published this document.',
  not_extracted: 'Summary not generated yet.',
  failed: 'This document could not be downloaded.',
}
const NO_SUMMARY_MESSAGE = 'No summary available for this document.'

export function isMissing(value) {
  const text = (value ?? '').trim()
  return text === '' || /^not mentioned\.?$/i.test(text)
}

export function getSections(document) {
  const sections = SUMMARY_SECTIONS.map(({ key, label }) => ({ label, text: document.summary[key] }))
  const optionalSections = OPTIONAL_SECTIONS.map(({ key, label }) => ({ label, text: document[key] }))
  return {
    visible: [...sections, ...optionalSections].filter(({ text }) => !isMissing(text)),
    missingLabels: sections.filter(({ text }) => isMissing(text)).map(({ label }) => label),
  }
}

// Why a document has no summary to show, or null when it has one.
export function getUnavailableMessage(document) {
  if (document.status === 'available' && document.summary) return null
  return STATUS_MESSAGES[document.status] ?? NO_SUMMARY_MESSAGE
}

export function getDefaultDocType(documents) {
  const firstAvailable = DOCUMENT_TABS.find(({ docType }) => documents[docType].status === 'available')
  return (firstAvailable ?? DOCUMENT_TABS[0]).docType
}

export function deepDiveBadge(recommendation) {
  const color = DEEP_DIVE_COLORS[recommendation]
  return color ? { color, text: `Deep dive recommended: ${recommendation}` } : null
}
