'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import { INTERVIEW_TYPES, getCategories, getRandomQuestion, FIRMS_BY_TYPE, getRandomFirmQuestion } from '@/lib/questions'
import type { InterviewType, QuestionCategory } from '@/lib/types'
import { AppPageShell } from '@/components/AppPageShell'

function InterviewSetup() {
  const router = useRouter()
  const params = useSearchParams()
  const initialType = (params.get('type') as InterviewType) || null

  const [step, setStep] = useState<1 | 2>(initialType ? 2 : 1)
  const [selectedType, setSelectedType] = useState<InterviewType | null>(initialType)
  const [selectedFirm, setSelectedFirm] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<QuestionCategory | null>(null)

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
      {step === 2 && (
        <button
          onClick={() => { setStep(1); setSelectedType(null); setSelectedFirm(null); setSelectedCategory(null) }}
          className="mb-8 flex items-center gap-1.5 text-sm font-medium text-muted-fg transition hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back
        </button>
      )}

      {step === 1 && (
        <div className="animate-slide-up">
          <h1 className="font-heading mb-2 text-3xl font-extrabold text-foreground sm:text-4xl">
            What are you preparing for?
          </h1>
          <p className="mb-8 text-slate-700">Pick a track — you can refine category and firm on the next step.</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {INTERVIEW_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => handleTypeSelect(t.value)}
                className="btn-pop flex items-center gap-4 rounded-2xl border-2 border-foreground bg-card p-5 text-left shadow-pop transition hover:bg-muted"
              >
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <span className="text-base font-black text-accent">{t.abbr ?? t.value}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="truncate font-heading font-bold text-foreground">{t.label}</div>
                  <div className="truncate text-sm text-slate-600">{t.description}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={() => router.push('/cv')}
              className="text-sm font-semibold text-accent underline-offset-4 hover:underline"
            >
              Or practice with your CV →
            </button>
          </div>
        </div>
      )}

      {step === 2 && selectedType && (
        <div className="animate-slide-up">
          <h1 className="font-heading mb-2 text-3xl font-extrabold text-foreground">
            {INTERVIEW_TYPES.find((t) => t.value === selectedType)?.label}
          </h1>
          <p className="mb-6 text-slate-700">Choose category and optional firm, then start.</p>

          <div className="mb-6">
            <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-fg">Category</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className={clsx(
                  'rounded-xl border-2 px-4 py-2 text-sm font-semibold transition',
                  selectedCategory === null
                    ? 'border-foreground bg-accent text-white shadow-pop'
                    : 'border-foreground/20 bg-card text-slate-700 hover:border-foreground/50'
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
                    'rounded-xl border-2 px-4 py-2 text-sm font-semibold transition',
                    selectedCategory === cat
                      ? 'border-foreground bg-accent text-white shadow-pop'
                      : 'border-foreground/20 bg-card text-slate-700 hover:border-foreground/50'
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {firmsForType.length > 0 && (
            <div className="mb-8">
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-fg">
                Filter by firm (optional)
              </p>
              <select
                value={selectedFirm ?? ''}
                onChange={(e) => setSelectedFirm(e.target.value || null)}
                className="w-full max-w-md rounded-xl border-2 border-foreground bg-card px-4 py-2.5 text-sm text-foreground shadow-pop focus:outline-none focus:ring-2 focus:ring-accent/30"
              >
                <option value="">Any firm</option>
                {firmsForType.map((f) => (
                  <option key={f.value} value={f.value}>{f.label}</option>
                ))}
              </select>
            </div>
          )}

          <p className="mb-4 text-sm text-slate-700">
            <span className="font-semibold text-foreground">{selectedType}</span>
            {selectedFirm && ` · ${selectedFirm}`}
            {selectedCategory ? ` · ${selectedCategory}` : ' · Any category'}
          </p>

          <button
            type="button"
            onClick={handleStart}
            className="btn-pop flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent px-6 py-4 font-heading text-lg font-bold text-white shadow-pop"
          >
            Begin Interview
            <ArrowRight className="h-5 w-5" />
          </button>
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
