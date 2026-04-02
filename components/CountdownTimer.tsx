'use client'

import { useState, useEffect, useRef } from 'react'
import clsx from 'clsx'

interface Props {
  duration: number
  onComplete?: () => void
  autoStart?: boolean
  phase?: 'prep' | 'recording'
  size?: number
  label?: string
  paused?: boolean
}

export function CountdownTimer({
  duration,
  onComplete,
  autoStart = true,
  phase = 'prep',
  size = 120,
  label,
  paused = false,
}: Props) {
  const safeDuration = Math.max(duration, 1)
  const [timeLeft, setTimeLeft] = useState(safeDuration)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const completedRef = useRef(false)

  useEffect(() => {
    setTimeLeft(safeDuration)
    completedRef.current = false
  }, [safeDuration])

  useEffect(() => {
    if (!autoStart || paused) {
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [autoStart, paused, safeDuration])

  // Call onComplete in an effect (after render), never inside a state updater
  useEffect(() => {
    if (timeLeft <= 0 && !completedRef.current) {
      completedRef.current = true
      onComplete?.()
    }
  }, [timeLeft, onComplete])

  const radius = (size - 16) / 2
  const circumference = 2 * Math.PI * radius
  const progress = timeLeft / safeDuration
  const strokeDashoffset = circumference - progress * circumference

  const minutes = Math.floor(timeLeft / 60)
  const seconds = timeLeft % 60
  const timeStr =
    minutes > 0 ? `${minutes}:${String(seconds).padStart(2, '0')}` : String(seconds)

  const isLow = timeLeft <= 10 && phase === 'recording'
  const color = phase === 'recording' ? (isLow ? '#EF4444' : '#FBBF24') : '#8B5CF6'

  return (
    <div className="relative inline-flex flex-col items-center gap-1 rounded-xl border border-border bg-surface p-2 shadow-sm">
      <svg
        width={size}
        height={size}
        className="-rotate-90"
        aria-label={`${timeStr} remaining`}
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#E2E8F0"
          strokeWidth="7"
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="7"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-linear"
        />
      </svg>

      {/* Time display — absolutely centered over the SVG */}
      <div
        className="absolute inset-0 flex flex-col items-center justify-center"
        aria-hidden="true"
      >
        <span
          className={clsx(
            'font-bold tabular-nums leading-none',
            'font-heading font-extrabold text-foreground',
            size >= 100 ? 'text-2xl' : 'text-lg',
            isLow ? 'text-danger animate-pulse' : 'text-foreground'
          )}
        >
          {timeStr}
        </span>
        {label && (
          <span className="mt-0.5 text-[10px] uppercase tracking-widest text-muted-fg">
            {label}
          </span>
        )}
      </div>
    </div>
  )
}
