import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchConcallInsights } from '../api/concallApi'

const BASE_URL = 'https://api.example.com/dev'

function stubFetch(status, body) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(body, { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

beforeEach(() => {
  vi.stubEnv('VITE_CONCALL_API_BASE_URL', BASE_URL)
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('fetchConcallInsights', () => {
  it('encodes the symbol and returns the JSON body', async () => {
    const fetchMock = stubFetch(200, '{"symbol":"M&M"}')
    await expect(fetchConcallInsights('M&M')).resolves.toEqual({ symbol: 'M&M' })
    expect(fetchMock).toHaveBeenCalledWith(`${BASE_URL}/concalls/M%26M`)
  })

  it('attaches the HTTP status and API message to the error', async () => {
    stubFetch(404, '{"detail":"No concall insights found"}')
    await expect(fetchConcallInsights('XYZ')).rejects.toMatchObject({
      status: 404,
      message: 'No concall insights found',
    })
  })

  it('still reports the status when the error body is not JSON', async () => {
    stubFetch(502, 'Bad gateway')
    await expect(fetchConcallInsights('XYZ')).rejects.toMatchObject({ status: 502, message: 'Request failed: 502' })
  })

  it('fails without calling the network when the env var is unset', async () => {
    vi.stubEnv('VITE_CONCALL_API_BASE_URL', '')
    const fetchMock = stubFetch(200, '{}')
    await expect(fetchConcallInsights('TCS')).rejects.toThrow('VITE_CONCALL_API_BASE_URL is not set')
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
