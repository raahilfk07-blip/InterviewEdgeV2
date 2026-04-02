import type { InterviewType, QuestionCategory } from './types'
import { scopedStorageKey } from './storage-scope'

/** Row shape from `public.responses` (browser or server select). */
export type ResponsesTableRow = {
  id: string
  question_id: string
  question_text: string
  question_type: string
  question_category: string
  overall_score: number | string | null
  content_score: number | null
  structure_score: number | null
  communication_score: number | null
  eye_contact_percent: number | null
  filler_count: number | null
  words_per_minute: number | null
  duration: number | null
  is_mock: boolean | null
  mock_session_id: string | null
  created_at: string
}

export function progressEntryFromSupabaseResponse(row: ResponsesTableRow): ProgressEntry {
  return {
    id: row.id,
    questionId: row.question_id,
    questionText: row.question_text,
    interviewType: row.question_type as InterviewType,
    category: row.question_category as QuestionCategory,
    overallScore: parseFloat(String(row.overall_score ?? 0)),
    contentScore: row.content_score ?? 0,
    structureScore: row.structure_score ?? 0,
    communicationScore: row.communication_score ?? 0,
    eyeContactPercent: row.eye_contact_percent ?? 0,
    fillerCount: row.filler_count ?? 0,
    wpm: row.words_per_minute ?? 0,
    duration: row.duration ?? 0,
    isMock: Boolean(row.is_mock),
    mockSessionId: row.mock_session_id ?? undefined,
    createdAt: row.created_at,
  }
}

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

const BASE_KEY = 'ie_history_v1'
/** Pre–user-scope single key (migrated once to scoped storage). */
const LEGACY_UNSCOPED_KEY = 'ie_history_v1'
const MAX_ENTRIES = 200

let legacyMigrated = false

function migrateLegacyOnce(): void {
  if (legacyMigrated || typeof localStorage === 'undefined') return
  legacyMigrated = true
  try {
    const legacy = localStorage.getItem(LEGACY_UNSCOPED_KEY)
    if (!legacy) return
    const guestKey = scopedStorageKey(BASE_KEY, null)
    if (!localStorage.getItem(guestKey)) {
      localStorage.setItem(guestKey, legacy)
    }
    localStorage.removeItem(LEGACY_UNSCOPED_KEY)
  } catch {
    /* ignore */
  }
}

function historyKey(userId: string | null | undefined): string {
  migrateLegacyOnce()
  return scopedStorageKey(BASE_KEY, userId)
}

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

/**
 * @param userId Supabase user id, or null/undefined for guest-only device history.
 */
export function saveProgress(entry: ProgressEntry, userId?: string | null): void {
  try {
    const key = historyKey(userId ?? null)
    const history = getHistory(userId)
    const without = history.filter((e) => e.id !== entry.id)
    without.unshift(entry)
    localStorage.setItem(key, JSON.stringify(without.slice(0, MAX_ENTRIES)))
  } catch {
    // localStorage unavailable or full — non-fatal
  }
}

function getHistoryRaw(userId: string | null | undefined): ProgressEntry[] {
  try {
    const raw = localStorage.getItem(historyKey(userId))
    return raw ? (JSON.parse(raw) as ProgressEntry[]) : []
  } catch {
    return []
  }
}

export function getHistory(userId?: string | null): ProgressEntry[] {
  const raw = getHistoryRaw(userId)
  const deduped = dedupeProgressById(raw)
  if (deduped.length !== raw.length) {
    try {
      localStorage.setItem(historyKey(userId ?? null), JSON.stringify(deduped))
    } catch {
      /* ignore */
    }
  }
  return deduped
}

export function clearHistory(userId?: string | null): void {
  try {
    localStorage.removeItem(historyKey(userId ?? null))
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
