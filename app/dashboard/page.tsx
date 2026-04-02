'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ArrowRight, TrendingUp, Target, Eye, MessageSquare, Zap, Trophy, AlertTriangle, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import {
  getHistory,
  computeStats,
  clearHistory,
  dedupeProgressById,
  progressEntryFromSupabaseResponse,
  type ProgressEntry,
  type Stats,
} from '@/lib/progress-store'
import { analyseWeakSpots } from '@/lib/weak-spot-engine'
import { memo, callout } from '@/lib/content-emphasis'
import { StreakBanner } from '@/components/StreakBanner'
import { AppPageShell } from '@/components/AppPageShell'
import { useUser } from '@/hooks/useUser'
import { createClient } from '@/lib/supabase/client'

function LineChart({ data, color = '#5B7A9C' }: { data: number[]; color?: string }) {
  if (data.length < 2) {
    return (
      <div className="flex h-full items-center justify-center text-xs text-muted-fg">
        Need 2+ sessions to show trend
      </div>
    )
  }
  const W = 300
  const H = 80
  const PAD = 6
  const min = 0
  const max = 10
  const points = data.map((v, i) => {
    const x = PAD + (i / (data.length - 1)) * (W - PAD * 2)
    const y = PAD + ((max - v) / (max - min)) * (H - PAD * 2)
    return [x, y] as [number, number]
  })
  const pathD = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ')
  const fillD = pathD + ` L ${points[points.length - 1][0]} ${H} L ${points[0][0]} ${H} Z`

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={fillD} fill="url(#chartFill)" />
      <path d={pathD} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      {points.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill={color} />
      ))}
    </svg>
  )
}

function StatCard({
  label,
  value,
  sub,
  icon: Icon,
  color = 'text-steel',
}: {
  label: string
  value: string | number
  sub?: string
  icon: React.ElementType
  color?: string
}) {
  return (
    <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-pop">
      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-steel/10">
        <Icon className={clsx('h-4 w-4', color)} />
      </div>
      <div className="font-heading text-xl font-extrabold text-foreground">{value}</div>
      <div className="text-sm font-semibold text-muted-fg">{label}</div>
      {sub && <div className="mt-0.5 text-xs text-slate-600">{sub}</div>}
    </div>
  )
}

