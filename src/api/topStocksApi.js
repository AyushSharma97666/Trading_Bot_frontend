import { getMockTopStocks } from '../mocks/mockTopStocks'

// Unset today -> the UI runs entirely on mock data. Once the real backend
// exists, set VITE_API_BASE_URL (in .env, or as an Amplify environment
// variable) and this file automatically switches to the real API — no
// other code in the app needs to change.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL

// So the loading state is visible even against instant mock data.
const MOCK_DELAY_MS = 500

export async function fetchTopStocks(filters) {
  if (!API_BASE_URL) {
    await new Promise((resolve) => setTimeout(resolve, MOCK_DELAY_MS))
    return getMockTopStocks(filters)
  }

  const params = new URLSearchParams({
    source: filters.source,
    index: filters.index,
    minChange: String(filters.minChange),
    topN: String(filters.topN),
  })

  const response = await fetch(`${API_BASE_URL}/top-stocks?${params}`)
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`)
  }
  return response.json()
}
