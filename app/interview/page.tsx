'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import { INTERVIEW_TYPES, getCategories, getRandomQuestion, FIRMS_BY_TYPE, getRandomFirmQuestion } from '@/lib/questions'
import type { InterviewType, QuestionCategory } from '@/lib/types'
import { AppPageShell } from '@/components/AppPageShell'
import { OnboardingGuide, useNeedsOnboarding, resetOnboarding } from '@/components/OnboardingGuide'

function InterviewSetup() {
  const router = useRouter()
  const params = useSearchParams()
  const initialType = (params.get('type') as InterviewType) || null

  const [step, setStep] = useState<1 | 2>(initialType ? 2 : 1)
  const [selectedType, setSelectedType] = useState<InterviewType | null>(initialType)
  const [selectedFirm, setSelectedFirm] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | null>(null)

  const needsOnboarding = useNeedsOnboarding()
  const [showOnboarding, setShowOnboarding] = useState(false)

  useEffect(() => {
    if (needsOnboarding) setShowOnboarding(true)
  }, [needsOnboarding])

  const categories = selectedType ? getCategories(selectedType) : []
  const firmsForType = selectedType ? (FIRMS_BY_TYPE[selectedType] ?? []) : []

  function handleTypeSelect(type: InterviewType) {
    setSelectedType(type)
    setSelectedFirm(null)
    setSelectedCategory(null)
    setStep(2)
  }

  function handleStart() {
    if (!selectedType) return
    let q
    if (selectedFirm) {
      q = getRandomFirmQuestion(selectedFirm) ?? getRandomQuestion(selectedType, selectedCategory ?? undefined)
    } else {
      q = getRandomQuestion(selectedType, selectedCategory ?? undefined)
    }
    if (!q) return
    router.push(
      `/interview/session?questionId=${q.id}&type=${selectedType}&category=${selectedCategory ?? 'Any'}`
    )
  }

  return (
    <AppPageShell maxWidth="2xl">
      {showOnboarding && (
        <OnboardingGuide onComplete={() => setShowOnboarding(false)} />
      )}

      {step === 2 && (
        <button
          onClick={() => { setStep(1); setSelectedType(null); setSelectedFirm(null); setSelectedCategory(null) }}
          className="mb-8 flex items-center gap-1.5 text-sm text-slate-400 transition hover:text-slate-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
      )}

      {step === 1 && (
        <div className="animate-slide-up">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Interview practice</p>
          <h1 className="mb-2 text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-slate-900">
            What are you preparing for?
          </h1>
          <p className="mb-2 text-[15px] text-slate-500">Pick a track — refine category and firm on the next step.</p>
          <button
            onClick={() => { resetOnboarding(); setShowOnboarding(true) }}
            className="mb-8 text-xs text-slate-400 underline-offset-2 hover:text-slate-600 hover:underline transition-colors"
          >
            How does this work?
          </button>
          <div className="border-b border-slate-100 pb-8 mb-8" />

          <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Select your track</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {INTERVIEW_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => handleTypeSelect(t.value)}
                className="flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 text-left transition hover:border-slate-300"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-slate-900 text-white">
                  <span className="text-sm font-bold">{t.abbr ?? t.value}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[15px] font-bold text-slate-900">{t.label}</div>
                  <div className="truncate text-[13px] text-slate-500">{t.description}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => router.push('/cv')}
              className="text-sm text-slate-400 transition hover:text-slate-600"
            >
              Or practice with your CV &rarr;
            </button>
          </div>
        </div>
      )}

      {step === 2 && selectedType && (
        <div className="animate-slide-up">
          <h1 className="mb-2 text-[28px] font-extrabold leading-tight tracking-[-0.02em] text-slate-900">
            {INTERVIEW_TYPES.find((t) => t.value === selectedType)?.label}
          </h1>
          <p className="mb-8 text-[15px] text-slate-500">Choose category and optional firm, then start.</p>

          <div className="mb-8">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">Select category</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className={clsx(
                  'rounded-md px-4 py-2 text-sm transition',
                  selectedCategory === null
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'border border-slate-200 bg-white text-slate-600 font-medium hover:border-slate-300'
                )}
              >
                Any
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={clsx(
                    'rounded-md px-4 py-2 text-sm transition',
                    selectedCategory === cat
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'border border-slate-200 bg-white text-slate-600 font-medium hover:border-slate-300'
                  )}
                >
                  {cat}
                  {cat === 'Deal' && (
                    <span className="block text-[10px] text-slate-400 font-normal">Walk through a real transaction</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {firmsForType.length > 0 && (
            <div className="mb-8">
              <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
                Target firm (optional)
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedFirm(null)}
                  className={clsx(
                    'rounded-md px-4 py-2 text-sm transition',
                    selectedFirm === null
                      ? 'bg-slate-900 text-white font-semibold'
                      : 'border border-slate-200 bg-white text-slate-600 font-medium hover:border-slate-300'
                  )}
                >
                  Any firm
                </button>
                {firmsForType.map((f) => (
                  <button
                    key={f.value}
                    type="button"
                    onClick={() => setSelectedFirm(f.value)}
                    className={clsx(
                      'rounded-md px-4 py-2 text-sm transition',
                      selectedFirm === f.value
                        ? 'bg-slate-900 text-white font-semibold'
                        : 'border border-slate-200 bg-white text-slate-600 font-medium hover:border-slate-300'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleStart}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-md bg-slate-900 px-10 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800 sm:w-auto"
          >
            Begin Interview
            <ArrowRight className="h-4 w-4" />
          </button>
          <p className="mt-2 text-xs text-slate-400">30s prep · 60-120s answer</p>
        </div>
      )}
    </AppPageShell>
  )
}

export default function InterviewPage() {
  return (
    <Suspense fallback={
      <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </div>
    }>
      <InterviewSetup />
    </Suspense>
  )
}
