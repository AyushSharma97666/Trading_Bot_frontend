// Client for the concall insights API (lambdas/concall_insights_api), which
// sits behind its own API Gateway, separate from tradingApi.js.
import { getJson, requireBaseUrl } from './httpClient'

export async function fetchConcallInsights(symbol) {
  const baseUrl = requireBaseUrl(import.meta.env.VITE_CONCALL_API_BASE_URL, 'VITE_CONCALL_API_BASE_URL')
  return getJson(`${baseUrl}/concalls/${encodeURIComponent(symbol)}`)
}
