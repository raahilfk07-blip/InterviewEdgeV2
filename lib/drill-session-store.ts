/**
 * Stores the current drill session in sessionStorage.
 * Survives navigation within the tab but not a full page refresh.
 */
import type { DrillPlan } from './weak-spot-engine'

const PLAN_KEY = 'ie_drill_plan_v1'
const QUEUE_KEY = 'ie_drill_queue_v1'
const SCORES_KEY = 'ie_drill_scores_v1'

export function saveDrillPlan(plan: DrillPlan): void {
  try {
    sessionStorage.setItem(PLAN_KEY, JSON.stringify(plan))
    sessionStorage.setItem(QUEUE_KEY, JSON.stringify(plan.questions.map((q) => q.id)))
    sessionStorage.setItem(SCORES_KEY, JSON.stringify([]))
  } catch {}
}

export function getDrillPlan(): DrillPlan | null {
  try {
    const raw = sessionStorage.getItem(PLAN_KEY)
    return raw ? (JSON.parse(raw) as DrillPlan) : null
  } catch {
    return null
  }
}

export function getDrillQueue(): string[] {
  try {
    const raw = sessionStorage.getItem(QUEUE_KEY)
    return raw ? (JSON.parse(raw) as string[]) : []
  } catch {
    return []
  }
}

export function shiftDrillQueue(): string | undefined {
  const queue = getDrillQueue()
  if (!queue.length) return undefined
  const [next, ...rest] = queue
  try {
    sessionStorage.setItem(QUEUE_KEY, JSON.stringify(rest))
  } catch {}
  return next
}

export function recordDrillScore(score: number): void {
  try {
    const raw = sessionStorage.getItem(SCORES_KEY)
    const scores: number[] = raw ? JSON.parse(raw) : []
    scores.push(score)
    sessionStorage.setItem(SCORES_KEY, JSON.stringify(scores))
  } catch {}
}

export function getDrillScores(): number[] {
  try {
    const raw = sessionStorage.getItem(SCORES_KEY)
    return raw ? (JSON.parse(raw) as number[]) : []
  } catch {
    return []
  }
}

export function clearDrillSession(): void {
  try {
    sessionStorage.removeItem(PLAN_KEY)
    sessionStorage.removeItem(QUEUE_KEY)
    sessionStorage.removeItem(SCORES_KEY)
  } catch {}
}
