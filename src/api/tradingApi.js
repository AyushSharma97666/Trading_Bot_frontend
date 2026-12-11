// Base URL for the Trading Platform backend (same Lambda as
// aws webpage/lambda/standalone_lambda_function.py), set via
// VITE_API_BASE_URL in .env - see .env.example.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

function requireApiBaseUrl() {
  if (!API_BASE_URL) {
    throw new Error('VITE_API_BASE_URL is not set. Copy .env.example to .env and set it.')
  }
  return API_BASE_URL
}

async function getJson(path) {
  const response = await fetch(`${requireApiBaseUrl()}${path}`)
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new Error(body?.detail || `Request failed: ${response.status}`)
  }
  return response.json()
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
  return getJson(`/top-stocks?${params}`)
}

export async function fetchScreenerMatrix(symbol, { force = false } = {}) {
  const params = force ? '?force=true' : ''
  return getJson(`/screener/${encodeURIComponent(symbol)}${params}`)
}

export async function fetchHealth() {
  return getJson('/health')
}
