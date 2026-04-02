/**
 * In-memory store for multi-question mock interview sessions.
 * Extends the single-question sessionStore pattern.
 */
import type { SessionResponse } from './types'
import { scopedStorageKey } from './storage-scope'

interface MockStore {
  sessionId: string | null
  responses: SessionResponse[]
}

const store: MockStore = { sessionId: null, responses: [] }

const MOCK_SESSION_BASE = 'ie_last_mock_session'

function mockSessionKey(userId?: string | null) {
  return scopedStorageKey(MOCK_SESSION_BASE, userId ?? null)
}

function revokeResponseUrls(responses: SessionResponse[]): void {
  responses.forEach((r) => {
    if (r.videoUrl?.startsWith('blob:')) URL.revokeObjectURL(r.videoUrl)
  })
}

export const mockStore = {
  startSession: (id: string) => {
    revokeResponseUrls(store.responses)
    store.sessionId = id
    store.responses = []
  },

  addResponse: (r: SessionResponse) => {
    store.responses.push(r)
  },

  getSession: (): MockStore => ({ ...store }),

  getResponses: (): SessionResponse[] => store.responses,

  clear: () => {
    revokeResponseUrls(store.responses)
    store.sessionId = null
    store.responses = []
  },

  persist: (userId?: string | null) => {
    try {
      const slim = store.responses.map(({ videoUrl: _v, ...r }) => r)
      localStorage.setItem(mockSessionKey(userId), JSON.stringify({ sessionId: store.sessionId, responses: slim }))
    } catch {}
  },

  recover: (userId?: string | null): MockStore | null => {
    if (store.responses.length) return { ...store }
    try {
      const raw = localStorage.getItem(mockSessionKey(userId))
      if (raw) return JSON.parse(raw) as MockStore
      const legacy = localStorage.getItem('last_mock_session')
      if (legacy) return JSON.parse(legacy) as MockStore
    } catch {}
    return null
  },
}
