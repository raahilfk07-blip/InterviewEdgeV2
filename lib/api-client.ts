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

/**
 * Parse JSON from a fetch Response. Gateways (Netlify, etc.) often return **plain text**
 * "Internal Server Error" on 5xx — `res.json()` then throws `Unexpected token`.
 */
export async function readJsonResponse<T>(res: Response): Promise<T> {
  const text = await res.text()
  let data: unknown
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    const snippet = text.replace(/\s+/g, ' ').trim().slice(0, 200)
    if (!res.ok) {
      throw new Error(
        snippet
          ? `Server error (${res.status}): ${snippet}`
          : `Server error (${res.status}). Check API keys, model access, and Netlify function logs.`
      )
    }
    throw new Error('The server returned an invalid response. Please try again.')
  }
  if (!res.ok) {
    const err = (data as { error?: string })?.error
    throw new Error(err || `Request failed (${res.status})`)
  }
  return data as T
}

/** Best-effort message from API JSON `{ error }` or plain text */
export async function readApiErrorMessage(res: Response): Promise<string> {
  const ct = res.headers.get('content-type') ?? ''
  try {
    if (ct.includes('application/json')) {
      const data = (await res.json()) as { error?: string; message?: string }
      if (typeof data?.error === 'string') return data.error
      if (typeof data?.message === 'string') return data.message
    } else {
      const text = await res.text()
      if (text.trim()) return text.slice(0, 300)
    }
  } catch {
    /* ignore */
  }
  return res.statusText || `Request failed (${res.status})`
}
