/**
 * Temporary store for AI-generated CV questions.
 * Uses sessionStorage — survives navigation within the tab but not a full refresh.
 */
import type { Question } from './types'

const KEY = 'ie_cv_questions_v1'

export function saveCVQuestions(questions: Question[]): void {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(questions))
  } catch {}
}

export function getCVQuestions(): Question[] {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as Question[]) : []
  } catch {
    return []
  }
}

export function getCVQuestion(id: string): Question | undefined {
  return getCVQuestions().find((q) => q.id === id)
}

export function clearCVQuestions(): void {
  try {
    sessionStorage.removeItem(KEY)
  } catch {}
}

// ── CV Mock Queue ────────────────────────────────────────────────────────────
const QUEUE_KEY = 'cv_mock_queue'

export function saveCVMockQueue(ids: string[]): void {
  try {
    sessionStorage.setItem(QUEUE_KEY, JSON.stringify(ids))
  } catch {}
}

export function getCVMockQueue(): string[] {
  try {
    const raw = sessionStorage.getItem(QUEUE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export function shiftCVMockQueue(): string | undefined {
  const queue = getCVMockQueue()
  if (!queue.length) return undefined
  const [next, ...rest] = queue
  try {
    if (rest.length) {
      sessionStorage.setItem(QUEUE_KEY, JSON.stringify(rest))
    } else {
      sessionStorage.removeItem(QUEUE_KEY)
    }
  } catch {}
  return next
}

export function clearCVMockQueue(): void {
  try {
    sessionStorage.removeItem(QUEUE_KEY)
  } catch {}
}
