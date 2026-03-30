'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight, Clock, Zap, BookOpen } from 'lucide-react'
import clsx from 'clsx'
import { INTERVIEW_TYPES, FIRMS_BY_TYPE } from '@/lib/questions'
import type { InterviewType, QuestionCategory } from '@/lib/types'
import { AppPageShell, SectionCard } from '@/components/AppPageShell'

const MODES = [
  { questions: 3, label: 'Quick', icon: Zap, desc: '~10 minutes', color: 'text-success' },
  { questions: 5, label: 'Standard', icon: Clock, desc: '~20 minutes', color: 'text-accent' },
  { questions: 8, label: 'Full Mock', icon: BookOpen, desc: '~35 minutes', color: 'text-amber-600' },
]

const CATEGORY_OPTIONS: { value: QuestionCategory | 'Mixed'; label: string; desc: string }[] = [
  { value: 'Mixed', label: 'Mixed', desc: 'Technical + Behavioural' },
  { value: 'Technical', label: 'Technical Only', desc: 'Pure technical grilling' },
  { value: 'Behavioural', label: 'Behavioural Only', desc: 'Competency + fit questions' },
]

export default function MockSetupPage() {
  const router = useRouter()
  const [selectedType, setSelectedType] = useState<InterviewType>('IB')
  const [selectedFirm, setSelectedFirm] = useState<string>('Any')
  const [selectedCount, setSelectedCount] = useState(5)
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | 'Mixed'>('Mixed')

  const firmsForType = FIRMS_BY_TYPE[selectedType] ?? []

  function handleStart() {
    const firmParam = selectedFirm !== 'Any' ? `&firm=${encodeURIComponent(selectedFirm)}` : ''
    router.push(
      `/mock/session?type=${selectedType}&count=${selectedCount}&category=${selectedCategory}${firmParam}`
    )
  }

  return (
    <AppPageShell maxWidth="3xl">
      <div className="mb-10 rounded-2xl border-2 border-foreground bg-card p-7 text-center shadow-pop sm:p-9">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-muted px-4 py-1.5 text-sm font-semibold text-foreground">
          Full Mock Interview
        </div>
        <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">
          Simulate a real interview
        </h1>
        <p className="mt-3 text-slate-700">
          Multiple questions back-to-back. No feedback between questions.
          Aggregate score at the end — just like the real thing.
        </p>
      </div>

      <SectionCard className="mb-6" eyebrow="Setup" title="Interview type">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {INTERVIEW_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => { setSelectedType(t.value); setSelectedFirm('Any') }}
              className={clsx(
                'rounded-xl border-2 p-3.5 text-left text-sm transition',
                selectedType === t.value
                  ? 'border-foreground bg-accent/15 shadow-pop'
                  : 'border-foreground/20 bg-muted/50 hover:border-foreground/40'
              )}
            >
              <div className={clsx('font-heading font-semibold', selectedType === t.value ? 'text-foreground' : 'text-slate-800')}>
                {t.label}
              </div>
              <div className="mt-0.5 text-xs text-slate-600">{t.description}</div>
            </button>
          ))}
        </div>
      </SectionCard>

      {firmsForType.length > 0 && (
        <SectionCard className="mb-6" eyebrow="Optional" title="Target firm">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedFirm('Any')}
              className={clsx(
                'rounded-lg border-2 px-3 py-1.5 text-xs font-semibold transition',
                selectedFirm === 'Any'
                  ? 'border-foreground bg-accent text-white shadow-pop'
                  : 'border-foreground/20 bg-card text-slate-700 hover:border-foreground/50'
              )}
            >
              Any Firm
            </button>
            {firmsForType.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setSelectedFirm(f.value)}
                className={clsx(
                  'rounded-lg border-2 px-3 py-1.5 text-xs font-semibold transition',
                  selectedFirm === f.value
                    ? 'border-foreground bg-accent text-white shadow-pop'
                    : 'border-foreground/20 bg-card text-slate-700 hover:border-foreground/50'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </SectionCard>
      )}

      <SectionCard className="mb-6" title="Question mix">
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {CATEGORY_OPTIONS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setSelectedCategory(c.value)}
              className={clsx(
                'rounded-xl border-2 p-3.5 text-left text-sm transition',
                selectedCategory === c.value
                  ? 'border-foreground bg-accent/15 shadow-pop'
                  : 'border-foreground/20 bg-muted/50 hover:border-foreground/40'
              )}
            >
              <div className={clsx('font-heading font-bold', selectedCategory === c.value ? 'text-foreground' : 'text-slate-800')}>
                {c.label}
              </div>
              <div className="text-xs text-slate-600">{c.desc}</div>
            </button>
          ))}
        </div>
      </SectionCard>

      <SectionCard className="mb-8" title="Length">
        <div className="grid grid-cols-3 gap-2">
          {MODES.map((m) => (
            <button
              key={m.questions}
              type="button"
              onClick={() => setSelectedCount(m.questions)}
              className={clsx(
                'rounded-xl border-2 p-4 text-center transition',
                selectedCount === m.questions
                  ? 'border-foreground bg-accent/15 shadow-pop'
                  : 'border-foreground/20 bg-muted/50 hover:border-foreground/40'
              )}
            >
              <m.icon className={clsx('mx-auto mb-2 h-5 w-5', m.color)} />
              <div className={clsx('font-heading font-bold', selectedCount === m.questions ? 'text-foreground' : 'text-slate-800')}>
                {m.label}
              </div>
              <div className="text-xs text-slate-600">{m.questions} questions</div>
              <div className="text-xs text-slate-600">{m.desc}</div>
            </button>
          ))}
        </div>
      </SectionCard>

      <div className="mb-8 rounded-2xl border-2 border-foreground/80 bg-muted/40 p-5 text-sm text-slate-800">
        <p className="mb-2 font-heading font-semibold text-foreground">How mock interviews work</p>
        <ul className="space-y-1.5">
          <li>· The AI interviewer speaks each question aloud — no reading from a screen</li>
          <li>· 30 seconds to prepare, 90 seconds to answer</li>
          <li>· 5-second break between questions</li>
          <li>· <strong className="text-foreground">No feedback until you finish all questions</strong></li>
          <li>· Aggregate score report at the end</li>
        </ul>
      </div>

      <button
        type="button"
        onClick={handleStart}
        className="btn-pop flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent px-6 py-4 font-heading text-lg font-bold text-white shadow-pop"
      >
        Begin Mock Interview
        <ArrowRight className="h-5 w-5" />
      </button>
    </AppPageShell>
  )
}
