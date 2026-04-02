'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import clsx from 'clsx'
import { CheckCircle2, AlertTriangle, Lightbulb, Play, Pause, Volume2, VolumeX } from 'lucide-react'
import type { TimestampedFeedback } from '@/lib/types'

interface Props {
  videoUrl: string
  timestampedFeedback: TimestampedFeedback[]
  duration: number
  eyeContactPercent: number
  /** When true, badge avoids implying false precision */
  eyeContactDegraded?: boolean
  onSeek?: (time: number) => void
  seekTo?: number | null
}

interface ActiveBadge {
  item: TimestampedFeedback
  opacity: number
  phase: 'in' | 'hold' | 'out'
}

const TYPE_STYLES: Record<TimestampedFeedback['type'], { icon: React.ElementType; badge: string; dot: string }> = {
  positive: { icon: CheckCircle2, badge: 'border-2 border-steel/35 bg-steel/10 text-steel', dot: 'bg-steel' },
  warning: { icon: AlertTriangle, badge: 'border-2 border-warning/40 bg-warning/10 text-warning', dot: 'bg-warning' },
  improvement: { icon: Lightbulb, badge: 'border-2 border-accent/40 bg-accent/10 text-accent', dot: 'bg-accent' },
}

export function AnnotatedVideoPlayer({
  videoUrl,
  timestampedFeedback,
  duration,
  eyeContactPercent,
  eyeContactDegraded,
  onSeek,
  seekTo,
}: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [activeBadge, setActiveBadge] = useState<ActiveBadge | null>(null)
  const badgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const shownMarkersRef = useRef<Set<number>>(new Set())

  const videoDuration = duration || 1

  // Seek from external
  useEffect(() => {
    if (seekTo != null && videoRef.current) {
      videoRef.current.currentTime = seekTo
      setCurrentTime(seekTo)
    }
  }, [seekTo])

  const showBadge = useCallback((item: TimestampedFeedback) => {
    if (badgeTimerRef.current) clearTimeout(badgeTimerRef.current)
    setActiveBadge({ item, opacity: 1, phase: 'hold' })
    badgeTimerRef.current = setTimeout(() => {
      setActiveBadge((prev) => prev ? { ...prev, phase: 'out' } : null)
      badgeTimerRef.current = setTimeout(() => setActiveBadge(null), 500)
    }, 3500)
  }, [])

  function handleTimeUpdate() {
    if (!videoRef.current) return
    const t = videoRef.current.currentTime
    setCurrentTime(t)

    // Show badge when crossing a marker
    timestampedFeedback.forEach((item, i) => {
      if (!shownMarkersRef.current.has(i) && t >= item.time && t < item.time + 1) {
        shownMarkersRef.current.add(i)
        showBadge(item)
      }
    })
  }

  function handleScrubClick(e: React.MouseEvent<HTMLDivElement>) {
    if (!videoRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = (e.clientX - rect.left) / rect.width
    const newTime = pct * videoDuration
    videoRef.current.currentTime = newTime
    setCurrentTime(newTime)
    shownMarkersRef.current.clear()
    onSeek?.(newTime)
  }

  function handleMarkerClick(e: React.MouseEvent, item: TimestampedFeedback, index: number) {
    e.stopPropagation()
    if (!videoRef.current) return
    videoRef.current.currentTime = item.time
    setCurrentTime(item.time)
    shownMarkersRef.current.delete(index)
    showBadge(item)
    onSeek?.(item.time)
  }

  function togglePlay() {
    if (!videoRef.current) return
    if (isPlaying) {
      videoRef.current.pause()
    } else {
      videoRef.current.play()
    }
  }

  function toggleMute() {
    if (!videoRef.current) return
    videoRef.current.muted = !muted
    setMuted((m) => !m)
  }

  function formatTime(s: number) {
    const m = Math.floor(s / 60)
    const sec = Math.floor(s % 60)
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  const eyeColor =
    eyeContactDegraded
      ? 'text-muted-fg'
      : eyeContactPercent >= 78
        ? 'text-steel'
        : eyeContactPercent >= 58
          ? 'text-warning'
          : 'text-danger'

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="border-b border-border bg-surface px-4 py-3">
        <h2 className="font-heading text-sm font-bold text-foreground">Replay</h2>
      </div>

      {/* Video + overlays */}
      <div className="relative bg-black">
        <video
          ref={videoRef}
          src={videoUrl}
          className="mirrored w-full"
          style={{ maxHeight: '300px' }}
          onTimeUpdate={handleTimeUpdate}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={() => setIsPlaying(false)}
        />

        {/* Eye contact badge — top right */}
        <div className={clsx(
          'absolute right-3 top-3 rounded-lg border border-foreground/20 bg-black/60 px-2.5 py-1 text-xs font-bold backdrop-blur-sm',
          eyeColor
        )}>
          {eyeContactDegraded ? 'Camera · limited data' : `Camera ~${eyeContactPercent}%`}
        </div>

        {/* Animated feedback badge — bottom left */}
        {activeBadge && (() => {
          const { icon: Icon, badge } = TYPE_STYLES[activeBadge.item.type]
          return (
            <div
              className={clsx(
                'absolute bottom-3 left-3 flex max-w-[70%] items-start gap-2 rounded-xl border p-2.5 text-xs leading-snug backdrop-blur-sm transition-opacity duration-500',
                badge,
                activeBadge.phase === 'out' ? 'opacity-0' : 'opacity-100'
              )}
            >
              <Icon className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
              {activeBadge.item.message}
            </div>
          )
        })()}
      </div>

      {/* Scrub bar + markers */}
      <div className="px-4 pt-3 pb-1">
        <div
            className="relative h-2 cursor-pointer rounded-full bg-border"
          onClick={handleScrubClick}
        >
          {/* Progress fill */}
          <div
            className="h-full rounded-full bg-accent transition-none"
            style={{ width: `${(currentTime / videoDuration) * 100}%` }}
          />
          {/* Feedback markers */}
          {timestampedFeedback.map((item, i) => {
            const pct = (item.time / videoDuration) * 100
            const { dot } = TYPE_STYLES[item.type]
            return (
              <button
                key={i}
                onClick={(e) => handleMarkerClick(e, item, i)}
                title={item.message}
                className={clsx(
                  'absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card transition hover:scale-150',
                  dot
                )}
                style={{ left: `${pct}%` }}
              />
            )
          })}
        </div>

        {/* Controls row */}
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-foreground transition hover:bg-muted"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
            <button
              onClick={toggleMute}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-surface text-muted-fg transition hover:bg-muted hover:text-foreground"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
            <span className="text-xs text-muted-fg">
              {formatTime(currentTime)} / {formatTime(videoDuration)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-fg">
            {Object.entries(TYPE_STYLES).map(([type, { dot }]) => (
              <span key={type} className="flex items-center gap-1">
                <span className={clsx('h-2 w-2 rounded-full', dot)} />
                {type}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
