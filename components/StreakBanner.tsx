'use client'

import { useState, useEffect } from 'react'
import { Flame } from 'lucide-react'
import clsx from 'clsx'
import { getStreakData, getWeekView, type StreakState, type WeekDay } from '@/lib/streak-store'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'

export function StreakBanner() {
  const { user, loading: authLoading } = useUser()
  const [streak, setStreak] = useState<StreakState | null>(null)
  const [week, setWeek] = useState<WeekDay[]>([])

  useEffect(() => {
    if (authLoading) return

    if (user) {
      const supabase = createClient()
      void supabase
        .from('streaks')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()
        .then(({ data }) => {
          if (data) {
            const history = (data.practice_history as string[] | null) ?? []
            const today = new Date().toISOString().split('T')[0]
            const yesterday = new Date(Date.now() - 86_400_000).toISOString().split('T')[0]
            const practicedToday = data.last_practice_date === today
            const streakActive =
              data.last_practice_date === today || data.last_practice_date === yesterday
            const current = streakActive ? data.current_streak ?? 0 : 0
            setStreak({
              currentStreak: current,
              longestStreak: data.longest_streak ?? 0,
              lastPracticeDate: data.last_practice_date ?? '',
              totalDaysPractised: data.total_days_practised ?? 0,
              practiceHistory: history,
              milestonesShown: [],
              streakActive: Boolean(streakActive && current > 0),
              practicedToday,
            })
            const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
            const days: WeekDay[] = []
            for (let i = 6; i >= 0; i--) {
              const d = new Date()
              d.setDate(d.getDate() - i)
              const dateStr = d.toISOString().split('T')[0]
              days.push({
                date: dateStr,
                dayName: dayNames[d.getDay()],
                practised: history.includes(dateStr),
                isToday: dateStr === today,
              })
            }
            setWeek(days)
            return
          }
          setStreak(getStreakData(user.id))
          setWeek(getWeekView(user.id))
        })
    } else {
      setStreak(getStreakData(null))
      setWeek(getWeekView(null))
    }
  }, [user, authLoading])

  if (!streak) return null

  const active = streak.streakActive && streak.currentStreak > 0

  return (
    <div
      className={clsx(
        'mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-sm'
      )}
    >
      {/* Streak count */}
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-foreground/30 bg-steel/10">
          <Flame className={clsx('h-5 w-5', active ? 'text-steel' : 'text-muted-fg')} />
        </span>
        <div>
          <span className={clsx('font-heading text-3xl font-extrabold', active ? 'text-foreground' : 'text-muted-fg')}>
            {streak.currentStreak}
          </span>
          <span className="ml-1 text-sm text-muted-fg">
            day{streak.currentStreak !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Weekly dot view */}
      <div className="flex items-center gap-2">
        {week.map((d) => (
          <div key={d.date} className="flex flex-col items-center gap-1">
            <div className={clsx(
              'h-3 w-3 rounded-full border-2',
              d.practised
                ? 'bg-steel border-foreground/50'
                : d.isToday
                  ? 'border-steel bg-transparent'
                  : 'bg-muted border-border'
            )} />
            <span className={clsx(
              'text-[9px]',
              d.isToday ? 'font-bold text-foreground' : 'text-muted-fg'
            )}>
              {d.dayName}
            </span>
          </div>
        ))}
      </div>

      {/* Right */}
      <div className="ml-auto text-right">
        {streak.practicedToday ? (
          <span className="text-xs font-semibold text-steel">Practised today</span>
        ) : (
          <span className="text-xs text-muted-fg">
            {active ? 'Practice today to keep your streak' : 'Start a streak — practice today'}
          </span>
        )}
        {streak.longestStreak > 1 && (
          <p className="text-[10px] text-muted-fg">Best: {streak.longestStreak} days</p>
        )}
      </div>
    </div>
  )
}
