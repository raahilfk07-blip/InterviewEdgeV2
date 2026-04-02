/**
 * Temporary store for AI-generated CV questions — sessionStorage, scoped per user/guest
 * so switching accounts does not leak another user's in-tab queue.
 */
import type { Question } from './types'
import { scopedStorageKey } from './storage-scope'

const CV_Q_BASE = 'ie_cv_questions_v1'
const QUEUE_BASE = 'ie_cv_mock_queue_v1'

function questionsKey(userId?: string | null) {
  return scopedStorageKey(CV_Q_BASE, userId ?? null)
}

function queueKey(userId?: string | null) {
  return scopedStorageKey(QUEUE_BASE, userId ?? null)
}

export function saveCVQuestions(questions: Question[], userId?: string | null): void {
  try {
    sessionStorage.setItem(questionsKey(userId), JSON.stringify(questions))
  } catch {}
}

export function getCVQuestions(userId?: string | null): Question[] {
  try {
    const raw = sessionStorage.getItem(questionsKey(userId))
    return raw ? (JSON.parse(raw) as Question[]) : []
  } catch {
    return []
  }
}

export function getCVQuestion(id: string, userId?: string | null): Question | undefined {
  return getCVQuestions(userId).find((q) => q.id === id)
}

export function clearCVQuestions(userId?: string | null): void {
  try {
    sessionStorage.removeItem(questionsKey(userId))
  } catch {}
}

export function saveCVMockQueue(ids: string[], userId?: string | null): void {
  try {
    sessionStorage.setItem(queueKey(userId), JSON.stringify(ids))
  } catch {}
}

export function getCVMockQueue(userId?: string | null): string[] {
  try {
    const raw = sessionStorage.getItem(queueKey(userId))
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export function shiftCVMockQueue(userId?: string | null): string | undefined {
  const queue = getCVMockQueue(userId)
  if (!queue.length) return undefined
  const [next, ...rest] = queue
  try {
    if (rest.length) {
      sessionStorage.setItem(queueKey(userId), JSON.stringify(rest))
    } else {
      sessionStorage.removeItem(queueKey(userId))
    }
  } catch {}
  return next
}

export function clearCVMockQueue(userId?: string | null): void {
  try {
    sessionStorage.removeItem(queueKey(userId))
  } catch {}
}
