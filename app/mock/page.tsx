'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import clsx from 'clsx'
import { INTERVIEW_TYPES, FIRMS_BY_TYPE } from '@/lib/questions'
import type { InterviewType, QuestionCategory } from '@/lib/types'
import { AppPageShell, SectionCard } from '@/components/AppPageShell'
import { OnboardingGuide, useNeedsOnboarding } from '@/components/OnboardingGuide'

const MODES = [
  { questions: 3, label: 'Quick', desc: '3 questions, ~10 min' },
  { questions: 5, label: 'Standard', desc: '5 questions, ~20 min' },
  { questions: 8, label: 'Full Mock', desc: '8 questions, ~35 min' },
]

const CATEGORY_OPTIONS: { value: QuestionCategory | 'Mixed'; label: string }[] = [
  { value: 'Mixed', label: 'Mixed' },
  { value: 'Technical', label: 'Technical Only' },
  { value: 'Behavioural', label: 'Behavioural Only' },
]

export default function MockSetupPage() {
  const router = useRouter()
  const [selectedType, setSelectedType] = useState<InterviewType>('IB')
  const [selectedFirm, setSelectedFirm] = useState<string>('Any')
  const [selectedCount, setSelectedCount] = useState(5)
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | 'Mixed'>('Mixed')

  const needsOnboarding = useNeedsOnboarding()
  const [showOnboarding, setShowOnboarding] = useState(false)

  useEffect(() => {
    if (needsOnboarding) setShowOnboarding(true)
  }, [needsOnboarding])

  const firmsForType = FIRMS_BY_TYPE[selectedType] ?? []

  function handleStart() {
    const firmParam = selectedFirm !== 'Any' ? `&firm=${encodeURIComponent(selectedFirm)}` : ''
    router.push(
      `/mock/session?type=${selectedType}&count=${selectedCount}&category=${selectedCategory}${firmParam}`
    )
  }

  return (
    <AppPageShell maxWidth="3xl">
      {showOnboarding && (
        <OnboardingGuide onComplete={() => setShowOnboarding(false)} />
      )}

      <div className="mb-3">
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Mock interview</p>
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-slate-900">Simulate a real interview</h1>
        <p className="mt-2 max-w-2xl text-[15px] text-slate-500">
          Back-to-back questions with a single score report at the end.
        </p>
      </div>

      <SectionCard className="mb-2" eyebrow="Setup" title="Interview type">
        <div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {INTERVIEW_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => { setSelectedType(t.value); setSelectedFirm('Any') }}
              className={clsx(
                'rounded-lg p-2 text-left transition',
                selectedType === t.value
                  ? 'border-2 border-slate-900 bg-white'
                  : 'border border-slate-200 bg-white hover:border-slate-300'
              )}
            >
              <div className={clsx('text-xs font-semibold', selectedType === t.value ? 'text-slate-900' : 'text-slate-800')}>
                {t.label}
              </div>
            </button>
          ))}
        </div>
      </SectionCard>

      {firmsForType.length > 0 && (
        <SectionCard className="mb-2" eyebrow="Optional" title="Target firm">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedFirm('Any')}
              className={clsx(
                'rounded-md px-3 py-1.5 text-xs transition',
                selectedFirm === 'Any'
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'border border-slate-200 bg-white text-slate-600 font-medium hover:border-slate-300'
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
                  'rounded-md px-3 py-1.5 text-xs transition',
                  selectedFirm === f.value
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'border border-slate-200 bg-white text-slate-600 font-medium hover:border-slate-300'
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </SectionCard>
      )}

      <SectionCard className="mb-2" title="Mock format">
        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-fg">Question mix</p>
        <div className="mb-3 flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setSelectedCategory(c.value)}
              className={clsx(
                'rounded-md border px-4 py-2 text-sm transition',
                selectedCategory === c.value
                  ? 'border-slate-900 bg-white font-semibold text-slate-900'
                  : 'border-slate-200 bg-white font-medium text-slate-600 hover:border-slate-300'
              )}
            >
              {c.label}
            </button>
          ))}
        </div>

        <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-fg">Length</p>
        <div className="flex flex-col gap-1">
          {MODES.map((m) => (
            <button
              key={m.questions}
              type="button"
              onClick={() => setSelectedCount(m.questions)}
              className={clsx(
                'rounded-md border p-2.5 text-left text-sm transition',
                selectedCount === m.questions
                  ? 'border-slate-900 bg-white font-semibold text-slate-900'
                  : 'border-slate-200 bg-white font-medium text-slate-600 hover:border-slate-300'
              )}
            >
              {m.label} — {m.desc}
            </button>
          ))}
        </div>
      </SectionCard>

      <p className="mb-2 text-center text-xs text-slate-400">
        30s prep · 90s answer · 5s break · Feedback at the end
      </p>

      <button
        type="button"
        onClick={handleStart}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        Begin Mock Interview
        <ArrowRight className="h-4 w-4" />
      </button>
    </AppPageShell>
  )
}
