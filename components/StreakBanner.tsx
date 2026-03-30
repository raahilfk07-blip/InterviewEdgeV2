'use client'

import { useState, useEffect } from 'react'
import { Flame } from 'lucide-react'
import clsx from 'clsx'
import { getStreakData, getWeekView, type StreakState, type WeekDay } from '@/lib/streak-store'

export function StreakBanner() {
  const [streak, setStreak] = useState<StreakState | null>(null)
  const [week, setWeek] = useState<WeekDay[]>([])

  useEffect(() => {
    setStreak(getStreakData())
    setWeek(getWeekView())
  }, [])

  if (!streak) return null

  const active = streak.streakActive && streak.currentStreak > 0

  return (
    <div className={clsx(
      'mb-6 flex flex-wrap items-center gap-4 rounded-xl border-2 border-foreground bg-card p-5 shadow-pop-yellow'
    )}>
      {/* Streak count */}
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-tertiary/40 border-2 border-foreground">
          <Flame className={clsx('h-5 w-5', active ? 'text-tertiary' : 'text-muted-fg')} />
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
                ? 'bg-tertiary border-foreground'
                : d.isToday
                  ? 'border-accent bg-transparent'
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
          <span className="text-xs font-semibold text-quaternary">Practised today</span>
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
