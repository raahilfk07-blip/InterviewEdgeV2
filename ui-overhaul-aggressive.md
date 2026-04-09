# Interview Standard — Aggressive UI Overhaul

The previous UI prompt barely changed anything. This time, make RADICAL visual changes. The reference is https://www.graphitecapital.com/ — a premium PE firm website. Dark navy hero sections, generous whitespace, restrained typography, zero visual clutter. The product should look like it was built by a fintech design studio, not a student.

Do NOT change any application logic, API calls, hooks, state management, or routing. ONLY change visual rendering: CSS, class names, layout, and component templates.

---

## DESIGN LANGUAGE (follow this exactly)

Background: NOT the current light grey (#F4F6F9). Change to pure white (#FFFFFF) for page backgrounds. Cards sit on white, separated by spacing and subtle borders, not shadow-on-grey.

Hero/landing: dark navy section (#0F172A) with white text, like Graphite Capital's homepage. This is the single biggest visual change.

Typography: bigger, bolder headlines. More whitespace between sections. Let content breathe.

Cards: 1px border in #E2E8F0, no shadow by default. Shadow only on hover. Border-radius: 8px (not 12px or 16px — tighter is more professional).

Buttons: 
- Primary: bg-[#0F172A] text-white rounded-md px-6 py-2.5 text-sm font-medium hover:bg-[#1E293B] transition-colors
- Secondary: border border-[#E2E8F0] bg-white text-[#0F172A] rounded-md px-6 py-2.5 text-sm font-medium hover:bg-[#F8FAFC] transition-colors
- No shadows on buttons. No transform on hover. Just colour change.

Spacing: 
- Between major sections: py-16 or py-20
- Between cards in a grid: gap-4 or gap-6
- Inside cards: p-6
- Page horizontal padding: px-6 sm:px-8

Colour usage:
- #0F172A (slate-900): headlines, primary buttons, dark sections
- #1E293B (slate-800): hover states, secondary text on dark
- #334155 (slate-700): body text on light backgrounds
- #64748B (slate-500): muted/secondary text
- #94A3B8 (slate-400): labels, captions
- #E2E8F0 (slate-200): borders
- #F1F5F9 (slate-100): subtle background accents
- #FFFFFF: page background, cards
- #5B7A9C (steel): keep for links and interactive accents only

No other colours. No gradients. No background patterns.

---

## FILE-BY-FILE CHANGES

### 1. app/globals.css

Replace the ENTIRE file with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: #ffffff;
  --foreground: #0f172a;
  --accent: #0f172a;
  --steel: #5b7a9c;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }

body {
  background: var(--background);
  color: var(--foreground);
  font-family: var(--font-body), 'Plus Jakarta Sans', system-ui, sans-serif;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4, .font-heading {
  font-family: var(--font-heading), 'Outfit', system-ui, sans-serif;
  letter-spacing: -0.02em;
}

::selection {
  background: rgba(15, 23, 42, 0.12);
  color: #0f172a;
}

video.mirrored { transform: scaleX(-1); }

.recording-ring {
  animation: recordingPulse 1.5s ease-in-out infinite;
}

@keyframes recordingPulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(168, 90, 98, 0.45); }
  50% { box-shadow: 0 0 0 12px rgba(168, 90, 98, 0); }
}

::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: #f1f5f9; }
::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

@media (prefers-reduced-motion: reduce) {
  .animate-float, .animate-bounce-in, .animate-pop-in { animation: none; }
}

.content-memo { @apply text-[15px] leading-[1.75] text-slate-700 sm:text-base; }
.content-memo-tight { @apply text-sm leading-[1.65] text-slate-500; }

.transcript-filler-mark {
  @apply rounded px-0.5 font-medium text-slate-900 not-italic;
  background: rgba(139, 115, 85, 0.12);
}

.key-point-row {
  @apply flex items-start gap-2.5 rounded border border-slate-200 bg-slate-50/50 px-3 py-2.5 text-sm leading-snug text-slate-700;
}
```

### 2. tailwind.config.ts

Replace the colors section:

```ts
colors: {
  background: '#FFFFFF',
  foreground: '#0F172A',
  muted: '#F1F5F9',
  'muted-fg': '#64748B',
  border: '#E2E8F0',
  card: '#FFFFFF',
  surface: '#F8FAFC',

  accent: '#0F172A',
  'accent-fg': '#FFFFFF',

  steel: '#5B7A9C',
  'steel-light': '#7A94AF',
  'steel-muted': '#94A3B8',

  primary: '#0F172A',
  'primary-light': '#1E293B',

  ring: '#5B7A9C',

  secondary: '#64748B',
  tertiary: '#64748B',
  quaternary: '#5B7A9C',

  success: '#4A6B6E',
  warning: '#8B7355',
  danger: '#A85A62',

  studio: '#080C14',
  'studio-elevated': '#0C121C',
},
```

Replace boxShadow:

```ts
boxShadow: {
  'card': 'none',
  'card-hover': '0 1px 3px rgba(15,23,42,0.06), 0 4px 16px rgba(15,23,42,0.04)',
  'card-lg': '0 4px 24px rgba(15,23,42,0.06)',
  'input': '0 1px 2px rgba(15,23,42,0.04)',
  'input-focus': '0 0 0 2px rgba(91,122,156,0.15)',
  'soft': 'none',
},
```

### 3. app/page.tsx (Landing Page — THE BIGGEST CHANGE)

Replace the entire file:

```tsx
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { LandingFeatureCards } from '@/components/LandingFeatureCards'
import { BRAND_NAME } from '@/lib/brand'

const TYPES: { value: string; label: string }[] = [
  { value: 'IB', label: 'Investment Banking' },
  { value: 'PE', label: 'Private Equity' },
  { value: 'AM', label: 'Asset Management' },
  { value: 'HF', label: 'Hedge Funds' },
  { value: 'Consulting', label: 'Consulting' },
]

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Hero — dark navy, full width */}
      <section className="bg-[#0F172A] px-6 pb-20 pt-16 sm:px-8 sm:pb-28 sm:pt-24">
        <div className="mx-auto max-w-4xl">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-slate-400">
            {BRAND_NAME}
          </p>
          <h1 className="font-heading mb-6 max-w-3xl text-4xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-6xl">
            Practice on camera.
            <br />
            Get honest feedback.
          </h1>
          <p className="mb-10 max-w-xl text-lg leading-relaxed text-slate-400">
            AI-powered video interview practice for candidates targeting IB, PE, AM, HF, and Consulting. Record yourself. Get scored. Improve.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/interview"
              className="inline-flex items-center gap-2 rounded-md bg-white px-8 py-3 text-sm font-semibold text-[#0F172A] transition-colors hover:bg-slate-100"
            >
              Start Practice
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/mock"
              className="inline-flex items-center gap-2 rounded-md border border-slate-600 px-8 py-3 text-sm font-semibold text-white transition-colors hover:border-slate-400 hover:bg-slate-800"
            >
              Mock Interview
            </Link>
          </div>
        </div>
      </section>

      {/* Features — white background */}
      <section className="px-6 py-20 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-slate-400">Features</p>
          <h2 className="font-heading mb-10 text-2xl font-bold text-slate-900 sm:text-3xl">
            Everything you need to prepare
          </h2>
          <LandingFeatureCards />
        </div>
      </section>

      {/* Tracks — light grey band */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] px-6 py-16 sm:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="font-heading mb-8 text-xl font-bold text-slate-900">
            Interview tracks
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {TYPES.map((t) => (
              <Link
                key={t.value}
                href={`/interview?type=${t.value}`}
                className="rounded-md border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:text-slate-900"
              >
                {t.label}
              </Link>
            ))}
          </div>
          <p className="mt-8 text-sm text-slate-400">
            Video-first · Eye tracking · AI scoring · 150+ questions
          </p>
        </div>
      </section>
    </div>
  )
}
```

### 4. components/LandingFeatureCards.tsx

Replace the entire file:

```tsx
import Link from 'next/link'
import type { LucideIcon } from 'lucide-react'
import { LineChart, ListChecks, ScanText, Video } from 'lucide-react'

