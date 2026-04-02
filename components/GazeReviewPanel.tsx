'use client'

import { useMemo } from 'react'
import clsx from 'clsx'
import type { GazeSample, GazeSegment } from '@/lib/types'
import { GAZE_VERTICAL_MIN, GAZE_VERTICAL_MAX } from '@/lib/eye-tracking/iris-gaze'
import { summarizeGazeTimeline } from '@/lib/eye-tracking/gaze-review'
import { computeGazeSessionDerived } from '@/lib/eye-tracking/gaze-interpretation'

const W = 400
const H_STRIP = 28
const H_CHART = 112
const PAD = 8

function segmentColor(kind: GazeSegment['kind']): string {
  switch (kind) {
    case 'on_camera':
      return 'rgba(91, 122, 156, 0.88)'
    case 'brief_glance_away':
      return 'rgba(180, 148, 108, 0.72)'
    case 'sustained_off_camera':
      return 'rgba(220, 140, 90, 0.85)'
    case 'low_confidence':
      return 'rgba(148, 163, 184, 0.55)'
    default:
      return 'rgba(148, 163, 184, 0.6)'
  }
}

interface Props {
  samples: GazeSample[]
  durationSec: number
  /** When omitted, derived from samples */
  segments?: GazeSegment[]
  className?: string
}

export function GazeReviewPanel({ samples, durationSec, segments: segmentsProp, className }: Props) {
  const tMax = useMemo(() => {
    if (samples.length === 0) return Math.max(1, durationSec)
    return Math.max(durationSec, Math.max(...samples.map((s) => s.t)), 0.5)
  }, [samples, durationSec])

  const segments = useMemo(() => {
    if (segmentsProp?.length) return segmentsProp
    if (samples.length === 0) return []
    return computeGazeSessionDerived(samples, durationSec).gazeSegments
  }, [samples, durationSec, segmentsProp])

  const summary = useMemo(
    () => summarizeGazeTimeline(samples, durationSec, segments),
    [samples, durationSec, segments]
  )

  const stripRects = useMemo(() => {
    if (segments.length > 0) {
      const rects: { x: number; w: number; color: string }[] = []
      for (const seg of segments) {
        const x0 = (seg.startSec / tMax) * W
        const x1 = (seg.endSec / tMax) * W
        rects.push({ x: x0, w: Math.max(1, x1 - x0), color: segmentColor(seg.kind) })
      }
      return rects
    }
    if (samples.length === 0) return []
    const rects: { x: number; w: number; color: string }[] = []
    for (let i = 0; i < samples.length; i++) {
      const s = samples[i]
      const nextT = i < samples.length - 1 ? samples[i + 1].t : tMax
      const x0 = (s.t / tMax) * W
      const x1 = (nextT / tMax) * W
      const conf = s.confidence ?? 1
      const att = s.attentionScore ?? (s.aligned ? 0.75 : 0.25)
      let color: string
      if (conf < 0.28) color = segmentColor('low_confidence')
      else if (att >= 0.52) color = segmentColor('on_camera')
      else color = segmentColor('brief_glance_away')
      rects.push({ x: x0, w: Math.max(1, x1 - x0), color })
    }
    return rects
  }, [samples, tMax, segments])

  const vPath = useMemo(() => {
    if (samples.length === 0) return ''
    const innerH = H_CHART - PAD * 2
    const pts = samples.map((s) => {
      const x = PAD + (s.t / tMax) * (W - PAD * 2)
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
        No gaze trace — models may still be loading, or your face was not visible for enough of the answer. This does not
        reduce the value of your transcript feedback.
      </div>
    )
  }

  return (
    <div className={clsx('space-y-3', className)}>
      <p className="text-sm leading-[1.65] text-foreground">{summary}</p>

      <div className="rounded-xl border-2 border-border bg-surface p-3">
        <p className="mb-2 font-heading text-[11px] font-bold uppercase tracking-[0.12em] text-muted-fg">
          Interpreted attention over time
        </p>
        <svg
          viewBox={`0 0 ${W} ${H_STRIP}`}
          className="w-full max-h-8 rounded-lg border border-border"
          preserveAspectRatio="none"
          aria-hidden
        >
          <rect width={W} height={H_STRIP} fill="rgb(241 245 249)" />
          {stripRects.map((r, i) => (
            <rect key={i} x={r.x} y={0} width={r.w} height={H_STRIP} fill={r.color} />
          ))}
        </svg>
        <div className="mt-1 flex flex-wrap justify-between gap-x-3 gap-y-1 text-[10px] text-muted-fg">
          <span>0s</span>
          <span className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-sm bg-steel/80" /> On camera
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-sm bg-warning/80" /> Off target
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-sm bg-slate-400/70" /> Low confidence
            </span>
          </span>
          <span>{tMax.toFixed(0)}s</span>
        </div>
      </div>

      <div className="rounded-xl border-2 border-border bg-surface p-3">
        <p className="mb-1 font-heading text-[11px] font-bold uppercase tracking-[0.12em] text-muted-fg">
          Vertical gaze (iris in eye)
        </p>
        <p className="mb-2 text-[11px] leading-relaxed text-muted-fg">
          Lower line = iris higher in the eye (often toward screen). Middle band = toward the webcam.
        </p>
        <svg viewBox={`0 0 ${W} ${H_CHART}`} className="w-full" preserveAspectRatio="xMidYMid meet">
          <rect x={0} y={0} width={W} height={H_CHART} fill="rgb(248 250 252)" rx={6} />
          <rect
            x={PAD}
            y={bandTop}
            width={W - PAD * 2}
            height={bandBot - bandTop}
            fill="rgba(26, 47, 69, 0.1)"
            stroke="rgba(26, 47, 69, 0.28)"
            strokeWidth={1}
          />
          <text x={PAD + 4} y={bandTop - 4} fontSize={9} fill="#64748b">
            Camera band
          </text>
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
