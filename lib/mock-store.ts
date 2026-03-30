/**
 * In-memory store for multi-question mock interview sessions.
 * Extends the single-question sessionStore pattern.
 */
import type { SessionResponse } from './types'

interface MockStore {
  sessionId: string | null
  responses: SessionResponse[]
}

const store: MockStore = { sessionId: null, responses: [] }

export const mockStore = {
  startSession: (id: string) => {
    store.sessionId = id
    store.responses = []
  },

  addResponse: (r: SessionResponse) => {
    store.responses.push(r)
  },

  getSession: (): MockStore => ({ ...store }),

  getResponses: (): SessionResponse[] => store.responses,

  clear: () => {
    store.sessionId = null
    store.responses = []
  },

  persist: () => {
    try {
      const slim = store.responses.map(({ videoUrl: _v, ...r }) => r)
      localStorage.setItem('last_mock_session', JSON.stringify({ sessionId: store.sessionId, responses: slim }))
    } catch {}
  },

  recover: (): MockStore | null => {
    if (store.responses.length) return { ...store }
    try {
      const raw = localStorage.getItem('last_mock_session')
      if (raw) return JSON.parse(raw) as MockStore
    } catch {}
    return null
  },
}
