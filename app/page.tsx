import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { LandingFeatureCards } from '@/components/LandingFeatureCards'

const TYPES: { value: string; label: string; abbr?: string }[] = [
  { value: 'IB', label: 'Investment Banking' },
  { value: 'PE', label: 'Private Equity' },
  { value: 'AM', label: 'Asset Management' },
  { value: 'HF', label: 'Hedge Funds' },
  { value: 'Consulting', label: 'Consulting', abbr: 'Cons' },
]

export default function Home() {
  return (
    <div className="relative flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center overflow-hidden px-4 pb-16 pt-10 text-center sm:pb-14">
      <div className="pointer-events-none absolute inset-0 dot-pattern opacity-10" />

      <h1 className="font-heading mb-5 max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-5xl">
        Practice on camera.
        <br />
        Get honest feedback.
      </h1>
      <p className="mb-8 max-w-xl text-sm leading-relaxed text-slate-700 sm:text-base">
        Video interview practice for finance recruiting with industry-standard interview prep across IB, PE, AM, HF, and Consulting.
      </p>

      <div className="mb-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/interview"
          className="inline-flex items-center gap-2 rounded-full bg-foreground px-7 py-3 font-heading text-sm font-bold text-background shadow-sm transition hover:bg-slate-900"
        >
          Start Practice
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/mock"
          className="inline-flex items-center gap-2 rounded-full border border-slate-300 bg-card px-7 py-3 font-heading text-sm font-semibold text-foreground shadow-sm transition hover:bg-slate-50"
        >
          Mock Interview
        </Link>
      </div>

      <LandingFeatureCards />

      <div className="mb-5 flex flex-wrap items-center justify-center gap-2">
        {TYPES.map((t, idx) => (
          <Link
            key={t.value}
            href={`/interview?type=${t.value}`}
            className={[
              'rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-50',
            ].join(' ')}
          >
            <span className="font-bold">{t.abbr ?? t.value}</span>
            <span className="ml-1.5 text-slate-700">{t.label}</span>
          </Link>
        ))}
      </div>
      <p className="text-xs text-slate-600">Video-first · Eye tracking · AI scoring · 150+ questions</p>
    </div>
  )
}
