/**
 * In-memory store for the current interview session.
 * Survives client-side navigation within the same browser tab.
 * Video blob is cleared on page refresh (expected behaviour for MVP).
 * Response data is persisted per-ID in localStorage for refresh recovery.
 */

import type { SessionResponse } from './types'

interface Store {
  videoBlob: Blob | null
  response: SessionResponse | null
}

const store: Store = {
  videoBlob: null,
  response: null,
}

export const sessionStore = {
  setVideoBlob: (blob: Blob) => {
    if (store.response?.videoUrl) {
      URL.revokeObjectURL(store.response.videoUrl)
    }
    store.videoBlob = blob
  },

  getVideoBlob: () => store.videoBlob,

  setResponse: (response: SessionResponse) => {
    store.response = response
    const { videoUrl: _v, ...persistable } = response
    const write = (payload: Omit<SessionResponse, 'videoUrl'>) => {
      localStorage.setItem(`response_${response.id}`, JSON.stringify(payload))
      localStorage.setItem('last_response_id', response.id)
    }
    try {
      write(persistable)
    } catch (err) {
      const isQuota =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014)
      if (isQuota && persistable.transcript.length > 4000) {
        try {
          write({
            ...persistable,
            transcript: `${persistable.transcript.slice(0, 12000)}\n\n[Transcript truncated for storage.]`,
          })
        } catch {
          // Still full — drop gaze trace, then transcript
          try {
            const { gazeTimeline: _g, ...rest } = persistable
            write({ ...rest, transcript: '' })
          } catch {
            /* ignore */
          }
        }
      }
    }
  },

  getResponse: (id?: string): SessionResponse | null => {
    // Return in-memory version if it matches
    if (store.response && (!id || store.response.id === id)) return store.response
    // Fallback: recover from localStorage
    try {
      const targetId = id ?? localStorage.getItem('last_response_id')
      if (targetId) {
        const raw = localStorage.getItem(`response_${targetId}`)
        if (raw) return JSON.parse(raw) as SessionResponse
      }
    } catch {
      // Ignore parse errors
    }
    return null
  },

  clear: () => {
    if (store.response?.videoUrl) {
      URL.revokeObjectURL(store.response.videoUrl)
    }
    store.videoBlob = null
    store.response = null
  },
}
