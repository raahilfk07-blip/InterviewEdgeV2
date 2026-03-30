import type { InterviewType, QuestionCategory } from './types'

export interface ProgressEntry {
  id: string
  questionId: string
  questionText: string
  interviewType: InterviewType
  category: QuestionCategory
  overallScore: number
  contentScore: number
  structureScore: number
  communicationScore: number
  eyeContactPercent: number
  fillerCount: number
  wpm: number
  duration: number
  isMock: boolean
  mockSessionId?: string
  createdAt: string
}

const KEY = 'ie_history_v1'
const MAX_ENTRIES = 200

/** Keep first occurrence (newest-first lists keep the latest save). */
export function dedupeProgressById(entries: ProgressEntry[]): ProgressEntry[] {
  const seen = new Set<string>()
  const out: ProgressEntry[] = []
  for (const e of entries) {
    if (seen.has(e.id)) continue
    seen.add(e.id)
    out.push(e)
  }
  return out
}

export function saveProgress(entry: ProgressEntry): void {
  try {
    const history = getHistory()
    const without = history.filter((e) => e.id !== entry.id)
    without.unshift(entry)
    localStorage.setItem(KEY, JSON.stringify(without.slice(0, MAX_ENTRIES)))
  } catch {
    // localStorage unavailable or full — non-fatal
  }
}

/** Raw list (may contain legacy duplicate ids — prefer getHistory for display). */
function getHistoryRaw(): ProgressEntry[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as ProgressEntry[]) : []
  } catch {
    return []
  }
}

export function getHistory(): ProgressEntry[] {
  const raw = getHistoryRaw()
  const deduped = dedupeProgressById(raw)
  if (deduped.length !== raw.length) {
    try {
      localStorage.setItem(KEY, JSON.stringify(deduped))
    } catch {
      /* ignore */
    }
  }
  return deduped
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}

// ── Derived stats ──────────────────────────────────────────────────────────

export interface Stats {
  totalSessions: number
  avgOverall: number
  avgContent: number
  avgStructure: number
  avgCommunication: number
  avgEyeContact: number
  avgFillers: number
  avgWpm: number
  byType: Record<string, { avg: number; count: number }>
  byCategory: Record<string, { avg: number; count: number }>
  recentTrend: number[] // last 10 overall scores (oldest first)
  bestScore: number
  weakestArea: string
}

export function computeStats(history: ProgressEntry[]): Stats | null {
  if (!history.length) return null

  const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length

  const scores = {
    overall: history.map((e) => e.overallScore),
    content: history.map((e) => e.contentScore),
    structure: history.map((e) => e.structureScore),
    communication: history.map((e) => e.communicationScore),
    eye: history.map((e) => e.eyeContactPercent),
    fillers: history.map((e) => e.fillerCount),
    wpm: history.map((e) => e.wpm),
  }

  const byType: Record<string, { avg: number; count: number }> = {}
  const byCategory: Record<string, { avg: number; count: number }> = {}

  history.forEach((e) => {
    if (!byType[e.interviewType]) byType[e.interviewType] = { avg: 0, count: 0 }
    if (!byCategory[e.category]) byCategory[e.category] = { avg: 0, count: 0 }
    byType[e.interviewType].count++
    byType[e.interviewType].avg += e.overallScore
    byCategory[e.category].count++
    byCategory[e.category].avg += e.overallScore
  })

  Object.values(byType).forEach((v) => (v.avg = parseFloat((v.avg / v.count).toFixed(1))))
  Object.values(byCategory).forEach((v) => (v.avg = parseFloat((v.avg / v.count).toFixed(1))))

  const recentTrend = [...history]
    .slice(0, 10)
    .reverse()
    .map((e) => e.overallScore)

  const avgContent = parseFloat(avg(scores.content).toFixed(1))
  const avgStructure = parseFloat(avg(scores.structure).toFixed(1))
  const avgComm = parseFloat(avg(scores.communication).toFixed(1))

  const weakestArea =
    avgContent <= avgStructure && avgContent <= avgComm
      ? 'Content'
      : avgStructure <= avgContent && avgStructure <= avgComm
      ? 'Structure'
      : 'Communication'

  return {
    totalSessions: history.length,
    avgOverall: parseFloat(avg(scores.overall).toFixed(1)),
    avgContent,
    avgStructure,
    avgCommunication: avgComm,
    avgEyeContact: Math.round(avg(scores.eye)),
    avgFillers: parseFloat(avg(scores.fillers).toFixed(1)),
    avgWpm: Math.round(avg(scores.wpm)),
    byType,
    byCategory,
    recentTrend,
    bestScore: Math.max(...scores.overall),
    weakestArea,
  }
}
