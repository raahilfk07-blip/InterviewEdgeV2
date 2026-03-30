import Link from 'next/link'
import { ArrowRight, BarChart3, FileUser, Mic, Sparkles } from 'lucide-react'

const TYPES: { value: string; label: string; abbr?: string }[] = [
  { value: 'IB', label: 'Investment Banking' },
  { value: 'PE', label: 'Private Equity' },
  { value: 'AM', label: 'Asset Management' },
  { value: 'HF', label: 'Hedge Funds' },
  { value: 'Consulting', label: 'Consulting', abbr: 'Cons' },
]

const NAV_TILES = [
  { href: '/interview', title: 'Practice', desc: 'Single question, full feedback', icon: Mic },
  { href: '/mock', title: 'Mock interview', desc: 'Multi-question run', icon: Sparkles },
  { href: '/cv', title: 'CV-based', desc: 'Questions from your CV', icon: FileUser },
  { href: '/dashboard', title: 'Progress', desc: 'History and streaks', icon: BarChart3 },
]

export default function Home() {
  return (
    <div className="relative flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center overflow-hidden px-4 pb-16 pt-8 text-center sm:pb-12">
      <div className="pointer-events-none absolute inset-0 dot-pattern opacity-40" />
      <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-accent/10" />
      <div className="absolute bottom-20 left-10 h-0 w-0 border-b-[52px] border-l-[30px] border-r-[30px] border-b-tertiary/20 border-l-transparent border-r-transparent" />
      <div className="absolute -left-16 top-1/2 h-32 w-32 rounded-full bg-secondary/10" />

      <h1 className="font-heading mb-4 max-w-4xl text-4xl font-extrabold leading-[1.1] tracking-tight text-foreground sm:text-6xl">
        Practice on camera.
        <br />
        Get{' '}
        <span className="relative inline-block">
          honest
          <svg className="absolute -bottom-3 left-0 h-3 w-full text-secondary" viewBox="0 0 120 14" fill="none" aria-hidden>
            <path
              d="M2 9C12 2 22 12 32 7C42 2 52 12 62 7C72 2 82 12 92 7C102 2 112 11 118 6"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
            />
          </svg>
        </span>{' '}
        feedback.
      </h1>
      <p className="mb-10 max-w-xl text-base leading-relaxed text-slate-700">
        Video interview practice for finance recruiting — IB, PE, AM, hedge funds, and consulting. Same flows as
        <span className="font-semibold text-foreground"> Practice</span>,{' '}
        <span className="font-semibold text-foreground"> Mock</span>, and{' '}
        <span className="font-semibold text-foreground"> My CV</span> in the nav.
      </p>

      <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/interview"
          className="btn-pop inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-accent px-8 py-3.5 font-heading font-bold text-white shadow-pop"
        >
          Start Practice
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/mock"
          className="btn-pop inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-card px-8 py-3.5 font-heading font-semibold text-foreground shadow-pop hover:bg-slate-100"
        >
          Mock Interview
        </Link>
      </div>

      <div className="mb-10 grid w-full max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
        {NAV_TILES.map(({ href, title, desc, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className="group rounded-2xl border-2 border-foreground bg-card p-4 text-left shadow-pop transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_0_#1E293B]"
          >
            <Icon className="mb-2 h-5 w-5 text-accent" aria-hidden />
            <p className="font-heading text-sm font-bold text-foreground">{title}</p>
            <p className="mt-0.5 text-xs leading-snug text-slate-600">{desc}</p>
          </Link>
        ))}
      </div>

      <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
        {TYPES.map((t, idx) => (
          <Link
            key={t.value}
            href={`/interview?type=${t.value}`}
            className={[
              'rounded-xl border-2 border-foreground px-4 py-2 text-sm font-semibold transition hover:animate-wiggle',
              'bg-card text-foreground',
              idx % 4 === 0
                ? 'shadow-pop-accent'
                : idx % 4 === 1
                  ? 'shadow-pop-pink'
                  : idx % 4 === 2
                    ? 'shadow-pop-yellow'
                    : 'shadow-pop-green',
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
