import { scopedStorageKey } from './storage-scope'

export interface DrillResult {
  id: string
  weakSpot: string
  questionsCompleted: number
  avgScore: number
  previousAvg: number
  improvement: number
  completedAt: string
}

const BASE_KEY = 'ie_drills_v1'
const MAX = 50

function drillKey(userId?: string | null) {
  return scopedStorageKey(BASE_KEY, userId ?? null)
}

export function saveDrillResult(result: DrillResult, userId?: string | null): void {
  try {
    const existing = getDrillResults(userId)
    existing.unshift(result)
    localStorage.setItem(drillKey(userId), JSON.stringify(existing.slice(0, MAX)))
  } catch {}
}

export function getDrillResults(userId?: string | null): DrillResult[] {
  try {
    const raw = localStorage.getItem(drillKey(userId))
    return raw ? (JSON.parse(raw) as DrillResult[]) : []
  } catch {
    return []
  }
}

export function clearDrillResults(userId?: string | null): void {
  try {
    localStorage.removeItem(drillKey(userId))
  } catch {}
}
