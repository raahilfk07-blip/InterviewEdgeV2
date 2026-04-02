'use client'

import { useState, useEffect, useRef, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ArrowLeft, ArrowRight, RefreshCw, CheckCircle2, XCircle, Eye, ChevronDown,
  ChevronUp, TrendingUp, MessageSquare, Clock, Zap,
  Loader2, AlertCircle,
} from 'lucide-react'
import clsx from 'clsx'
import { ScoreRing } from '@/components/ScoreRing'
import { AnnotatedVideoPlayer } from '@/components/AnnotatedVideoPlayer'
import { sessionStore } from '@/lib/session-store'
import { saveProgress } from '@/lib/progress-store'
import { recordPractice } from '@/lib/streak-store'
import { shiftCVMockQueue, getCVMockQueue } from '@/lib/cv-questions-store'
import { shiftDrillQueue, getDrillQueue, recordDrillScore } from '@/lib/drill-session-store'
import { getPercentile } from '@/lib/percentile'
import { getAgent } from '@/lib/agents'
import { PercentileBadge } from '@/components/PercentileBadge'
import { fetchWithRetry, readJsonResponse } from '@/lib/api-client'
import { AppPageShell } from '@/components/AppPageShell'
import { GazeReviewPanel } from '@/components/GazeReviewPanel'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'
import { sessionResponseFromDbRow } from '@/lib/session-response-from-db'
import type { SessionResponse, TimestampedFeedback } from '@/lib/types'
import { memo, callout } from '@/lib/content-emphasis'
import { formatAnswerClassification, normalizeAnalysisResult } from '@/lib/format-analysis'
import {
  buildEyeContactFeedbackLine,
  computeGazeSessionDerived,
  describeGazeTranscriptOverlap,
} from '@/lib/eye-tracking/gaze-interpretation'

function EyeContactBar({ percent, degraded }: { percent: number | null; degraded?: boolean }) {
  if (degraded || percent == null) {
    return (
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold text-foreground">Camera alignment</span>
          <span className="text-xs font-medium text-muted-fg">No reliable %</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[40%] rounded-full bg-muted-fg/25" title="Indeterminate — weak tracking" />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-muted-fg">
          <span>—</span>
          <span>Requires clearer face lock</span>
          <span>—</span>
        </div>
      </div>
    )
  }
  const good = percent >= 78
  const ok = percent >= 58
  const color = good ? 'bg-steel' : ok ? 'bg-warning' : 'bg-danger'
  const label = good ? 'Strong' : ok ? 'Mixed' : 'Needs work'
  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-sm">
        <span className="font-semibold text-foreground">Camera alignment</span>
        <span className={clsx('font-bold', good ? 'text-steel' : ok ? 'text-warning' : 'text-danger')}>
          ~{percent}% · {label}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className={clsx('h-full rounded-full transition-all duration-1000', color)}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
      <div className="mt-1.5 flex justify-between text-[10px] text-muted-fg">
        <span>0%</span>
        <span className="text-muted-fg">Directional estimate</span>
        <span>100%</span>
      </div>
    </div>
  )
}

function FillerWordBubble({ word, count }: { word: string; count: number }) {
  if (!count) return null
  const severity =
    count >= 5
      ? 'text-danger bg-danger/10 border border-danger/20'
      : count >= 3
        ? 'text-warning bg-warning/10 border border-warning/20'
        : 'text-muted-fg bg-muted border border-border'
  return (
    <span className={clsx('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-sm font-semibold', severity)}>
      &ldquo;{word}&rdquo;
      <span className="ml-0.5 rounded-full bg-background/80 px-1.5 py-0.5 text-xs">{count}×</span>
    </span>
  )
}