function ScoreBar({ label, value, max = 10 }: { label: string; value: number; max?: number }) {
  const pct = (value / max) * 100
  const color = value >= 7 ? 'bg-steel' : value >= 5 ? 'bg-warning' : 'bg-danger'
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="text-foreground">{label}</span>
        <span className="font-bold text-foreground">{value}/10</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div className={clsx('h-full rounded-full transition-all duration-700', color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

function HistoryRow({ entry }: { entry: ProgressEntry }) {
  const scoreColor =
    entry.overallScore >= 7 ? 'text-steel' : entry.overallScore >= 5 ? 'text-warning' : 'text-danger'
  return (
    <Link
      href={`/feedback?id=${entry.id}`}
      className="btn-pop flex items-center gap-4 rounded-xl border-2 border-foreground bg-card px-4 py-3 text-sm shadow-soft transition hover:bg-muted"
    >
      <div className="flex-shrink-0">
        <span className={clsx('font-heading text-xl font-extrabold', scoreColor)}>{entry.overallScore.toFixed(1)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">{entry.questionText}</p>
        <p className="text-xs text-muted-fg">
          {entry.interviewType} · {entry.category} ·{' '}
          {new Date(entry.createdAt).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
      <div className="hidden flex-shrink-0 items-center gap-3 text-xs text-muted-fg sm:flex">
        <span className="flex items-center gap-1" title="Camera engagement estimate (directional)">
          <Eye className="h-3 w-3" />
          {entry.eyeContactPercent}%
        </span>
        <span>{entry.fillerCount} fillers</span>
        <span>{entry.wpm} wpm</span>
      </div>
    </Link>
  )
}

export default function DashboardPage() {
  const [history, setHistory] = useState<ProgressEntry[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [weakSpot, setWeakSpot] = useState<ReturnType<typeof analyseWeakSpots>>(null)
  const [dbLoading, setDbLoading] = useState(false)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const { user, loading: userLoading } = useUser()

  useEffect(() => {
    async function loadHistory() {
      setHistoryError(null)
      if (user) {
        setDbLoading(true)
        try {
          const supabase = createClient()
          const { data, error } = await supabase
            .from('responses')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false })
            .limit(200)

          if (error) throw error

          if (data && data.length > 0) {
            const entries: ProgressEntry[] = dedupeProgressById(data.map(progressEntryFromSupabaseResponse))
            setHistory(entries)
            setStats(computeStats(entries))
            if (entries.length >= 2) setWeakSpot(analyseWeakSpots(entries))
            setDbLoading(false)
            return
          }

          // Signed in but no cloud rows — show empty (do not merge another user’s or guest device history).
          setHistory([])
          setStats(null)
          setWeakSpot(null)
          setDbLoading(false)
          return
        } catch (e) {
          console.error(e)
          setHistoryError('Could not load your account history. Try refreshing.')
          setHistory([])
          setStats(null)
          setWeakSpot(null)
          setDbLoading(false)
          return
        }
      }

      const h = getHistory(null)
      setHistory(h)
      setStats(computeStats(h))
      if (h.length >= 2) setWeakSpot(analyseWeakSpots(h))
    }

    if (!userLoading) loadHistory()
  }, [user, userLoading])

  async function handleClear() {
    if (!confirm('Clear all your practice history? This cannot be undone.')) return
    if (user) {
      const supabase = createClient()
      const { error } = await supabase.from('responses').delete().eq('user_id', user.id)
      if (error) {
        alert('Could not clear cloud history. Try again.')
        return
      }
    }
    clearHistory(user?.id ?? null)
    setHistory([])
    setStats(null)
    setWeakSpot(null)
  }

  if (userLoading || (dbLoading && history.length === 0)) {
    return (
      <AppPageShell maxWidth="lg" className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-accent" />
      </AppPageShell>
    )
  }

  if (!history.length) {
    return (
      <AppPageShell maxWidth="lg" className="flex flex-col items-center justify-center text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-foreground bg-card shadow-pop">
          <TrendingUp className="h-10 w-10 text-accent" />
        </div>
        <h1 className="font-heading mb-2 text-2xl font-extrabold text-foreground">No practice history yet</h1>
        <p className="mb-8 max-w-md text-slate-700">Complete your first interview to see scores, trends, and streaks here.</p>
        <Link
          href="/interview"
          className="btn-pop inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-accent px-6 py-3 font-heading font-bold text-accent-fg shadow-pop"
        >
          Start practising <ArrowRight className="h-4 w-4" />
        </Link>
      </AppPageShell>
    )
  }

  const displayed = showAll ? history : history.slice(0, 5)

  return (
    <AppPageShell maxWidth="5xl">
      <div className="mb-8 flex flex-col gap-4 rounded-2xl border-2 border-foreground bg-card p-5 shadow-pop sm:flex-row sm:items-start sm:justify-between sm:p-6">
        <div>
          <h1 className="font-heading text-3xl font-extrabold text-foreground">Your progress</h1>
          <p className="mt-1 text-slate-700">
            {history.length} session{history.length !== 1 ? 's' : ''}{' '}
            {user ? 'in your account' : 'on this device'}
            {dbLoading && ' · Loading…'}
          </p>
          {historyError && (
            <p className="mt-2 text-sm text-warning">{historyError}</p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/interview"
            className="btn-pop inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-accent px-4 py-2.5 text-sm font-heading font-bold text-accent-fg shadow-pop"
          >
            Practise <ArrowRight className="h-4 w-4" />
          </Link>
          {history.length > 0 && (
            <button
              type="button"
              onClick={handleClear}
              className="rounded-full border-2 border-foreground/30 px-4 py-2.5 text-sm font-semibold text-muted-fg hover:border-foreground hover:text-foreground"
            >
              {user ? 'Clear account history' : 'Clear device history'}
            </button>
          )}
        </div>
      </div>

      <StreakBanner />

      {stats && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <StatCard
              label="Avg overall"
              value={stats.avgOverall}
              sub={`Best: ${stats.bestScore}`}
              icon={Trophy}
              color="text-steel"
            />
            <StatCard label="Sessions" value={stats.totalSessions} icon={Target} color="text-accent" />
            <StatCard
              label="Camera (est.)"
              value={`${stats.avgEyeContact}%`}
              sub="avg · directional"
              icon={Eye}
              color="text-steel-light"
            />
            <StatCard
              label="Filler words"
              value={stats.avgFillers}
              sub="avg per answer"
              icon={MessageSquare}
              color="text-warning"
            />
          </div>

          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-pop">
              <h2 className="mb-4 flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                <TrendingUp className="h-4 w-4 text-accent" />
                Score trend (last {stats.recentTrend.length} sessions)
              </h2>
              <div className="h-20">
                <LineChart data={stats.recentTrend} />
              </div>
              <div className="mt-3 flex justify-between text-xs text-muted-fg">
                <span>Oldest</span>
                <span>Most recent</span>
              </div>
            </div>

            <div className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-pop">
              <h2 className="mb-4 flex items-center gap-2 font-heading text-sm font-bold text-foreground">
                <Zap className="h-4 w-4 text-steel" />
                Average scores
              </h2>
              <div className="flex flex-col gap-3">
                <ScoreBar label="Content" value={stats.avgContent} />
                <ScoreBar label="Structure" value={stats.avgStructure} />
                <ScoreBar label="Communication" value={stats.avgCommunication} />
              </div>
            </div>
          </div>

          {weakSpot ? (
            <div className={clsx('mb-6 flex flex-col gap-4 sm:flex-row sm:items-start', callout.caution)}>
              <AlertTriangle className="mt-0.5 h-5 w-5 flex-shrink-0 text-warning" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-heading text-sm font-bold uppercase tracking-wide text-foreground">
                  Weak spot:{' '}
                  {weakSpot.weakestDimension.charAt(0).toUpperCase() + weakSpot.weakestDimension.slice(1)}
                </p>
                <p className={`mt-2 ${memo.body} text-foreground`}>{weakSpot.specificWeaknesses[0]}</p>
                <p className={`mt-2 ${memo.bodySecondary}`}>
                  <span className="font-medium text-foreground">{weakSpot.recommendedPlan.title}</span>
                  {' · '}
                  {weakSpot.recommendedPlan.estimatedTime}
                </p>
              </div>
              <Link
                href="/drill"
                className="flex-shrink-0 self-start rounded-full border-2 border-foreground bg-card px-4 py-2 text-sm font-bold text-foreground shadow-pop hover:bg-muted"
              >
                Start drill
              </Link>
            </div>
          ) : (
            <div className="mb-6 flex flex-col gap-3 rounded-2xl border-2 border-foreground bg-muted/40 p-5 sm:flex-row sm:items-center">
              <AlertTriangle className="h-5 w-5 flex-shrink-0 text-muted-fg" />
              <div className="flex-1">
                <p className="font-heading font-bold text-foreground">Weakest area: {stats.weakestArea}</p>
                <p className="text-sm text-slate-700">Complete 2+ sessions to unlock targeted drill recommendations.</p>
              </div>
              <Link
                href="/interview"
                className="flex-shrink-0 rounded-full border-2 border-foreground bg-accent px-4 py-2 text-sm font-bold text-accent-fg shadow-pop"
              >
                Practise
              </Link>
            </div>
          )}
        </>
      )}

      <div>
        <h2 className="mb-4 font-heading text-sm font-bold uppercase tracking-widest text-muted-fg">Recent sessions</h2>
        <div className="flex flex-col gap-2">
          {displayed.map((e) => (
            <HistoryRow key={`${e.id}:${e.createdAt}`} entry={e} />
          ))}
        </div>
        {history.length > 5 && !showAll && (
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="mt-4 w-full rounded-xl border-2 border-foreground/30 py-3 text-sm font-semibold text-muted-fg transition hover:border-foreground hover:text-foreground"
          >
            Show all {history.length} sessions
          </button>
        )}
      </div>
    </AppPageShell>
  )
}
