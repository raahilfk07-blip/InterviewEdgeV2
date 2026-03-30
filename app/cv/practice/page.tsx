'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  ArrowLeft, ArrowRight, Loader2, AlertCircle,
  Play, Zap, RefreshCw,
} from 'lucide-react'
import clsx from 'clsx'
import { getCV, type CVData } from '@/lib/cv-store'
import { saveCVQuestions, clearCVQuestions } from '@/lib/cv-questions-store'
import type { Question, InterviewType, QuestionCategory, Difficulty } from '@/lib/types'
import { AppPageShell } from '@/components/AppPageShell'
import { fetchWithRetry } from '@/lib/api-client'

type PageState = 'setup' | 'loading' | 'ready' | 'error'

interface RawCVQuestion {
  id: string
  text: string
  category: string
  targetExperienceId: string | null
  targetProjectId?: string | null
  targetCompany: string | null
  difficulty: string
  keyPoints: string[]
  followUp: string | null
  segue?: string | null
  prepTime: number
  answerTime: number
}

const INTERVIEW_TYPES: { value: InterviewType; label: string; description: string; abbr?: string }[] = [
  { value: 'IB', label: 'Investment Banking', description: 'M&A, ECM, DCM, restructuring' },
  { value: 'PE', label: 'Private Equity', description: 'Buyouts, growth equity, portfolio ops' },
  { value: 'AM', label: 'Asset Management', description: 'Long-only, macro, fundamental research' },
  { value: 'HF', label: 'Hedge Fund', description: 'L/S equity, quant, global macro' },
  { value: 'Consulting', label: 'Consulting', description: 'Strategy, operations, financial advisory', abbr: 'Cons' },
]

const CATEGORY_COLORS: Record<string, string> = {
  Technical: 'text-accent bg-accent/10 border-accent/30',
  Behavioural: 'text-emerald-800 bg-success/15 border-success/30',
  Fit: 'text-amber-800 bg-amber-100 border-amber-300',
  Commercial: 'text-sky-800 bg-sky-100 border-sky-300',
}

const DIFFICULTY_COLORS: Record<string, string> = {
  Easy: 'text-success',
  Medium: 'text-amber-600',
  Hard: 'text-danger',
}

function mapToQuestion(q: RawCVQuestion, type: InterviewType): Question {
  const tips: string[] = []
  if (q.followUp) tips.push(`Possible follow-up: ${q.followUp}`)
  if (q.segue) tips.push(`Interviewer note: ${q.segue}`)
  return {
    id: q.id,
    type,
    category: q.category as QuestionCategory,
    difficulty: q.difficulty as Difficulty,
    text: q.text,
    modelAnswer: '',
    keyPoints: q.keyPoints,
    prepTime: q.prepTime,
    answerTime: q.answerTime,
    tips,
    targetExperienceId: q.targetExperienceId,
    targetProjectId: q.targetProjectId ?? null,
    targetCompany: q.targetCompany,
    interviewerSegue: q.segue ?? null,
  }
}

function saveCVMockQueue(ids: string[]): void {
  try {
    sessionStorage.setItem('cv_mock_queue', JSON.stringify(ids))
  } catch {}
}