function TimestampBadge({ item }: { item: TimestampedFeedback }) {
  const mins = Math.floor(item.time / 60)
  const secs = item.time % 60
  const ts = mins > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `0:${String(secs).padStart(2, '0')}`
  const colorMap = {
    positive: 'border-2 border-steel/35 bg-steel/10 text-steel',
    warning: 'border-2 border-warning/40 bg-warning/10 text-warning',
    improvement: 'border-2 border-accent/40 bg-accent/10 text-accent',
  }
  return (
    <div className={clsx('flex gap-3 rounded-xl p-3', colorMap[item.type])}>
      <span className="flex-shrink-0 rounded border border-border bg-card px-1.5 py-0.5 text-[11px] font-mono font-bold text-foreground">
        {ts}
      </span>
      <p className="text-sm leading-relaxed text-foreground">{item.message}</p>
    </div>
  )
}

function TranscriptSection({ transcript, fillerWords }: { transcript: string; fillerWords: Record<string, number> }) {
  const escapeHtml = (value: string): string =>
    value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')

  const fillerList = Object.keys(fillerWords).filter((w) => fillerWords[w] > 0)

  // Highlight filler words in transcript
  let highlighted = escapeHtml(transcript)
  fillerList.sort((a, b) => b.length - a.length).forEach((word) => {
    const regex = new RegExp(`\\b(${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\b`, 'gi')
    highlighted = highlighted.replace(
      regex,
      `<mark class="transcript-filler-mark">$1</mark>`
    )
  })

  return (
    <div>
      {fillerList.length > 0 && (
        <p className="mb-3 text-xs leading-relaxed text-muted-fg">
          Filler words are{' '}
          <mark className="transcript-filler-mark text-xs">highlighted</mark>{' '}
          in your answer below.
        </p>
      )}
      <div
        className="content-memo rounded-xl border border-border bg-muted/30 px-4 py-4"
        dangerouslySetInnerHTML={{
          __html: highlighted || '<em class="text-muted-fg">No transcript available.</em>',
        }}
      />
    </div>
  )
}

type FeedbackLoadState = 'loading' | 'ready' | 'missing' | 'incomplete'

