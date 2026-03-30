interface StreakData {
  currentStreak: number
  longestStreak: number
  lastPracticeDate: string
  totalDaysPractised: number
  practiceHistory: string[]
  milestonesShown: number[]
}

const KEY = 'ie_streak_v1'

function today(): string {
  return new Date().toISOString().split('T')[0]
}

function yesterday(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().split('T')[0]
}

function getRaw(): StreakData {
  try {
    const raw = localStorage.getItem(KEY)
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

function save(data: StreakData): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {}
}

export function recordPractice(): void {
  const data = getRaw()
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

  save(data)
}

export interface StreakState extends StreakData {
  streakActive: boolean
  practicedToday: boolean
}

export function getStreakData(): StreakState {
  const data = getRaw()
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

export function getWeekView(): WeekDay[] {
  const data = getRaw()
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

export function getUnshownMilestone(): number | null {
  const data = getRaw()
  const milestones = [3, 7, 14, 30, 60, 100]
  for (const m of milestones) {
    if (data.currentStreak >= m && !data.milestonesShown.includes(m)) {
      data.milestonesShown.push(m)
      save(data)
      return m
    }
  }
  return null
}