export default function CVPracticePage() {
  const router = useRouter()
  const [cvData, setCVData] = useState<CVData | null>(null)
  const [state, setState] = useState<PageState>('setup')
  const [selectedType, setSelectedType] = useState<InterviewType | null>(null)
  const [questions, setQuestions] = useState<RawCVQuestion[]>([])
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const cv = getCV()
    if (!cv) {
      router.replace('/cv')
      return
    }
    setCVData(cv)
  }, [router])

  async function generateQuestions() {
    if (!selectedType || !cvData) return
    setState('loading')
    clearCVQuestions()
    try {
      const res = await fetchWithRetry(
        '/api/generate-cv-questions',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cvData, interviewType: selectedType, count: 6 }),
        },
        2,
        120_000
      )
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: 'Failed to generate questions' }))
        throw new Error(body.error || 'Failed to generate questions')
      }
      const { questions: raw } = await res.json()
      setQuestions(raw)
      const mapped = (raw as RawCVQuestion[]).map((q) => mapToQuestion(q, selectedType))
      saveCVQuestions(mapped)
      setState('ready')
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate questions')
      setState('error')
    }
  }

  function startQuestion(id: string) {
    router.push(`/interview/session?questionId=${id}&source=cv`)
  }

  function startFullMock() {
    if (!questions.length) return
    const ids = questions.map((q) => q.id)
    saveCVMockQueue(ids.slice(1))
    router.push(`/interview/session?questionId=${ids[0]}&source=cv`)
  }

  if (!cvData) {
    return (
      <AppPageShell maxWidth="lg" className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </AppPageShell>
    )
  }

  if (state === 'loading') {
    const companies = cvData.experiences
      .filter((e) => e.interviewable)
      .slice(0, 2)
      .map((e) => e.company)
    return (
      <AppPageShell maxWidth="lg" className="flex flex-col items-center justify-center gap-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-foreground bg-card shadow-pop">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
        <div>
          <h2 className="font-heading text-xl font-extrabold text-foreground">Your interviewer is reading your CV…</h2>
          <p className="mt-2 text-sm text-slate-700">
            Generating {selectedType} questions tailored to your experience
            {companies.length > 0 && <> at {companies.join(' and ')}</>}.
          </p>
        </div>
      </AppPageShell>
    )
  }

  if (state === 'error') {
    return (
      <AppPageShell maxWidth="lg" className="py-16 text-center">
        <div className="mb-5 flex h-14 w-14 mx-auto items-center justify-center rounded-2xl border-2 border-danger/40 bg-danger/10">
          <AlertCircle className="h-7 w-7 text-danger" />
        </div>
        <h2 className="font-heading mb-2 text-xl font-extrabold text-foreground">Failed to generate questions</h2>
        <p className="mb-6 text-slate-700">{errorMsg}</p>
        <button
          type="button"
          onClick={() => setState('setup')}
          className="btn-pop rounded-full border-2 border-foreground bg-accent px-6 py-3 font-heading font-bold text-white shadow-pop"
        >
          Try again
        </button>
      </AppPageShell>
    )
  }

  if (state === 'ready') {
    return (
      <AppPageShell maxWidth="3xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <button
              type="button"
              onClick={() => { setState('setup'); setQuestions([]) }}
              className="mb-3 flex items-center gap-1.5 text-sm font-medium text-muted-fg transition hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Change interview type
            </button>
            <h1 className="font-heading text-2xl font-extrabold text-foreground">Your CV questions</h1>
            <p className="mt-1 text-sm text-slate-700">
              {questions.length} questions · {selectedType} · {cvData.name}
            </p>
          </div>
          <button
            type="button"
            onClick={generateQuestions}
            className="flex flex-shrink-0 items-center gap-2 rounded-full border-2 border-foreground bg-card px-4 py-2.5 text-sm font-semibold text-foreground shadow-soft transition hover:bg-muted"
          >
            <RefreshCw className="h-4 w-4" />
            Regenerate
          </button>
        </div>

        <button
          type="button"
          onClick={startFullMock}
          className="btn-pop mb-6 flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent px-6 py-4 font-heading text-base font-bold text-white shadow-pop"
        >
          <Zap className="h-5 w-5" />
          Start full mock ({questions.length} questions in sequence)
        </button>

        <div className="flex flex-col gap-3">
          {questions.map((q, i) => (
            <div
              key={q.id}
              className="rounded-2xl border-2 border-foreground bg-card p-5 shadow-soft transition hover:shadow-pop"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-muted-fg">Q{i + 1}</span>
                    <span
                      className={clsx(
                        'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                        CATEGORY_COLORS[q.category] ?? 'border-border bg-muted text-slate-700'
                      )}
                    >
                      {q.category}
                    </span>
                    <span
                      className={clsx(
                        'text-[10px] font-semibold',
                        DIFFICULTY_COLORS[q.difficulty] ?? 'text-muted-fg'
                      )}
                    >
                      {q.difficulty}
                    </span>
                    {q.targetCompany && (
                      <span className="rounded-full border border-foreground/20 bg-muted px-2 py-0.5 text-[10px] text-slate-700">
                        {q.targetCompany}
                      </span>
                    )}
                  </div>

                  <p className="text-sm font-medium leading-relaxed text-foreground">{q.text}</p>

                  {q.keyPoints.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5">
                      {q.keyPoints.slice(0, 3).map((kp, j) => (
                        <span key={j} className="text-[10px] text-slate-600">
                          · {kp}
                        </span>
                      ))}
                      {q.keyPoints.length > 3 && (
                        <span className="text-[10px] text-slate-500">+{q.keyPoints.length - 3} more</span>
                      )}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => startQuestion(q.id)}
                  className="flex flex-shrink-0 items-center gap-1.5 rounded-full border-2 border-foreground bg-accent/10 px-3 py-2 text-sm font-bold text-accent hover:bg-accent/20"
                >
                  <Play className="h-3.5 w-3.5" />
                  Practice
                </button>
              </div>
            </div>
          ))}
        </div>
      </AppPageShell>
    )
  }

  return (
    <AppPageShell maxWidth="2xl">
      <button
        type="button"
        onClick={() => router.push('/cv')}
        className="mb-6 flex items-center gap-1.5 text-sm font-medium text-muted-fg transition hover:text-foreground"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to CV
      </button>

      <h1 className="font-heading mb-2 text-3xl font-extrabold text-foreground">CV practice</h1>
      <p className="mb-1 text-slate-700">
        Questions tailored to your experience
        {cvData.experiences.filter((e) => e.interviewable).length > 0 && (
          <>
            {' '}
            at{' '}
            <span className="font-semibold text-foreground">
              {cvData.experiences
                .filter((e) => e.interviewable)
                .slice(0, 2)
                .map((e) => e.company)
                .join(', ')}
              {cvData.experiences.filter((e) => e.interviewable).length > 2 ? ' and more' : ''}
            </span>
          </>
        )}
        .
      </p>
      <p className="mb-8 text-sm text-slate-600">Select the interview type you are targeting.</p>

      <div className="grid gap-3">
        {INTERVIEW_TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setSelectedType(t.value)}
            className={clsx(
              'btn-pop flex items-center gap-4 rounded-2xl border-2 p-5 text-left transition',
              selectedType === t.value
                ? 'border-foreground bg-accent/10 shadow-pop'
                : 'border-foreground/25 bg-card hover:border-foreground/50'
            )}
          >
            <div
              className={clsx(
                'flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl',
                selectedType === t.value ? 'bg-accent/20' : 'bg-muted'
              )}
            >
              <span className="text-base font-black text-accent">{t.abbr ?? t.value}</span>
            </div>
            <div className="flex-1">
              <div
                className={clsx(
                  'font-heading font-bold transition',
                  selectedType === t.value ? 'text-foreground' : 'text-slate-800'
                )}
              >
                {t.label}
              </div>
              <div className="text-sm text-slate-600">{t.description}</div>
            </div>
            {selectedType === t.value && (
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border-2 border-foreground bg-accent">
                <span className="text-xs font-black text-white">✓</span>
              </div>
            )}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={generateQuestions}
        disabled={!selectedType}
        className="btn-pop mt-6 flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent py-4 font-heading text-base font-bold text-white shadow-pop disabled:cursor-not-allowed disabled:opacity-40"
      >
        Generate my questions
        <ArrowRight className="h-5 w-5" />
      </button>
    </AppPageShell>
  )
}
