/**
 * In-memory store for the current interview session.
 * Survives client-side navigation within the same browser tab.
 * Video blob is cleared on page refresh (expected behaviour for MVP).
 * Response data is persisted per-ID in localStorage for refresh recovery (scoped by user).
 */

import type { SessionResponse } from './types'
import { scopedStorageKey } from './storage-scope'

interface Store {
  videoBlob: Blob | null
  response: SessionResponse | null
}

const store: Store = {
  videoBlob: null,
  response: null,
}

function responseLsKey(id: string, userId: string | null | undefined) {
  return scopedStorageKey(`ie_sess_resp_${id}`, userId ?? null)
}

function lastIdLsKey(userId: string | null | undefined) {
  return scopedStorageKey('ie_last_response_id', userId ?? null)
}

/** Legacy unscoped keys (one-time read fallback). */
function legacyResponseKey(id: string) {
  return `response_${id}`
}
const LEGACY_LAST_ID = 'last_response_id'

export const sessionStore = {
  setVideoBlob: (blob: Blob) => {
    if (store.response?.videoUrl) {
      URL.revokeObjectURL(store.response.videoUrl)
    }
    store.videoBlob = blob
  },

  getVideoBlob: () => store.videoBlob,

  setResponse: (response: SessionResponse, userId?: string | null) => {
    store.response = response
    const { videoUrl: _v, ...persistable } = response
    const uid = userId ?? null
    const write = (payload: Omit<SessionResponse, 'videoUrl'>) => {
      localStorage.setItem(responseLsKey(response.id, uid), JSON.stringify(payload))
      localStorage.setItem(lastIdLsKey(uid), response.id)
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

  getResponse: (id?: string, userId?: string | null): SessionResponse | null => {
    const uid = userId ?? null
    if (store.response && (!id || store.response.id === id)) return store.response
    try {
      const targetId = id ?? localStorage.getItem(lastIdLsKey(uid))
      if (targetId) {
        let raw = localStorage.getItem(responseLsKey(targetId, uid))
        if (!raw) raw = localStorage.getItem(legacyResponseKey(targetId))
        if (raw) {
          return JSON.parse(raw) as SessionResponse
        }
      }
    } catch {
      /* ignore */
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
