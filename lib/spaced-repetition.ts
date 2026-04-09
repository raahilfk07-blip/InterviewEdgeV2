/**
 * Spaced repetition engine for interview questions.
 * Based on SM-2 algorithm adapted for interview practice.
 *
 * Each question the user has attempted gets a mastery record.
 * Questions due for review are prioritised in question selection.
 */

import { scopedStorageKey } from './storage-scope'

export interface QuestionMastery {
  questionId: string
  /** Last overall score (0-10) */
  lastScore: number
  /** Number of times practiced */
  attemptCount: number
  /** Days until next scheduled review */
  interval: number
  /** SM-2 ease factor (starts at 2.5, adjusts based on performance) */
  easeFactor: number
  /** ISO date string of last practice */
  lastPracticedAt: string
  /** ISO date string of next scheduled review */
  nextReviewAt: string
  /** Best score ever achieved */
  bestScore: number
  /** Consecutive times scored >= 7 (mastery streak) */
  masteryStreak: number
  /** Interview type this question belongs to */
  interviewType: string
  /** Category of the question */
  category: string
}

export interface SpacedRepetitionState {
  masteryRecords: Record<string, QuestionMastery>
  /** ISO date of last full review */
  lastUpdated: string
}

const BASE_KEY = 'ie_spaced_rep_v1'
const MAX_RECORDS = 500

function srKey(userId?: string | null): string {
  return scopedStorageKey(BASE_KEY, userId ?? null)
}

function getState(userId?: string | null): SpacedRepetitionState {
  try {
    const raw = localStorage.getItem(srKey(userId))
    if (raw) return JSON.parse(raw) as SpacedRepetitionState
  } catch {}
  return { masteryRecords: {}, lastUpdated: new Date().toISOString() }
}

function saveState(state: SpacedRepetitionState, userId?: string | null): void {
  try {
    state.lastUpdated = new Date().toISOString()
    localStorage.setItem(srKey(userId), JSON.stringify(state))
  } catch {}
}

/**
 * Update mastery after a practice attempt.
 * Adapted SM-2 algorithm:
 * - Score 0-3: reset interval to 0.5 days (failed, need immediate review)
 * - Score 4-5: small interval increase (borderline)
 * - Score 6-7: moderate interval increase (adequate)
 * - Score 8-10: large interval increase (strong, space it out)
 */
export function recordQuestionAttempt(
  questionId: string,
  score: number,
  interviewType: string,
  category: string,
  userId?: string | null
): void {
  const state = getState(userId)
  const existing = state.masteryRecords[questionId]
  const now = new Date()
  const todayStr = now.toISOString()

  let interval: number
  let easeFactor: number
  let masteryStreak: number

  if (!existing) {
    // First attempt
    easeFactor = 2.5
    masteryStreak = score >= 7 ? 1 : 0

    if (score >= 8) {
      interval = 4 // Strong first attempt: review in 4 days
    } else if (score >= 6) {
      interval = 2 // Adequate: review in 2 days
    } else if (score >= 4) {
      interval = 1 // Borderline: review tomorrow
    } else {
      interval = 0.5 // Failed: review same day or next session
    }
  } else {
    easeFactor = existing.easeFactor
    masteryStreak = existing.masteryStreak

    // Adjust ease factor based on score (SM-2 inspired)
    if (score >= 8) {
      easeFactor = Math.min(3.0, easeFactor + 0.15)
      masteryStreak++
    } else if (score >= 6) {
      easeFactor = Math.max(1.3, easeFactor + 0.05)
      masteryStreak = score >= 7 ? masteryStreak + 1 : 0
    } else if (score >= 4) {
      easeFactor = Math.max(1.3, easeFactor - 0.15)
      masteryStreak = 0
    } else {
      easeFactor = Math.max(1.3, easeFactor - 0.3)
      masteryStreak = 0
    }

    // Calculate new interval
    if (score < 4) {
      interval = 0.5 // Reset: review very soon
    } else if (score < 6) {
      interval = 1 // Borderline: review next day
    } else {
      // Good or great: multiply previous interval by ease factor
      interval = Math.round(existing.interval * easeFactor)
      // Cap at 30 days — interview prep should not go months without review
      interval = Math.min(30, Math.max(1, interval))
    }
  }

  const nextReview = new Date(now)
  nextReview.setDate(nextReview.getDate() + Math.ceil(interval))

  state.masteryRecords[questionId] = {
    questionId,
    lastScore: score,
    attemptCount: (existing?.attemptCount ?? 0) + 1,
    interval,
    easeFactor,
    lastPracticedAt: todayStr,
    nextReviewAt: nextReview.toISOString(),
    bestScore: Math.max(score, existing?.bestScore ?? 0),
    masteryStreak,
    interviewType,
    category,
  }

  // Evict oldest records if over limit
  const keys = Object.keys(state.masteryRecords)
  if (keys.length > MAX_RECORDS) {
    const sorted = keys
      .map(k => ({ k, d: state.masteryRecords[k].lastPracticedAt }))
      .sort((a, b) => a.d.localeCompare(b.d))
    for (let i = 0; i < keys.length - MAX_RECORDS; i++) {
      delete state.masteryRecords[sorted[i].k]
    }
  }

  saveState(state, userId)
}

