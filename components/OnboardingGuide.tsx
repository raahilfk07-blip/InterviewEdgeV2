'use client'

import { useState, useEffect } from 'react'
import { ArrowRight, Video, BarChart3, Mic } from 'lucide-react'
import clsx from 'clsx'

const ONBOARDING_KEY = 'ie_onboarding_complete_v1'

function isOnboardingComplete(): boolean {
  if (typeof window === 'undefined') return true
  return localStorage.getItem(ONBOARDING_KEY) === '1'
}

function markOnboardingComplete(): void {
  try {
    localStorage.setItem(ONBOARDING_KEY, '1')
  } catch {}
}

interface Props {
  onComplete: () => void
}

const STEPS = [
  {
    title: 'Pick your track',
    body: 'Choose the interview type you are preparing for. Each track has its own specialised AI interviewer with different expectations, scoring rubrics, and follow-up questions.',
    details: [
      'IB — M&A, DCF, LBO, financial statements',
      'PE — LBO mechanics, value creation, due diligence',
      'AM — Stock pitches, portfolio construction, macro',
      'HF — Variant perception, risk/reward, conviction',
      'Consulting — Case frameworks, MECE, market sizing',
    ],
    icon: BarChart3,
  },
  {
    title: 'Allow camera and microphone',
    body: 'You will be asked for camera and microphone access. This is how we record your answer. Your recording stays in your browser unless you sign in for cloud backup.',
    details: [
      'Look at the camera LENS, not the screen',
      'Eye tracking monitors your gaze during the answer',
      'Find a quiet, well-lit spot for the best experience',
      'Your mic picks up your voice for AI transcription',
    ],
    icon: Video,
  },
  {
    title: 'How a session works',
    body: 'The AI interviewer reads the question aloud, then you get prep time to think. When the timer starts, speak your answer on camera. After you finish, the AI scores content, structure, and communication.',
    details: [
      '30 seconds prep time to structure your thoughts',
      '60-120 seconds to deliver your answer',
      'AI scores you 0-10 on content, structure, and communication',
      'Detailed feedback with strengths, improvements, and a benchmark answer',
      'Spaced repetition brings back questions you need to review',
    ],
    icon: Mic,
  },
]

export function OnboardingGuide({ onComplete }: Props) {
  const [step, setStep] = useState(0)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!isOnboardingComplete()) {
      setVisible(true)
    }
  }, [])

  if (!visible) return null

  function handleNext() {
    if (step < STEPS.length - 1) {
      setStep(step + 1)
    } else {
      markOnboardingComplete()
      setVisible(false)
      onComplete()
    }
  }

  function handleSkip() {
    markOnboardingComplete()
    setVisible(false)
    onComplete()
  }

  const current = STEPS[step]
  const Icon = current.icon
  const isLast = step === STEPS.length - 1

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg animate-fade-in rounded-xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card-lg">
        {/* Progress dots */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex gap-1.5">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={clsx(
                  'h-1.5 rounded-full transition-all duration-300',
                  i === step ? 'w-6 bg-slate-900' : i < step ? 'w-1.5 bg-slate-400' : 'w-1.5 bg-slate-200'
                )}
              />
            ))}
          </div>
          <button
            onClick={handleSkip}
            className="text-xs text-slate-400 transition-colors hover:text-slate-600"
          >
            Skip
          </button>
        </div>

        {/* Step content */}
        <div className="mb-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-slate-900 text-white">
            <Icon className="h-6 w-6" />
          </div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.1em] text-slate-400">
            Step {step + 1} of {STEPS.length}
          </p>
          <h2 className="mb-3 font-heading text-xl font-bold text-slate-900 sm:text-2xl">
            {current.title}
          </h2>
          <p className="mb-4 text-sm leading-relaxed text-slate-500">
            {current.body}
          </p>
          <ul className="space-y-2">
            {current.details.map((d, i) => (
              <li key={i} className="flex gap-2.5 text-sm text-slate-600">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                {d}
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between">
          {step > 0 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="text-sm font-medium text-slate-400 transition-colors hover:text-slate-600"
            >
              Back
            </button>
          ) : (
            <div />
          )}
          <button
            onClick={handleNext}
            className="flex items-center gap-2 rounded-md bg-slate-900 px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
          >
            {isLast ? 'Start practising' : 'Next'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )
}

/** Hook to check if onboarding is needed */
export function useNeedsOnboarding(): boolean {
  const [needs, setNeeds] = useState(false)
  useEffect(() => {
    setNeeds(!isOnboardingComplete())
  }, [])
  return needs
}

/** Programmatically reset onboarding (for testing) */
export function resetOnboarding(): void {
  try {
    localStorage.removeItem(ONBOARDING_KEY)
  } catch {}
}
