'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft, RefreshCw, CheckCircle2, XCircle, Eye, ChevronDown, ChevronUp, Trophy, TrendingUp, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import Link from 'next/link'
import { ScoreRing } from '@/components/ScoreRing'
import { GazeReviewPanel } from '@/components/GazeReviewPanel'
import { mockStore } from '@/lib/mock-store'
import { saveProgress } from '@/lib/progress-store'
import { useUser } from '@/hooks/useUser'
import type { SessionResponse } from '@/lib/types'
import { memo, callout } from '@/lib/content-emphasis'

function avg(nums: number[]) {
  if (!nums.length) return 0
  return parseFloat((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1))
}

function QuestionAccordion({ response, index, expanded, onToggle }: {
  response: SessionResponse
  index: number
  expanded: boolean
  onToggle: () => void
}) {
  const { question, eyeContactPercent, duration, transcript } = response
  const analysis = response.analysis
  const overallScore = analysis?.overallScore ?? 0
  const contentScore = analysis?.contentScore ?? 0
  const structureScore = analysis?.structureScore ?? 0
  const communicationScore = analysis?.communicationScore ?? 0
  const keyPointsCovered = analysis?.keyPointsCovered ?? []
  const improvements = analysis?.improvements ?? []
  const strengths = analysis?.strengths ?? []
  const summary = analysis?.summary ?? 'Analysis not available.'
  const scoreColor = overallScore >= 7 ? 'text-steel' : overallScore >= 5 ? 'text-warning' : 'text-danger'

  return (
    <div className="rounded-xl border-2 border-border bg-card shadow-soft overflow-hidden">
      {/* Header */}
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-4 p-5 text-left hover:bg-surface transition"
      >
        <span className={clsx('text-2xl font-black tabular-nums flex-shrink-0 w-10', scoreColor)}>
          {overallScore.toFixed(1)}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-foreground truncate">Q{index + 1}: {question.text}</p>
          <p className="text-xs text-muted-fg mt-0.5">
            {question.type} · {question.category} · {duration}s · Camera ~{eyeContactPercent}%
          </p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs">
            <span className="text-muted-fg">C:{contentScore}</span>
            <span className="text-muted-fg">S:{structureScore}</span>
            <span className="text-muted-fg">M:{communicationScore}</span>
          </div>
          {expanded ? <ChevronUp className="h-4 w-4 text-muted-fg" /> : <ChevronDown className="h-4 w-4 text-muted-fg" />}
        </div>
      </button>

      {/* Detail */}
      {expanded && (
        <div className="border-t-2 border-border p-5 space-y-4 animate-fade-in">
          {/* Scores row */}
          <div className="grid grid-cols-4 gap-3">
            <ScoreRing score={overallScore} label="Overall" size={90} />
            <ScoreRing score={contentScore} label="Content" size={90} />
            <ScoreRing score={structureScore} label="Structure" size={90} />
            <ScoreRing score={communicationScore} label="Comms" size={90} />
          </div>

          {/* Summary */}
          <div className="rounded-xl border border-border border-l-[3px] border-l-accent/35 bg-surface/80 p-4 sm:p-5">
            <p className={`${memo.kicker} mb-2 text-muted-fg`}>Answer summary</p>
            <p className={`${memo.body} max-w-prose`}>{summary}</p>
          </div>

          {response.gazeTimeline && response.gazeTimeline.length > 0 && (
            <div>
              <p className={`${memo.kicker} mb-2`}>Where your eyes were looking</p>
              <GazeReviewPanel samples={response.gazeTimeline} durationSec={duration} />
            </div>
          )}

          {/* Transcript */}
          {transcript && (
            <div>
              <p className={`${memo.kicker} mb-2`}>Transcript</p>
              <div className="content-memo max-h-48 overflow-y-auto rounded-xl border border-border bg-muted/30 px-4 py-3 text-foreground">
                {transcript}
              </div>
            </div>
          )}

          {/* Key points */}
          <div>
            <p className={`${memo.kicker} mb-3`}>Key points</p>
            <div className="flex flex-col gap-2">
              {question.keyPoints.map((kp) => {
                const covered = keyPointsCovered.some((c) =>
                  c.toLowerCase().includes(kp.toLowerCase().slice(0, 20))
                )
                return (
                  <div
                    key={kp}
                    className={clsx(
                      'key-point-row',
                      covered ? 'border-steel/20 bg-steel/[0.07]' : 'border-border bg-muted/30 opacity-90'
                    )}
                  >
                    {covered ? (
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-steel" aria-hidden />
                    ) : (
                      <XCircle className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-danger" aria-hidden />
                    )}
                    <span className={covered ? 'text-foreground' : 'text-muted-fg'}>{kp}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {strengths.length > 0 && (
            <div className={callout.positive}>
              <p className={`${memo.kicker} mb-3 text-steel`}>Strengths</p>
              <ul className="space-y-2">
                {strengths.map((s, i) => (
                  <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                    <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-steel" aria-hidden />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Improvements */}
          {improvements.length > 0 && (
            <div className={callout.caution}>
              <p className={`${memo.kicker} mb-3 text-warning`}>What to improve</p>
              <ul className="space-y-2.5">
                {improvements.map((imp, i) => (
                  <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                    <span className="mt-1.5 font-semibold text-warning" aria-hidden>
                      →
                    </span>
                    <span>{imp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Model answer */}
          <details className="group rounded-xl border border-border bg-card open:border-foreground/30 open:bg-muted/20">
            <summary className="cursor-pointer list-none px-4 py-3 font-heading text-xs font-bold uppercase tracking-[0.12em] text-muted-fg transition hover:text-foreground">
              <span className="inline-flex items-center gap-1.5">
                Model answer
                <ChevronDown className="h-3 w-3 transition-transform group-open:rotate-180" aria-hidden />
              </span>
            </summary>
            <div className="border-t border-border px-4 pb-4 pt-1">
              <p className={`${memo.body} max-w-prose text-foreground`}>{question.modelAnswer}</p>
            </div>
          </details>
        </div>
      )}
    </div>
  )
}

function MockResults() {
  const router = useRouter()
  const { user, loading: userLoading } = useUser()
  const [responses, setResponses] = useState<SessionResponse[]>([])
  const [expanded, setExpanded] = useState<number | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (userLoading) return
    const session = mockStore.recover(user?.id ?? null)
    if (!session || !session.responses.length) {
      router.push('/mock')
      return
    }
    setResponses(session.responses)
  }, [router, user?.id, userLoading])

  // Save to progress history
  useEffect(() => {
    if (!responses.length || saved) return
    setSaved(true)
    const sessionId = Date.now().toString()
    responses.forEach((r) => {
      saveProgress(
        {
          id: `${sessionId}_${r.id}`,
          questionId: r.question.id,
          questionText: r.question.text,
          interviewType: r.question.type,
          category: r.question.category,
          overallScore: r.analysis?.overallScore ?? 0,
          contentScore: r.analysis?.contentScore ?? 0,
          structureScore: r.analysis?.structureScore ?? 0,
          communicationScore: r.analysis?.communicationScore ?? 0,
          eyeContactPercent: r.eyeContactPercent,
          fillerCount: r.analysis?.fillerCount ?? 0,
          wpm: r.analysis?.wordsPerMinute ?? 0,
          duration: r.duration,
          isMock: true,
          mockSessionId: sessionId,
          createdAt: r.createdAt,
        },
        user?.id ?? null
      )
    })
  }, [responses, saved, user?.id])

  if (!responses.length) return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )

  const overallScores = responses.map((r) => r.analysis?.overallScore ?? 0)
  const aggregate = {
    overall: avg(overallScores),
    content: avg(responses.map((r) => r.analysis?.contentScore ?? 0)),
    structure: avg(responses.map((r) => r.analysis?.structureScore ?? 0)),
    communication: avg(responses.map((r) => r.analysis?.communicationScore ?? 0)),
    eyeContact: Math.round(avg(responses.map((r) => r.eyeContactPercent))),
    fillers: Math.round(avg(responses.map((r) => r.analysis?.fillerCount ?? 0))),
    wpm: Math.round(avg(responses.map((r) => r.analysis?.wordsPerMinute ?? 0))),
  }

  const bestQ = responses.reduce((a, b) => (a.analysis?.overallScore ?? 0) > (b.analysis?.overallScore ?? 0) ? a : b)
  const worstQ = responses.reduce((a, b) => (a.analysis?.overallScore ?? 0) < (b.analysis?.overallScore ?? 0) ? a : b)

  const grade = aggregate.overall >= 8 ? 'Excellent' : aggregate.overall >= 6.5 ? 'Good' : aggregate.overall >= 5 ? 'Adequate' : 'Needs Work'
  const gradeColor = aggregate.overall >= 8 ? 'text-steel' : aggregate.overall >= 6.5 ? 'text-primary-light' : aggregate.overall >= 5 ? 'text-warning' : 'text-danger'

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <button onClick={() => router.push('/mock')} className="flex items-center gap-1.5 text-sm text-muted-fg hover:text-foreground transition">
          <ArrowLeft className="h-3.5 w-3.5" />Back
        </button>
        <Link href="/dashboard" className="flex items-center gap-1.5 text-sm text-accent hover:underline">
          <TrendingUp className="h-3.5 w-3.5" />View Progress
        </Link>
      </div>

      {/* Hero score */}
      <div className="mb-8 rounded-xl border-2 border-foreground bg-card p-8 text-center shadow-pop">
        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-muted-fg">Mock Interview Complete</p>
        <div className={clsx('text-7xl font-black mb-2', gradeColor)}>
          {aggregate.overall.toFixed(1)}
        </div>
        <p className={clsx('text-xl font-bold', gradeColor)}>{grade}</p>
        <p className="mt-2 text-muted-fg">{responses.length} questions · avg score</p>

        {/* Score breakdown */}
        <div className="mt-8 flex items-center justify-center gap-8 flex-wrap">
          <ScoreRing score={aggregate.content} label="Content" size={100} />
          <ScoreRing score={aggregate.structure} label="Structure" size={100} />
          <ScoreRing score={aggregate.communication} label="Communication" size={100} />
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-3 gap-4">
        <div className="rounded-xl border-2 border-border bg-card p-4 text-center shadow-soft">
          <Eye className="mx-auto mb-2 h-5 w-5 text-accent" />
          <div className={clsx('text-2xl font-black', aggregate.eyeContact >= 80 ? 'text-steel' : 'text-warning')}>
            {aggregate.eyeContact}%
          </div>
          <div className="text-xs text-muted-fg">Eye Contact</div>
        </div>
        <div className="rounded-xl border-2 border-border bg-card p-4 text-center shadow-soft">
          <Trophy className="mx-auto mb-2 h-5 w-5 text-tertiary" />
          <div className="text-2xl font-black text-steel">{bestQ?.analysis?.overallScore?.toFixed(1) ?? 'N/A'}</div>
          <div className="text-xs text-muted-fg">Best Question</div>
        </div>
        <div className="rounded-xl border-2 border-border bg-card p-4 text-center shadow-soft">
          <RefreshCw className="mx-auto mb-2 h-5 w-5 text-warning" />
          <div className="text-2xl font-black text-warning">{worstQ?.analysis?.overallScore?.toFixed(1) ?? 'N/A'}</div>
          <div className="text-xs text-muted-fg">Needs Work</div>
        </div>
      </div>

      {/* Per-question accordion */}
      <h2 className="mb-4 font-heading text-sm font-bold text-foreground">Question Breakdown</h2>
      <div className="flex flex-col gap-3 mb-8">
        {responses.map((r, i) => (
          <QuestionAccordion
            key={r.id}
            response={r}
            index={i}
            expanded={expanded === i}
            onToggle={() => setExpanded(expanded === i ? null : i)}
          />
        ))}
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          onClick={() => router.push('/mock')}
          className="btn-pop flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent py-3.5 font-heading font-bold text-white shadow-pop hover:bg-accent/80 transition"
        >
          <RefreshCw className="h-4 w-4" />New Mock Interview
        </button>
        <Link
          href="/dashboard"
          className="btn-pop flex flex-1 items-center justify-center gap-2 rounded-full border-2 border-foreground bg-transparent py-3.5 font-heading font-semibold text-foreground shadow-pop hover:bg-tertiary transition"
        >
          <TrendingUp className="h-4 w-4" />View My Progress
        </Link>
      </div>
    </div>
  )
}

export default function MockResultsWrapper() {
  return (
    <Suspense fallback={<div className="flex min-h-[80vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>}>
      <MockResults />
    </Suspense>
  )
}
