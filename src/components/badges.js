export function changeBadge(pChange) {
  const color = pChange >= 0 ? 'green' : 'red'
  const sign = pChange >= 0 ? '+' : ''
  return { color, text: `${sign}${pChange.toFixed(2)}% today` }
}

export function volumeBadge(indication) {
  if (indication.startsWith('Above')) return { color: 'green', text: '🔊 Volume above average' }
  if (indication.startsWith('Below')) return { color: 'gray', text: '🔈 Volume below average' }
  return { color: 'gray', text: `Volume: ${indication}` }
}

export function scoreBadge(score) {
  if (score.status !== 'ok' || score.total == null) {
    return { color: 'gray', text: '⭐ Score unavailable' }
  }
  const ratio = score.total ? score.got / score.total : 0
  const color = ratio >= 0.7 ? 'green' : ratio >= 0.4 ? 'orange' : 'red'
  return { color, text: `⭐ Score ${score.got}/${score.total}` }
}
