'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowRight, Target, AlertTriangle, CheckCircle2, Loader2, Zap, TrendingUp,
} from 'lucide-react'
import clsx from 'clsx'
import { getHistory, computeStats } from '@/lib/progress-store'
import { analyseWeakSpots, type WeakSpotAnalysis } from '@/lib/weak-spot-engine'
import { saveDrillPlan } from '@/lib/drill-session-store'
import { getDrillResults } from '@/lib/drill-store'
import type { DrillResult } from '@/lib/drill-store'
import { AppPageShell } from '@/components/AppPageShell'

const DIMENSION_LABELS: Record<string, string> = {
  content: 'Content',
  structure: 'Structure',
  communication: 'Communication',
}

export default function DrillPage() {
  const router = useRouter()
  const [analysis, setAnalysis] = useState<WeakSpotAnalysis | null>(null)
  const [drillHistory, setDrillHistory] = useState<DrillResult[]>([])
  const [loading, setLoading] = useState(true)
  const [noData, setNoData] = useState(false)

  useEffect(() => {
    const history = getHistory()
    if (history.length < 2) {
      setNoData(true)
      setLoading(false)
      return
    }
    const result = analyseWeakSpots(history)
    setAnalysis(result)
    setDrillHistory(getDrillResults())
    setLoading(false)
  }, [])

  function startDrill() {
    if (!analysis) return
    saveDrillPlan(analysis.recommendedPlan)
    const firstId = analysis.recommendedPlan.questions[0]?.id
    if (firstId) {
      router.push(`/interview/session?questionId=${firstId}&source=drill`)
    }
  }

  if (loading) {
    return (
      <AppPageShell maxWidth="lg" className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </AppPageShell>
    )
  }

  if (noData) {
    return (
      <AppPageShell maxWidth="lg" className="flex flex-col items-center justify-center gap-6 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-accent/10 border-2 border-border shadow-soft">
          <Target className="h-10 w-10 text-accent" />
        </div>
        <div>
          <h1 className="font-heading mb-2 text-2xl font-black text-foreground">Not enough data yet</h1>
          <p className="max-w-sm text-muted-fg">
            Complete at least 2 practice sessions and we will identify your weak spots and build a targeted drill plan.
          </p>
        </div>
        <Link
          href="/interview"
          className="btn-pop flex items-center gap-2 rounded-full border-2 border-foreground bg-accent px-6 py-3 font-heading font-bold text-white shadow-pop hover:bg-accent/80 transition"
        >
          Start practising <ArrowRight className="h-4 w-4" />
        </Link>
      </AppPageShell>
    )
  }

  if (!analysis) return null

  const { weakestDimension, specificWeaknesses, recommendedPlan, weakestInterviewType } = analysis

  return (
    <AppPageShell maxWidth="2xl">
      {/* Header */}
      <div className="mb-2 inline-flex items-center gap-2 rounded-full border-2 border-warning/30 bg-warning/10 px-3 py-1 text-xs font-bold text-warning">
        <Target className="h-3.5 w-3.5" />
        Weak Spot Identified
      </div>
      <h1 className="font-heading mb-2 text-3xl font-black text-foreground">
        Your Weak Spot: {DIMENSION_LABELS[weakestDimension]}
      </h1>
      {weakestInterviewType && (
        <p className="mb-6 text-muted-fg">
          You struggle most with {weakestInterviewType} questions.
        </p>
      )}

      {/* Weaknesses list */}
      <div className="mb-8 rounded-xl border-2 border-warning/30 bg-warning/10 p-5">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-warning">
          <AlertTriangle className="h-4 w-4" />
          Areas to work on
        </h2>
        <ul className="space-y-2">
          {specificWeaknesses.map((w, i) => (
            <li key={i} className="flex gap-2 text-sm text-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-warning" />
              {w}
            </li>
          ))}
        </ul>
      </div>

      {/* Drill plan */}
      <div className="mb-6 rounded-xl border-2 border-accent/30 bg-accent/5 p-6 shadow-soft">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="font-heading text-xl font-black text-foreground">{recommendedPlan.title}</h2>
            <p className="mt-1 text-sm text-muted-fg">{recommendedPlan.description}</p>
          </div>
          <span className="flex-shrink-0 rounded-xl bg-accent/20 px-3 py-1.5 text-sm font-bold text-accent">
            {recommendedPlan.estimatedTime}
          </span>
        </div>

        <div className="mb-4 rounded-xl border-2 border-border bg-surface p-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-success">
            <TrendingUp className="h-4 w-4" />
            {recommendedPlan.targetImprovement}
          </div>
        </div>

        <div className="mb-5 flex flex-col gap-2">
          {recommendedPlan.questions.map((q, i) => (
            <div key={q.id} className="flex items-center gap-3 rounded-xl border-2 border-border bg-surface px-3 py-2.5">
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-accent/20 text-[10px] font-black text-accent">
                {i + 1}
              </span>
              <p className="flex-1 text-sm text-foreground line-clamp-1">{q.text}</p>
              <span className="flex-shrink-0 text-[10px] text-muted-fg">{q.category}</span>
            </div>
          ))}
        </div>

        <button
          onClick={startDrill}
          className="btn-pop flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent py-3 font-heading font-bold text-white shadow-pop transition hover:bg-accent/80"
        >
          <Zap className="h-4 w-4" />
          Start Drill ({recommendedPlan.questions.length} questions)
        </button>
      </div>

      {/* Drill history */}
      {drillHistory.length > 0 && (
        <div>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-widest text-muted-fg">
            Drill History
          </h2>
          <div className="flex flex-col gap-2">
            {drillHistory.slice(0, 5).map((d) => {
              const improved = d.improvement > 0
              return (
                <div
                  key={d.id}
                  className="flex items-center gap-4 rounded-xl border-2 border-border bg-card px-4 py-3 shadow-soft"
                >
                  <div className={clsx(
                    'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full',
                    improved ? 'bg-success/15 border-2 border-success/30' : 'bg-surface border-2 border-border'
                  )}>
                    {improved
                      ? <CheckCircle2 className="h-4 w-4 text-success" />
                      : <AlertTriangle className="h-4 w-4 text-muted-fg" />
                    }
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{d.weakSpot} drill</p>
                    <p className="text-xs text-muted-fg">
                      {d.questionsCompleted} questions · avg {d.avgScore.toFixed(1)}/10
                    </p>
                  </div>
                  <div className={clsx('text-sm font-bold', improved ? 'text-success' : 'text-muted-fg')}>
                    {improved ? '+' : ''}{d.improvement.toFixed(1)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </AppPageShell>
  )
}