function FeedbackPage() {
  const router = useRouter()
  const params = useSearchParams()
  const { user, loading: userLoading } = useUser()
  /** Matches CV/session stores and sessionStore scoping (guest vs account). */
  const scopeId = user?.id ?? null
  const [loadState, setLoadState] = useState<FeedbackLoadState>('loading')
  const [response, setResponse] = useState<SessionResponse | null>(null)
  const [cloudSyncWarning, setCloudSyncWarning] = useState<string | null>(null)
  const [showModelAnswer, setShowModelAnswer] = useState(false)
  const [nextCVQuestionId, setNextCVQuestionId] = useState<string | null>(null)
  const [nextDrillQuestionId, setNextDrillQuestionId] = useState<string | null>(null)
  const [seekTo, setSeekTo] = useState<number | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  const savedRef = useRef(false)

  const uuidRe =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

  useEffect(() => {
    if (userLoading) return
    let cancelled = false

    async function load() {
      const id = params.get('id')

      if (id && uuidRe.test(id) && user) {
        const supabase = createClient()
        const { data: row } = await supabase.from('responses').select('*').eq('id', id).maybeSingle()
        if (cancelled) return
        if (row) {
          const sr = sessionResponseFromDbRow(row)
          setResponse(sr)
          setLoadState('ready')
          savedRef.current = true
          if (sr.videoUrl && videoRef.current) {
            videoRef.current.src = sr.videoUrl
          }
          const cvQueue = getCVMockQueue(scopeId)
          if (cvQueue.length > 0) setNextCVQuestionId(cvQueue[0])
          const drillQueue = getDrillQueue()
          if (drillQueue.length > 0) setNextDrillQuestionId(drillQueue[0])
          return
        }
      }

      const data = sessionStore.getResponse(id ?? undefined, scopeId)
      if (data?.analysis) {
        setResponse(data)
        setLoadState('ready')
        if (data.videoUrl && videoRef.current) {
          videoRef.current.src = data.videoUrl
        }
        const cvQueue = getCVMockQueue(scopeId)
        if (cvQueue.length > 0) setNextCVQuestionId(cvQueue[0])

        const drillQueue = getDrillQueue()
        if (drillQueue.length > 0) {
          setNextDrillQuestionId(drillQueue[0])
        }
        const progressDedupeKey = `ie_progress_saved_${user?.id ?? 'guest'}_${data.id}`
        const alreadySaved =
          typeof window !== 'undefined' && sessionStorage.getItem(progressDedupeKey) === '1'

        if (!savedRef.current && data.analysis && !alreadySaved) {
          savedRef.current = true
          try {
            sessionStorage.setItem(progressDedupeKey, '1')
          } catch {
            /* quota / private mode */
          }
          recordDrillScore(data.analysis.overallScore)
          saveProgress(
            {
              id: data.id,
              questionId: data.question.id,
              questionText: data.question.text,
              interviewType: data.question.type,
              category: data.question.category,
              overallScore: data.analysis.overallScore,
              contentScore: data.analysis.contentScore,
              structureScore: data.analysis.structureScore,
              communicationScore: data.analysis.communicationScore,
              eyeContactPercent: data.eyeContactPercent,
              fillerCount: data.analysis.fillerCount,
              wpm: data.analysis.wordsPerMinute,
              duration: data.duration,
              isMock: false,
              createdAt: data.createdAt,
            },
            scopeId
          )
          recordPractice(scopeId)

          const source = new URLSearchParams(window.location.search).get('source') || 'question_bank'
          const payload: Record<string, unknown> = {
            questionId: data.question.id,
            questionText: data.question.text,
            questionType: data.question.type,
            questionCategory: data.question.category,
            transcript: data.transcript,
            videoKey: data.videoKey ?? null,
            duration: data.duration,
            eyeContactPercent: data.eyeContactPercent,
            overallScore: data.analysis.overallScore,
            contentScore: data.analysis.contentScore,
            structureScore: data.analysis.structureScore,
            communicationScore: data.analysis.communicationScore,
            analysis: data.analysis,
            fillerCount: data.analysis.fillerCount,
            wordsPerMinute: data.analysis.wordsPerMinute,
            isMock: false,
            source,
          }
          if (uuidRe.test(data.id)) payload.id = data.id

          if (!user) {
            setCloudSyncWarning(
              'Sign in to save this session to your account. Scores are stored on this device only.'
            )
          } else {
            void (async () => {
              try {
                const [saveRes, streakRes] = await Promise.all([
                  fetchWithRetry(
                    '/api/save-response',
                    {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify(payload),
                    },
                    2,
                    60_000
                  ),
                  fetchWithRetry('/api/sync-streak', { method: 'POST' }, 2, 30_000),
                ])
                type SaveResponse = { saved: boolean; usageIncrementFailed?: boolean }
                type SyncStreakResponse = { synced: boolean; streak?: number }
                const saveJson = await readJsonResponse<SaveResponse>(saveRes)
                const streakJson = await readJsonResponse<SyncStreakResponse>(streakRes)
                if (!saveJson.saved || !streakJson.synced) {
                  setCloudSyncWarning(
                    'Could not sync this session to the cloud. Your scores are still saved on this device.'
                  )
                }
              } catch {
                setCloudSyncWarning(
                  'Could not sync this session to the cloud. Your scores are still saved on this device.'
                )
              }
            })()
          }
        }
      } else if (data && !data.analysis) {
        setResponse(data)
        setLoadState('incomplete')
      } else {
        setLoadState('missing')
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [params, user, userLoading])

  useEffect(() => {
    if (!response?.videoKey || response.videoUrl) return
    let cancelled = false
    void (async () => {
      try {
        const res = await fetch('/api/video-url', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ videoKey: response.videoKey }),
        })
        if (!res.ok) return
        const j = (await res.json()) as { url?: string }
        if (cancelled || !j.url) return
        setResponse((r) => (r ? { ...r, videoUrl: j.url } : r))
      } catch {
        /* ignore */
      }
    })()
    return () => {
      cancelled = true
    }
  }, [response?.videoKey, response?.videoUrl])

  if (loadState === 'loading') {
    return (
      <AppPageShell maxWidth="5xl" className="flex min-h-[40vh] flex-col items-center justify-center gap-6">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-fg">Loading feedback…</p>
        <button
          type="button"
          onClick={() => router.push('/interview')}
          className="text-sm font-medium text-accent underline underline-offset-2 hover:text-primary"
        >
          Back to practice
        </button>
      </AppPageShell>
    )
  }

  if (loadState === 'missing') {
    return (
      <AppPageShell maxWidth="lg" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-foreground bg-card shadow-pop">
          <XCircle className="h-12 w-12 text-muted-fg" />
        </div>
        <h1 className="font-heading text-2xl font-extrabold text-foreground">No feedback found</h1>
        <p className="max-w-md text-muted-fg">
          We could not find a session for this link. Open feedback from the same browser right after a practice
          session, or return to practice and complete a new question.
        </p>
        <button
          type="button"
          onClick={() => router.push('/interview')}
          className="btn-pop mt-2 rounded-2xl border-2 border-foreground bg-primary px-6 py-2.5 text-sm font-bold text-accent-fg shadow-pop"
        >
          Back to practice
        </button>
      </AppPageShell>
    )
  }

  if (loadState === 'incomplete' || !response?.analysis) {
    return (
      <AppPageShell maxWidth="lg" className="flex min-h-[50vh] flex-col items-center justify-center gap-4 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-warning bg-warning/10 shadow-soft">
          <AlertCircle className="h-12 w-12 text-warning" />
        </div>
        <h1 className="font-heading text-2xl font-extrabold text-foreground">Feedback incomplete</h1>
        <p className="max-w-md text-muted-fg">
          This session was saved without analysis. Try running another practice question.
        </p>
        <button
          type="button"
          onClick={() => router.push('/interview')}
          className="btn-pop mt-2 rounded-2xl border-2 border-foreground bg-primary px-6 py-2.5 text-sm font-bold text-accent-fg shadow-pop"
        >
          Back to practice
        </button>
      </AppPageShell>
    )
  }

  const { question, transcript, analysis: rawAnalysis, eyeContactPercent, duration } = response
  const analysis = normalizeAnalysisResult(rawAnalysis)
  const agent = getAgent(question.type, question.category)
  const { contentScore, structureScore, communicationScore, overallScore } = analysis
  const p = getPercentile(overallScore, 'overall')

  const totalFillers = analysis.fillerCount
  const wpm = analysis.wordsPerMinute
  const wpmLabel = wpm < 100 ? 'Too slow' : wpm > 180 ? 'Too fast' : 'Good pace'
  const wpmColor = wpm < 100 || wpm > 180 ? 'text-warning' : 'text-steel'

  const fillerEntries = Object.entries(analysis.fillerWords).filter(([, c]) => c > 0)

  const gazeSummaryForUi =
    response.gazeTrackingSummary ??
    (response.gazeTimeline && response.gazeTimeline.length > 0
      ? computeGazeSessionDerived(response.gazeTimeline, duration).gazeTrackingSummary
      : null)

  const eyeFeedbackFromSummary =
    gazeSummaryForUi != null
      ? buildEyeContactFeedbackLine({
          percent: gazeSummaryForUi.weightedPercent,
          summary: gazeSummaryForUi,
          durationSec: duration,
        })
      : null

  const eyeDisplayPercent =
    gazeSummaryForUi?.weightedPercent != null ? gazeSummaryForUi.weightedPercent : eyeContactPercent

  const gazeSegmentsForPanel =
    response.gazeSegments ??
    (response.gazeTimeline && response.gazeTimeline.length > 0
      ? computeGazeSessionDerived(response.gazeTimeline, duration).gazeSegments
      : undefined)

  const gazeTranscriptNote =
    gazeSegmentsForPanel &&
    gazeSegmentsForPanel.length > 0 &&
    analysis.timestampedFeedback.length > 0
      ? describeGazeTranscriptOverlap({
          segments: gazeSegmentsForPanel,
          timestampedFeedback: analysis.timestampedFeedback,
          durationSec: duration,
        })
      : null

  return (
    <AppPageShell maxWidth="5xl">
      {cloudSyncWarning && (
        <div
          role="status"
          className="mb-6 flex items-start gap-3 rounded-2xl border-2 border-warning/40 bg-warning/10 px-4 py-3 text-sm text-foreground"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-warning" />
          <p>{cloudSyncWarning}</p>
        </div>
      )}
      {/* ── Header ────────────────────────────────────────────────────── */}
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border-2 border-foreground bg-card p-5 shadow-pop sm:flex-row sm:items-start sm:justify-between">
        <div>
          <button
            type="button"
            onClick={() => router.push('/interview')}
            className="mb-3 flex items-center gap-1.5 text-sm font-medium text-muted-fg transition hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to practice
          </button>
          <h1 className="font-heading text-2xl font-extrabold text-foreground sm:text-3xl">Your feedback</h1>
          <p className="mt-1 max-w-xl line-clamp-2 text-sm text-muted-fg">{question.text}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:justify-end">
          {nextDrillQuestionId && (
            <button
              type="button"
              onClick={() => {
                const nextId = shiftDrillQueue()
                if (nextId) router.push(`/interview/session?questionId=${nextId}&source=drill`)
              }}
              className="btn-pop flex flex-shrink-0 items-center gap-2 rounded-2xl border-2 border-foreground bg-warning/15 px-4 py-2.5 text-sm font-bold text-foreground shadow-soft"
            >
              Next drill
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          {nextCVQuestionId && !nextDrillQuestionId && (
            <button
              type="button"
              onClick={() => {
                const nextId = shiftCVMockQueue(scopeId)
                if (nextId) router.push(`/interview/session?questionId=${nextId}&source=cv`)
              }}
              className="btn-pop flex flex-shrink-0 items-center gap-2 rounded-2xl border-2 border-foreground bg-primary px-4 py-2.5 text-sm font-bold text-accent-fg shadow-pop"
            >
              Next CV question
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => router.push(`/interview/session?questionId=${question.id}`)}
            className="btn-pop flex flex-shrink-0 items-center gap-2 rounded-2xl border-2 border-foreground bg-card px-4 py-2.5 text-sm font-bold text-foreground shadow-pop"
          >
            <RefreshCw className="h-4 w-4" />
            Retry question
          </button>
        </div>
      </div>

      {/* ── Score Overview ────────────────────────────────────────────── */}
      <div className="mb-6 rounded-2xl border-2 border-foreground bg-card p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-center gap-6 lg:flex-nowrap">
          <div className="flex flex-col items-center gap-3">
            <ScoreRing score={overallScore} label="Overall Score" subLabel="Weighted" size={110} />
            <PercentileBadge result={p} size="sm" />
          </div>
          <div className="hidden lg:block h-16 w-px bg-border" />
          <ScoreRing score={contentScore} label="Content" subLabel="Did you answer it?" size={85} />
          <ScoreRing score={structureScore} label="Structure" subLabel="STAR / framework" size={85} />
          <ScoreRing score={communicationScore} label="Communication" subLabel="Clarity & delivery" size={85} />
        </div>
      </div>

      {/* ── How you were read + debrief ─────────────────────────────── */}
      <div className="mb-6 rounded-2xl border-2 border-accent/25 bg-gradient-to-br from-accent/[0.06] to-card p-5 shadow-soft sm:p-6">
        <div className="mb-4 border-b border-accent/15 pb-3">
          <div className="flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.14em] text-accent">
            <Zap className="h-4 w-4 shrink-0" aria-hidden />
            {agent.name}
          </div>
          <p className="mt-1.5 text-[11px] font-medium leading-snug text-muted-fg">
            How you were read — then a short debrief. Grounded in what you actually said.
          </p>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-2">
          {analysis.answerClassification && (
            <span className="rounded-full border-2 border-foreground/10 bg-card px-3 py-1 text-xs font-bold text-foreground shadow-soft">
              {formatAnswerClassification(String(analysis.answerClassification))}
            </span>
          )}
          {typeof analysis.wouldMoveOn === 'boolean' && (
            <span
              className={clsx(
                'rounded-full border-2 px-3 py-1 text-xs font-bold',
                analysis.wouldMoveOn
                  ? 'border-steel/35 bg-steel/10 text-steel'
                  : 'border-warning/40 bg-warning/10 text-warning'
              )}
            >
              {analysis.wouldMoveOn ? 'Would move on' : 'Would probe further'}
            </span>
          )}
          {analysis.followUpRecommended && analysis.followUpQuestion && (
            <span className="rounded-full border-2 border-accent/35 bg-accent/10 px-3 py-1 text-xs font-bold text-foreground">
              Follow-up suggested
            </span>
          )}
        </div>

        {analysis.interviewerJudgement && (
          <blockquote className="mb-4 border-l-[3px] border-accent pl-4">
            <p className={`${memo.kicker} mb-1 text-accent`}>Interviewer read</p>
            <p className="text-base font-semibold leading-relaxed text-foreground">{analysis.interviewerJudgement}</p>
          </blockquote>
        )}

        {analysis.followUpRecommended && analysis.followUpQuestion && (
          <div className="mb-4 rounded-xl border-2 border-border bg-muted/40 px-4 py-3 shadow-soft">
            <p className={`${memo.kicker} mb-1`}>In-room follow-up</p>
            <p className={`${memo.body} text-foreground`}>{analysis.followUpQuestion}</p>
            {analysis.followUpMode && String(analysis.followUpMode) !== 'none' && (
              <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-muted-fg">
                Mode · {String(analysis.followUpMode)}
              </p>
            )}
          </div>
        )}

        <div className="space-y-3">
          <p className={`${memo.kicker} text-foreground`}>Debrief</p>
          <p className={`${memo.body} max-w-prose text-foreground`}>{analysis.summary}</p>
        </div>

        {analysis.modelComparison && (
          <div className={`${callout.neutral} mt-5 border-l-[3px] border-l-steel/50`}>
            <p className={`${memo.kicker} mb-1 text-steel`}>Benchmark gap</p>
            <p className={`${memo.body} max-w-prose text-foreground`}>{analysis.modelComparison}</p>
          </div>
        )}

        {(analysis.coachNote || analysis.nextFocusArea) && (
          <div className="mt-5 flex flex-col gap-4 border-t border-accent/15 pt-4 sm:flex-row sm:items-start sm:justify-between">
            {analysis.coachNote && (
              <div className="min-w-0 flex-1">
                <p className={`${memo.kicker} mb-1 text-steel`}>Next move</p>
                <p className={`${memo.body} max-w-prose`}>{analysis.coachNote}</p>
              </div>
            )}
            {analysis.nextFocusArea && (
              <div className="sm:max-w-[min(100%,20rem)] sm:text-right">
                <p className={`${memo.kicker} mb-1 text-muted-fg`}>Focus area</p>
                <p className="text-sm font-bold text-foreground">{analysis.nextFocusArea}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* ── Left Column ─────────────────────────────────────────────── */}
        <div className="flex flex-col gap-6 lg:col-span-3">
          {/* Video replay */}
          {response.videoUrl ? (
            <AnnotatedVideoPlayer
              videoUrl={response.videoUrl}
              timestampedFeedback={analysis.timestampedFeedback}
              duration={duration}
              eyeContactPercent={eyeDisplayPercent}
              eyeContactDegraded={eyeFeedbackFromSummary?.degraded ?? false}
              seekTo={seekTo}
              onSeek={() => setSeekTo(null)}
            />
          ) : (
            <div className="rounded-2xl border-2 border-border bg-muted/50 p-5 text-center">
              <p className="text-sm text-muted-fg">
                {response.videoKey
                  ? 'Loading video replay from your account… If it does not appear, your network may have blocked the download.'
                  : 'Video replay is only available during the current session or when you are signed in and the recording was uploaded. Transcript and scores are still available below.'}
              </p>
            </div>
          )}

          {/* Transcript */}
          <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-soft">
            <h2 className="mb-4 flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <MessageSquare className="h-4 w-4 text-accent" aria-hidden />
              Your transcript
            </h2>
            <TranscriptSection
              transcript={transcript}
              fillerWords={analysis.fillerWords}
            />
          </div>

          {/* Timestamped feedback */}
          {analysis.timestampedFeedback.length > 0 && (
            <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-soft">
              <h2 className="mb-4 flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                <Clock className="h-4 w-4 text-accent" />
                Timestamped feedback
              </h2>
              <p className="mb-3 text-xs text-muted-fg">
                {response.videoUrl ? 'Click a timestamp to jump to that moment in the replay.' : ''}
              </p>
              <div className="flex flex-col gap-2">
                {analysis.timestampedFeedback.map((item, i) => (
                  <button
                    key={i}
                    onClick={() => response.videoUrl ? setSeekTo(item.time) : undefined}
                    className={clsx('text-left', response.videoUrl && 'cursor-pointer hover:opacity-80 transition-opacity')}
                  >
                    <TimestampBadge item={item} />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Model answer — only shown when one exists (not for CV-based questions) */}
          {question.modelAnswer ? (
            <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-soft">
              <button
                type="button"
                onClick={() => setShowModelAnswer((v) => !v)}
                className="flex w-full items-center justify-between font-heading text-sm font-bold text-foreground"
              >
                <span className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4 text-tertiary" />
                  Model answer
                </span>
                {showModelAnswer ? (
                  <ChevronUp className="h-4 w-4 text-muted-fg" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-fg" />
                )}
              </button>
              {showModelAnswer && (
                <div className="mt-4 space-y-5 border-t-2 border-border pt-5">
                  <div>
                    <p className={`${memo.kicker} mb-2 text-muted-fg`}>Benchmark answer</p>
                    <p className={`${memo.body} max-w-prose`}>{question.modelAnswer}</p>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-fg">
                    The &ldquo;Benchmark gap&rdquo; above compares your take to a top-decile answer for this seat.
                  </p>
                  {question.keyPoints.length > 0 && (
                    <div>
                      <p className={`${memo.kicker} mb-3`}>Key points checklist</p>
                      <div className="flex flex-col gap-2">
                        {question.keyPoints.map((kp) => {
                          const covered = analysis.keyPointsCovered.some((c) =>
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
                                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-steel" aria-hidden />
                              ) : (
                                <XCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-danger" aria-hidden />
                              )}
                              <span className={covered ? 'text-foreground' : 'text-muted-fg'}>{kp}</span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-muted/30 p-5 shadow-soft">
              <p className="text-sm leading-relaxed text-muted-fg">
                No benchmark script for this prompt (e.g. CV-generated). The &ldquo;Benchmark gap&rdquo; in the debrief
                above is still your comparison to a top-decile answer for this seat.
              </p>
            </div>
          )}
        </div>

        {/* ── Right Column ────────────────────────────────────────────── */}
        <div className="flex flex-col gap-6 lg:col-span-2">
          {/* Camera alignment / gaze */}
          <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-soft">
            <h2 className="mb-4 flex items-center gap-2 font-heading text-sm font-bold text-foreground">
              <Eye className="h-4 w-4 text-accent" />
              {eyeFeedbackFromSummary?.headline ?? 'Camera alignment'}
            </h2>
            <EyeContactBar
              percent={eyeFeedbackFromSummary?.degraded ? null : eyeDisplayPercent}
              degraded={eyeFeedbackFromSummary?.degraded ?? false}
            />
            {eyeFeedbackFromSummary ? (
              <p className="mt-3 text-xs leading-relaxed text-muted-fg">{eyeFeedbackFromSummary.detail}</p>
            ) : (
              <>
                {eyeDisplayPercent < 80 && (
                  <p className="mt-3 text-xs leading-relaxed text-muted-fg">
                    Estimated camera engagement about {eyeDisplayPercent}% — directional, not exact without reliable
                    face tracking. Aim for steady lens contact on key points; improve lighting and framing for a clearer
                    read next time.
                  </p>
                )}
                {eyeDisplayPercent >= 80 && (
                  <p className="mt-3 text-xs leading-relaxed text-steel">
                    Strong estimated camera engagement — this usually reads as confident in video review when tracking
                    is reliable.
                  </p>
                )}
              </>
            )}
            {gazeTranscriptNote && (
              <p className="mt-3 text-xs leading-relaxed text-muted-fg border-l-2 border-border pl-3">
                {gazeTranscriptNote}
              </p>
            )}
            {response.gazeTimeline && response.gazeTimeline.length > 0 && (
              <div className="mt-6 border-t-2 border-border pt-5">
                <h3 className="mb-3 font-heading text-xs font-bold uppercase tracking-widest text-muted-fg">
                  Where your eyes were looking
                </h3>
                <GazeReviewPanel
                  samples={response.gazeTimeline}
                  durationSec={duration}
                  segments={gazeSegmentsForPanel}
                />
              </div>
            )}
          </div>

          {/* Speaking stats */}
          <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-soft">
            <h2 className="mb-4 font-heading text-sm font-bold text-foreground">Speaking stats</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat
                label="Duration"
                value={`${Math.floor(duration / 60) > 0 ? `${Math.floor(duration / 60)}m ` : ''}${duration % 60}s`}
                sub="recorded"
              />
              <Stat
                label="Pace"
                value={`${wpm} wpm`}
                sub={wpmLabel}
                valueClass={wpmColor}
              />
              <Stat
                label="Filler Words"
                value={totalFillers}
                sub={totalFillers === 0 ? 'Perfect' : totalFillers <= 3 ? 'Good' : 'Reduce these'}
                valueClass={totalFillers === 0 ? 'text-steel' : totalFillers <= 3 ? 'text-warning' : 'text-danger'}
              />
              <Stat
                label="Word Count"
                value={transcript.split(/\s+/).filter(Boolean).length}
                sub="words spoken"
              />
            </div>
            {fillerEntries.length > 0 && (
              <div className="mt-4 border-t-2 border-border pt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-fg">Filler breakdown</p>
                <div className="flex flex-wrap gap-2">
                  {fillerEntries.map(([word, count]) => (
                    <FillerWordBubble key={word} word={word} count={count} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Strengths + Improvements */}
          <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-soft sm:p-6">
            <h2 className="mb-5 border-b border-border pb-3 font-heading text-sm font-bold text-foreground">
              What went well / what to improve
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-6">
              <div className={callout.positive}>
                <p className={`${memo.kicker} mb-3 text-steel`}>Strengths</p>
                <ul className="space-y-3">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                      <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-steel" aria-hidden />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className={callout.caution}>
                <p className={`${memo.kicker} mb-3 text-warning`}>Improvements</p>
                <ul className="space-y-3">
                  {analysis.improvements.map((imp, i) => (
                    <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                      <span className="mt-1.5 font-semibold text-warning" aria-hidden>
                        →
                      </span>
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppPageShell>
  )
}

export default function FeedbackPageWrapper() {
  return (
    <Suspense
      fallback={
        <AppPageShell maxWidth="5xl" className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </AppPageShell>
      }
    >
      <FeedbackPage />
    </Suspense>
  )
}

function Stat({
  label,
  value,
  sub,
  valueClass = 'text-foreground',
}: {
  label: string
  value: number | string
  sub: string
  valueClass?: string
}) {
  return (
    <div className="rounded-xl border border-border bg-muted/60 p-3">
      <div className={clsx('text-lg font-black tabular-nums', valueClass)}>{value}</div>
      <div className="text-[10px] font-semibold uppercase tracking-widest text-muted-fg">{label}</div>
      <div className="text-[11px] text-muted-fg">{sub}</div>
    </div>
  )
}