const FEATURES: {
  href: string
  title: string
  body: string
  icon: LucideIcon
}[] = [
  {
    href: '/interview',
    title: 'Practice',
    body: 'One question at a time. Record on camera and receive structured feedback on content, structure, and delivery.',
    icon: Video,
  },
  {
    href: '/mock',
    title: 'Mock interview',
    body: 'Multi-question timed simulation with AI follow-up questions. The closest thing to a real interview.',
    icon: ListChecks,
  },
  {
    href: '/cv',
    title: 'CV screening',
    body: 'Upload your CV for a screening memo and tailored interview questions based on your actual experience.',
    icon: ScanText,
  },
  {
    href: '/dashboard',
    title: 'Progress',
    body: 'Track scores, streaks, and weak spots over time. Spaced repetition resurfaces questions you need to review.',
    icon: LineChart,
  },
]

export function LandingFeatureCards() {
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-slate-200 bg-slate-200 sm:grid-cols-2">
      {FEATURES.map(({ href, title, body, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="group flex flex-col bg-white p-6 transition-colors hover:bg-slate-50"
        >
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-slate-600 transition-colors group-hover:bg-[#0F172A] group-hover:text-white">
            <Icon className="h-5 w-5 stroke-[1.5]" />
          </div>
          <h3 className="mb-1.5 text-sm font-semibold text-slate-900">{title}</h3>
          <p className="text-sm leading-relaxed text-slate-500">{body}</p>
        </Link>
      ))}
    </div>
  )
}
```

### 5. components/Navbar.tsx

Find the nav element className. Replace:
```
"fixed left-0 right-0 top-0 z-50 border-b border-border bg-background/90 backdrop-blur-sm"
```
With:
```
"fixed left-0 right-0 top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md"
```

Find the NavLink component. Replace the active/inactive styles:
- Active: `'bg-slate-900 text-white rounded-md px-3.5 py-1.5 text-sm font-medium'`
- Inactive: `'text-slate-500 hover:text-slate-900 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors'`

Find the Sign In link/button. Replace its classes with:
`"ml-3 rounded-md bg-slate-900 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"`

Find the Sign Out button. Replace its classes with:
`"rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-50"`

Find the mobile hamburger button. Replace its classes with:
`"rounded-md border border-slate-200 bg-white p-2 text-slate-600"`

Find the MobileNavLink. Replace active/inactive styles:
- Active: `'bg-slate-900 text-white rounded-md px-3 py-2 text-sm font-medium'`
- Inactive: `'text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-md px-3 py-2 text-sm font-medium transition-colors'`

### 6. components/AppPageShell.tsx

Replace SectionCard classes:
```
'rounded-lg border border-slate-200 bg-white p-5 sm:p-6'
```
No shadow by default.

### 7. components/BrandLogo.tsx

The logo square: replace `border-foreground/40` with `border-slate-300`. Replace `bg-foreground` with `bg-slate-900`.

### 8. app/interview/page.tsx

Find every card/button and update:
- Type selection cards: replace current classes with `"flex items-center gap-4 rounded-lg border border-slate-200 bg-white p-5 text-left transition-colors hover:bg-slate-50 hover:border-slate-300 cursor-pointer"`
- Icon containers inside cards: `"flex h-10 w-10 items-center justify-center rounded-md bg-slate-100 text-slate-600"`
- Category/firm pills (active): `"rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white"`
- Category/firm pills (inactive): `"rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"`
- Start button: `"rounded-md bg-slate-900 px-8 py-3 text-sm font-semibold text-white transition-colors hover:bg-slate-800"`

### 9. app/feedback/page.tsx

Global search-and-replace within this file:
- `border-border/60` → `border-slate-200`
- `shadow-card` → (remove entirely, or replace with empty string)
- `rounded-2xl` → `rounded-lg` (for section cards only, not score rings)
- `bg-card` → `bg-white`
- `text-foreground` → `text-slate-900` (only in card headers/titles)
- `text-muted-fg` → `text-slate-500`

The score rings wrapper: no shadow, just border border-slate-200.

Retry/Next Question buttons: `"rounded-md bg-slate-900 px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"`

### 10. app/dashboard/page.tsx

Same treatment:
- Stat cards: `"rounded-lg border border-slate-200 bg-white p-5"`
- Chart container: same
- Session history rows: `"rounded border border-slate-100 bg-white px-4 py-3"`

### 11. app/cv/page.tsx

- Upload area: `"rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 p-8 text-center transition-colors hover:border-slate-400"`
- Screening panel: `"rounded-lg border border-slate-200 bg-white p-5 sm:p-6"`
- Role memo tabs: pill-style tab bar with active = bg-slate-900 text-white, inactive = text-slate-500

### 12. Auth pages (app/auth/login/page.tsx, app/auth/signup/page.tsx)

- Card wrapper: `"mx-auto max-w-sm rounded-lg border border-slate-200 bg-white p-8"`
- OAuth buttons: `"flex w-full items-center justify-center gap-3 rounded-md border border-slate-200 bg-white px-6 py-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"`

### 13. app/mock/page.tsx and app/mock/results/page.tsx

Same card/button treatment as interview setup and feedback pages.

### 14. app/drill/page.tsx

Same treatment.

### 15. components/ScoreRing.tsx

Keep the SVG exactly as-is. Only change: if there is any shadow-card or border-2 wrapper around it, remove those.

### 16. components/CountdownTimer.tsx

If it has any card wrapper styles, clean them to match: border border-slate-200 bg-white rounded-lg. On session pages (dark), keep the dark-theme styling.

---

## CRITICAL: DO NOT TOUCH THESE FILES

- app/interview/session/page.tsx (dark session theme, leave it)
- app/mock/session/page.tsx (dark session theme, leave it)
- components/AIInterviewer.tsx (Jarvis orb, leave it)
- Any file in lib/ or hooks/ (logic only, no visual changes there)
- Any API route in app/api/

---

## VERIFY

After all changes:
1. npm run build — zero errors
2. Landing page has a dark navy hero section with white text
3. All other pages have white backgrounds with clean borders
4. No shadows by default on cards (only on hover)
5. No rounded-full buttons (except status dots and avatars)
6. Session pages still fully dark-themed
7. Buttons are rounded-md, not rounded-lg or rounded-full
8. The overall feel is: Graphite Capital meets Bloomberg Terminal — premium, restrained, corporate
