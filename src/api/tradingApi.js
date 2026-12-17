import { getJson, requireBaseUrl } from './httpClient'

// Base URL for the Trading Platform backend (same Lambda as
// aws webpage/lambda/standalone_lambda_function.py), set via
// VITE_API_BASE_URL in .env - see .env.example.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

async function getTradingJson(path) {
  return getJson(`${requireBaseUrl(API_BASE_URL, 'VITE_API_BASE_URL')}${path}`)
}

export function buildTopStocksParams(filters) {
  const params = new URLSearchParams({
    source: filters.source,
    minChange: String(filters.minChange),
    topN: String(filters.topN),
  })
  if (filters.source === 'index') {
    params.set('index', filters.index)
  }
  return params
}

export async function fetchTopStocks(filters) {
  const params = buildTopStocksParams(filters)
  return getTradingJson(`/top-stocks?${params}`)
}

export async function fetchScreenerMatrix(symbol, { force = false } = {}) {
  const params = force ? '?force=true' : ''
  return getTradingJson(`/screener/${encodeURIComponent(symbol)}${params}`)
}

export async function fetchHealth() {
  return getTradingJson('/health')
}
