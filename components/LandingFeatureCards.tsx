import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { LineChart, ListChecks, ScanText, Video } from 'lucide-react'

type FeatureVariant = 'practice' | 'mock' | 'cv' | 'progress'

const FEATURES: {
  href: string
  title: string
  body: string
  icon: LucideIcon
  variant: FeatureVariant
}[] = [
  {
    href: '/interview',
    title: 'Practice',
    body: 'One question on camera. Structured feedback on delivery and content.',
    icon: Video,
    variant: 'practice',
  },
  {
    href: '/mock',
    title: 'Mock interview',
    body: 'Multi-question simulation. A full run-through, start to finish.',
    icon: ListChecks,
    variant: 'mock',
  },
  {
    href: '/cv',
    title: 'CV-based',
    body: 'Screening-style prompts tailored to your CV and experience.',
    icon: ScanText,
    variant: 'cv',
  },
  {
    href: '/dashboard',
    title: 'Progress',
    body: 'Session history, streaks, and trends across weak spots.',
    icon: LineChart,
    variant: 'progress',
  },
]

/** Subtle per-feature cue — same language, distinct accent (no illustration noise). */
function VariantMotif({ variant }: { variant: FeatureVariant }) {
  switch (variant) {
    case 'practice':
      return (
        <div
          className="pointer-events-none absolute -right-1 -top-1 h-8 w-8 rounded-full border border-steel/20 opacity-60"
          aria-hidden
        />
      )
    case 'mock':
      return (
        <div className="pointer-events-none absolute bottom-1 right-1 flex flex-col gap-0.5 opacity-40" aria-hidden>
          <span className="h-px w-4 rounded-full bg-foreground/50" />
          <span className="h-px w-3 rounded-full bg-foreground/35" />
          <span className="h-px w-5 rounded-full bg-foreground/45" />
        </div>
      )
    case 'cv':
      return (
        <div
          className="pointer-events-none absolute bottom-0 right-0 h-3 w-3 border-b border-r border-steel/30 opacity-70"
          aria-hidden
        />
      )
    case 'progress':
      return (
        <svg className="pointer-events-none absolute bottom-2 right-2 h-6 w-10 opacity-25" viewBox="0 0 40 24" aria-hidden>
          <path
            d="M2 18 L10 12 L16 14 L24 6 L38 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            className="text-steel"
          />
        </svg>
      )
    default:
      return null
  }
}

const variantFrame: Record<FeatureVariant, string> = {
  practice:
    'bg-gradient-to-br from-white to-slate-50/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-slate-200/80',
  mock: 'bg-gradient-to-br from-slate-50/95 to-white shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-slate-200/80',
  cv: 'bg-gradient-to-br from-white to-slate-50/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-slate-200/80',
  progress:
    'bg-gradient-to-br from-slate-50/90 to-white shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ring-1 ring-slate-200/80',
}

const variantIconTint: Record<FeatureVariant, string> = {
  practice: 'text-accent',
  mock: 'text-accent',
  cv: 'text-accent',
  progress: 'text-accent',
}

const variantCardAccent: Record<FeatureVariant, string> = {
  practice: 'border-slate-200/90 bg-gradient-to-b from-white via-white to-slate-50/40',
  mock: 'border-slate-200/90 bg-gradient-to-b from-white via-white to-slate-50/50',
  cv: 'border-slate-200/90 bg-gradient-to-b from-white via-white to-slate-50/40',
  progress: 'border-slate-200/90 bg-gradient-to-b from-white via-white to-slate-50/45',
}

export function LandingFeatureCards() {
  return (
    <div className="mb-8 grid w-full max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-3.5">
      {FEATURES.map(({ href, title, body, icon: Icon, variant }) => (
        <Link
          key={href}
          href={href}
          className={[
            'group relative flex min-h-[11.5rem] flex-col overflow-hidden rounded-2xl border p-4 text-left shadow-[0_1px_0_rgba(15,23,42,0.04)]',
            'transition-[transform,box-shadow,border-color] duration-200 ease-out',
            'hover:-translate-y-0.5 hover:border-steel/35 hover:shadow-[0_14px_44px_-12px_rgba(15,23,42,0.14),0_0_0_1px_rgba(91,122,156,0.06)]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-steel/35 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]',
            'motion-reduce:transform-none motion-reduce:transition-none',
            variantCardAccent[variant],
          ].join(' ')}
        >
          <div className="relative mb-4 shrink-0">
            <div
              className={[
                'relative flex h-[3.25rem] w-[3.25rem] items-center justify-center rounded-xl transition-[box-shadow,ring-color] duration-200',
                'group-hover:shadow-[0_8px_20px_-8px_rgba(15,23,42,0.12)] group-hover:ring-steel/30',
                variantFrame[variant],
              ].join(' ')}
            >
              <VariantMotif variant={variant} />
              <Icon className={['relative z-[1] h-7 w-7 stroke-[1.5]', variantIconTint[variant]].join(' ')} aria-hidden />
            </div>
          </div>

          <div className="mt-auto flex min-h-0 flex-1 flex-col">
            <p className="font-heading text-[0.9375rem] font-bold leading-tight tracking-tight text-foreground">{title}</p>
            <p className="mt-2 text-[11px] leading-[1.45] text-muted-fg sm:text-xs sm:leading-snug">{body}</p>
          </div>

          <span
            className="mt-3 h-px w-8 bg-gradient-to-r from-steel/45 to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-100"
            aria-hidden
          />
        </Link>
      ))}
    </div>
  )
}
