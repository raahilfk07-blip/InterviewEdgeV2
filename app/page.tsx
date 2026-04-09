import Link from 'next/link'

const TYPES: { value: string; label: string }[] = [
  { value: 'IB', label: 'Investment Banking' },
  { value: 'PE', label: 'Private Equity' },
  { value: 'AM', label: 'Asset Management' },
  { value: 'HF', label: 'Hedge Funds' },
  { value: 'Consulting', label: 'Consulting' },
]

const STEPS: { num: string; title: string; body: string }[] = [
  { num: '01', title: 'Record your answer', body: 'Pick a track and question. Record yourself on camera with real-time eye tracking.' },
  { num: '02', title: 'AI scores you', body: 'Get structured feedback on content, delivery, and structure — scored out of 10.' },
  { num: '03', title: 'Improve and repeat', body: 'Track progress over time. Spaced repetition targets your weak spots.' },
]

export default function Home() {
  return (
    <div className="flex flex-col">
      {/* Dark Navy Hero */}
      <section className="flex min-h-[70vh] flex-col items-center justify-center bg-[#0F172A] px-6 py-20 text-center">
        <h1 className="mb-6 max-w-3xl text-5xl font-extrabold leading-[1.05] text-white sm:text-[64px]">
          Practice on camera.
          <br />
          Get honest feedback.
        </h1>
        <p className="mb-10 max-w-xl text-lg text-slate-400">
          AI-powered video interview practice for IB, PE, AM, HF, and Consulting candidates.
        </p>
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/interview"
            className="rounded-md bg-white px-8 py-3.5 text-base font-semibold text-[#0F172A] transition hover:bg-slate-100"
          >
            Start Practice &rarr;
          </Link>
          <Link
            href="/mock"
            className="rounded-md border border-slate-600 px-8 py-3.5 text-base font-semibold text-white transition hover:border-slate-400"
          >
            Mock Interview
          </Link>
        </div>
        <p className="text-xs text-slate-500">
          Video-first · Eye tracking · AI scoring · 150+ questions
        </p>
      </section>

      {/* How it works */}
      <section className="mx-auto w-full max-w-5xl px-6 py-20 sm:px-8">
        <p className="mb-10 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">
          How it works
        </p>
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-3 sm:gap-8">
          {STEPS.map((s) => (
            <div key={s.num}>
              <p className="mb-3 text-5xl font-extrabold text-slate-200">{s.num}</p>
              <h2 className="mb-2 text-lg font-bold text-slate-900">{s.title}</h2>
              <p className="text-sm leading-relaxed text-slate-500">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interview tracks band */}
      <section className="border-y border-slate-200 bg-[#F8FAFC] px-6 py-12 text-center">
        <h2 className="mb-6 text-lg font-bold text-slate-900">Interview tracks</h2>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {TYPES.map((t) => (
            <Link
              key={t.value}
              href={`/interview?type=${t.value}`}
              className="rounded-md border border-slate-200 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-300"
            >
              {t.label}
            </Link>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 px-6 py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-xs text-slate-400">&copy; 2026 Interview Standard</p>
          <div className="flex items-center gap-6">
            <Link href="/interview" className="text-xs text-slate-400 transition hover:text-slate-600">Practice</Link>
            <Link href="/mock" className="text-xs text-slate-400 transition hover:text-slate-600">Mock Interview</Link>
            <Link href="/cv" className="text-xs text-slate-400 transition hover:text-slate-600">CV Screening</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
