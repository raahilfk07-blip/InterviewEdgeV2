export interface DrillResult {
  id: string
  weakSpot: string
  questionsCompleted: number
  avgScore: number
  previousAvg: number
  improvement: number
  completedAt: string
}

const KEY = 'ie_drills_v1'
const MAX = 50

export function saveDrillResult(result: DrillResult): void {
  try {
    const existing = getDrillResults()
    existing.unshift(result)
    localStorage.setItem(KEY, JSON.stringify(existing.slice(0, MAX)))
  } catch {}
}

export function getDrillResults(): DrillResult[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as DrillResult[]) : []
  } catch {
    return []
  }
}

export function clearDrillResults(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}
