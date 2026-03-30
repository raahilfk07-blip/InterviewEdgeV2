/**
 * Shared resilient fetch for browser → Next.js API routes.
 * Retries on 5xx/429 and network errors; does not retry 4xx (except caller can pass more attempts for edge cases).
 */

const DEFAULT_TIMEOUT_MS = 90_000
/** Matches prior interview/mock behaviour: one retry after transient failure */
const DEFAULT_RETRIES = 1

export async function fetchWithRetry(
  url: string,
  options: RequestInit,
  retries = DEFAULT_RETRIES,
  timeoutMs = DEFAULT_TIMEOUT_MS
): Promise<Response> {
  let lastErr: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const res = await fetch(url, { ...options, signal: controller.signal })
      clearTimeout(timeout)
      if (res.ok || attempt === retries) return res
      if (res.status >= 500 || res.status === 429) {
        await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
        continue
      }
      return res
    } catch (err) {
      clearTimeout(timeout)
      lastErr = err
      if (attempt === retries) throw err
      await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)))
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('Request failed after retries')
}