/**
 * Get questions that are due for review (nextReviewAt <= now).
 * Returns question IDs sorted by priority:
 * 1. Overdue items (most overdue first)
 * 2. Items with lowest scores
 * 3. Items practiced least recently
 */
export function getDueQuestionIds(
  interviewType?: string,
  category?: string,
  userId?: string | null
): string[] {
  const state = getState(userId)
  const now = new Date().toISOString()

  const records = Object.values(state.masteryRecords).filter(r => {
    if (interviewType && r.interviewType !== interviewType) return false
    if (category && category !== 'Any' && r.category !== category) return false
    return r.nextReviewAt <= now
  })

  // Sort: most overdue first, then lowest score, then oldest practice
  records.sort((a, b) => {
    // Priority 1: how overdue (days past nextReviewAt)
    const overdueA = (Date.now() - new Date(a.nextReviewAt).getTime()) / 86400000
    const overdueB = (Date.now() - new Date(b.nextReviewAt).getTime()) / 86400000
    if (Math.abs(overdueA - overdueB) > 0.5) return overdueB - overdueA

    // Priority 2: lowest score first
    if (a.lastScore !== b.lastScore) return a.lastScore - b.lastScore

    // Priority 3: least recently practiced
    return a.lastPracticedAt.localeCompare(b.lastPracticedAt)
  })

  return records.map(r => r.questionId)
}

/**
 * Get questions the user has never attempted.
 */
export function getUnseenQuestionIds(
  allQuestionIds: string[],
  userId?: string | null
): string[] {
  const state = getState(userId)
  return allQuestionIds.filter(id => !state.masteryRecords[id])
}

/**
 * Get mastery record for a specific question.
 */
export function getQuestionMastery(questionId: string, userId?: string | null): QuestionMastery | null {
  const state = getState(userId)
  return state.masteryRecords[questionId] ?? null
}

/**
 * Get summary stats for the spaced repetition system.
 */
export function getSpacedRepStats(userId?: string | null): {
  totalAttempted: number
  totalDue: number
  totalMastered: number
  averageMastery: number
  weakestQuestions: QuestionMastery[]
} {
  const state = getState(userId)
  const records = Object.values(state.masteryRecords)
  const now = new Date().toISOString()

  const due = records.filter(r => r.nextReviewAt <= now)
  const mastered = records.filter(r => r.masteryStreak >= 3 && r.lastScore >= 7)
  const avgMastery = records.length > 0
    ? records.reduce((sum, r) => sum + r.lastScore, 0) / records.length
    : 0

  const weakest = [...records]
    .sort((a, b) => a.lastScore - b.lastScore)
    .slice(0, 5)

  return {
    totalAttempted: records.length,
    totalDue: due.length,
    totalMastered: mastered.length,
    averageMastery: parseFloat(avgMastery.toFixed(1)),
    weakestQuestions: weakest,
  }
}

/**
 * Master question selector that combines spaced repetition with adaptive difficulty.
 * Priority order:
 * 1. Due questions (spaced repetition says review now)
 * 2. Unseen questions (never attempted)
 * 3. Random from pool (fallback)
 */
export function selectNextQuestion(
  allQuestions: { id: string; type: string; category: string; difficulty: string }[],
  interviewType?: string,
  category?: string,
  recentHistory?: { questionId: string; overallScore: number }[],
  userId?: string | null
): string | null {
  // Filter pool
  const pool = allQuestions.filter(q => {
    if (interviewType && q.type !== interviewType) return false
    if (category && category !== 'Any' && q.category !== category) return false
    return true
  })
  if (pool.length === 0) return null

  // Avoid the last 3 questions practiced (variety)
  const recentIds = new Set((recentHistory ?? []).slice(0, 3).map(h => h.questionId))

  // Priority 1: Due for review
  const dueIds = getDueQuestionIds(interviewType, category, userId)
  const dueAndFresh = dueIds.filter(id => !recentIds.has(id) && pool.some(q => q.id === id))
  if (dueAndFresh.length > 0) return dueAndFresh[0]

  // Priority 2: Never attempted
  const unseenIds = getUnseenQuestionIds(pool.map(q => q.id), userId)
  const unseenAndFresh = unseenIds.filter(id => !recentIds.has(id))
  if (unseenAndFresh.length > 0) {
    // Pick from unseen, preferring Medium difficulty
    const unseenQuestions = pool.filter(q => unseenAndFresh.includes(q.id))
    const mediums = unseenQuestions.filter(q => q.difficulty === 'Medium')
    const target = mediums.length > 0 ? mediums : unseenQuestions
    return target[Math.floor(Math.random() * target.length)].id
  }

  // Priority 3: Random from pool, avoiding recent
  const freshPool = pool.filter(q => !recentIds.has(q.id))
  const finalPool = freshPool.length >= 3 ? freshPool : pool
  return finalPool[Math.floor(Math.random() * finalPool.length)].id
}
