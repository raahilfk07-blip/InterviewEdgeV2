'use client'

import { useMemo } from 'react'
import clsx from 'clsx'
import type { GazeSample } from '@/lib/types'
import {
  GAZE_VERTICAL_MIN,
  GAZE_VERTICAL_MAX,
} from '@/lib/eye-tracking/iris-gaze'
import { summarizeGazeTimeline } from '@/lib/eye-tracking/gaze-review'

const W = 400
const H_STRIP = 28
const H_CHART = 112
const PAD = 8

interface Props {
  samples: GazeSample[]
  durationSec: number
  className?: string
}

export function GazeReviewPanel({ samples, durationSec, className }: Props) {
  const tMax = useMemo(() => {
    if (samples.length === 0) return Math.max(1, durationSec)
    return Math.max(durationSec, Math.max(...samples.map((s) => s.t)), 0.5)
  }, [samples, durationSec])

  const summary = useMemo(() => summarizeGazeTimeline(samples), [samples])

  const stripRects = useMemo(() => {
    if (samples.length === 0) return []
    const rects: { x: number; w: number; color: string }[] = []
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i]
      const nextT = i < samples.length - 1 ? samples[i + 1].t : tMax
      const x0 = (s.t / tMax) * W
      const x1 = (nextT / tMax) * W
      const color = s.aligned ? 'rgba(52, 211, 153, 0.85)' : 'rgba(251, 191, 36, 0.75)'
      rects.push({ x: x0, w: Math.max(1, x1 - x0), color })
    }
    return rects
  }, [samples, tMax])

  const vPath = useMemo(() => {
    if (samples.length === 0) return ''
    const innerH = H_CHART - PAD * 2
    const pts = samples.map((s) => {
      const x = PAD + (s.t / tMax) * (W - PAD * 2)
      // invert Y: 0 = top of chart = high on screen (low avgV), bottom = low avgV = looking down
      const y = PAD + s.avgV * innerH
      return `${x},${y}`
    })
    return `M ${pts.join(' L ')}`
  }, [samples, tMax])

  const bandTop = PAD + GAZE_VERTICAL_MIN * (H_CHART - PAD * 2)
  const bandBot = PAD + GAZE_VERTICAL_MAX * (H_CHART - PAD * 2)

  if (samples.length === 0) {
    return (
      <div className={clsx('rounded-xl border border-dashed border-border bg-muted/30 p-4 text-sm text-muted-fg', className)}>
        No gaze trace — eye models may still be loading, or the face was not visible for enough of the answer.
      </div>
    )
  }

  return (
    <div className={clsx('space-y-3', className)}>
      <p className="text-sm leading-relaxed text-muted-fg">{summary}</p>

      <div className="rounded-xl border-2 border-border bg-surface p-3">
        <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-fg">Camera alignment over time</p>
        <svg
          viewBox={`0 0 ${W} ${H_STRIP}`}
          className="w-full max-h-8 rounded-lg border border-border"
          preserveAspectRatio="none"
          aria-hidden
        >
          <rect width={W} height={H_STRIP} fill="rgb(248 250 252)" />
          {stripRects.map((r, i) => (
            <rect key={i} x={r.x} y={0} width={r.w} height={H_STRIP} fill={r.color} />
          ))}
        </svg>
        <div className="mt-1 flex justify-between text-[10px] text-muted-fg">
          <span>0s</span>
          <span className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-sm bg-success/80" /> On camera
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-sm bg-warning/80" /> Off target
            </span>
          </span>
          <span>{tMax.toFixed(0)}s</span>
        </div>
      </div>

      <div className="rounded-xl border-2 border-border bg-surface p-3">
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-muted-fg">Vertical gaze (iris in eye)</p>
        <p className="mb-2 text-[11px] text-muted-fg">
          Lower line = iris higher in the eye (often toward screen). Middle band = toward the webcam.
        </p>
        <svg viewBox={`0 0 ${W} ${H_CHART}`} className="w-full" preserveAspectRatio="xMidYMid meet">
          <rect x={0} y={0} width={W} height={H_CHART} fill="rgb(255 253 245)" rx={6} />
          {/* Camera band */}
          <rect
            x={PAD}
            y={bandTop}
            width={W - PAD * 2}
            height={bandBot - bandTop}
            fill="rgba(139, 92, 246, 0.12)"
            stroke="rgba(139, 92, 246, 0.35)"
            strokeWidth={1}
          />
          <text x={PAD + 4} y={bandTop - 4} fontSize={9} fill="#64748b">
            Camera band
          </text>
          {/* Axes */}
          <line x1={PAD} y1={H_CHART - PAD} x2={W - PAD} y2={H_CHART - PAD} stroke="#cbd5e1" strokeWidth={1} />
          <text x={PAD} y={14} fontSize={9} fill="#64748b">
            Up
          </text>
          <text x={PAD} y={H_CHART - 2} fontSize={9} fill="#64748b">
            Down (screen)
          </text>
          {vPath && (
            <path d={vPath} fill="none" stroke="rgb(30 41 59)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          )}
        </svg>
      </div>
    </div>
  )
}
