import { scopedStorageKey } from './storage-scope'

interface StreakData {
  currentStreak: number
  longestStreak: number
  lastPracticeDate: string
  totalDaysPractised: number
  practiceHistory: string[]
  milestonesShown: number[]
}

const BASE_KEY = 'ie_streak_v1'

function streakKey(userId?: string | null) {
  return scopedStorageKey(BASE_KEY, userId ?? null)
}

function today(): string {
  return new Date().toISOString().split('T')[0]
}

function yesterday(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().split('T')[0]
}

function getRaw(userId?: string | null): StreakData {
  try {
    const raw = localStorage.getItem(streakKey(userId))
    if (raw) return JSON.parse(raw) as StreakData
  } catch {}
  return {
    currentStreak: 0,
    longestStreak: 0,
    lastPracticeDate: '',
    totalDaysPractised: 0,
    practiceHistory: [],
    milestonesShown: [],
  }
}

function save(data: StreakData, userId?: string | null): void {
  try {
    localStorage.setItem(streakKey(userId), JSON.stringify(data))
  } catch {}
}

/** Offline / guest streak only. Signed-in users should prefer Supabase `streaks` in UI. */
export function recordPractice(userId?: string | null): void {
  const data = getRaw(userId)
  const t = today()

  if (data.lastPracticeDate === t) return

  if (!data.practiceHistory.includes(t)) {
    data.practiceHistory.push(t)
    data.totalDaysPractised++
  }

  if (data.lastPracticeDate === yesterday()) {
    data.currentStreak++
  } else {
    data.currentStreak = 1
  }

  data.lastPracticeDate = t
  if (data.currentStreak > data.longestStreak) {
    data.longestStreak = data.currentStreak
  }

  save(data, userId)
}

export interface StreakState extends StreakData {
  streakActive: boolean
  practicedToday: boolean
}

export function getStreakData(userId?: string | null): StreakState {
  const data = getRaw(userId)
  const t = today()
  const y = yesterday()
  const practicedToday = data.lastPracticeDate === t
  const streakActive = data.lastPracticeDate === t || data.lastPracticeDate === y
  return {
    ...data,
    currentStreak: streakActive ? data.currentStreak : 0,
    streakActive,
    practicedToday,
  }
}

export interface WeekDay {
  date: string
  dayName: string
  practised: boolean
  isToday: boolean
}

export function getWeekView(userId?: string | null): WeekDay[] {
  const data = getRaw(userId)
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
  const t = today()
  const days: WeekDay[] = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = d.toISOString().split('T')[0]
    days.push({
      date: dateStr,
      dayName: dayNames[d.getDay()],
      practised: data.practiceHistory.includes(dateStr),
      isToday: dateStr === t,
    })
  }
  return days
}

export function getUnshownMilestone(userId?: string | null): number | null {
  const data = getRaw(userId)
  const milestones = [3, 7, 14, 30, 60, 100]
  for (const m of milestones) {
    if (data.currentStreak >= m && !data.milestonesShown.includes(m)) {
      data.milestonesShown.push(m)
      save(data, userId)
      return m
    }
  }
  return null
}
