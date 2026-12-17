// Fetch and error handling shared by every backend this app talks to.
export function requireBaseUrl(baseUrl, envVarName) {
  if (!baseUrl) {
    throw new Error(`${envVarName} is not set. Copy .env.example to .env and set it.`)
  }
  return baseUrl
}

export async function getJson(url) {
  const response = await fetch(url)
  if (!response.ok) {
    const body = await response.json().catch(() => null)
    const error = new Error(body?.detail || `Request failed: ${response.status}`)
    error.status = response.status
    throw error
  }
  return response.json()
}
