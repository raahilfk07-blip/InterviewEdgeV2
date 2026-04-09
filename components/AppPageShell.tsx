import clsx from 'clsx'

const maxWidths = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
} as const

type MaxW = keyof typeof maxWidths

/**
 * Wraps main app pages with consistent width and padding.
 */
export function AppPageShell({
  children,
  maxWidth = '5xl',
  className,
}: {
  children: React.ReactNode
  maxWidth?: MaxW
  className?: string
}) {
  return (
    <div
      className={clsx(
        'relative mx-auto min-h-[calc(100dvh-4rem)] px-6 py-8 sm:px-8 sm:py-10',
        maxWidths[maxWidth],
        className
      )}
    >
      {children}
    </div>
  )
}

/** Section card — white card with subtle border */
export function SectionCard({
  children,
  className,
  title,
  eyebrow,
}: {
  children: React.ReactNode
  className?: string
  title?: string
  eyebrow?: string
}) {
  return (
    <section
      className={clsx(
        'rounded-lg border border-slate-200 bg-white p-4',
        className
      )}
    >
      {eyebrow && (
        <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.08em] text-slate-400">{eyebrow}</p>
      )}
      {title && (
        <h2 className="mb-2 text-base font-bold text-slate-900">{title}</h2>
      )}
      {children}
    </section>
  )
}
