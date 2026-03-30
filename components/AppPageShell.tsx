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
 * Wraps main app pages so they match the landing: cream background, subtle dot grid, consistent width.
 */
export function AppPageShell({
  children,
  maxWidth = '5xl',
  className,
  withPattern = true,
}: {
  children: React.ReactNode
  maxWidth?: MaxW
  className?: string
  withPattern?: boolean
}) {
  return (
    <div
      className={clsx(
        'relative mx-auto min-h-[calc(100dvh-4rem)] px-4 py-10 sm:py-12',
        maxWidths[maxWidth],
        className
      )}
    >
      {withPattern && (
        <div className="pointer-events-none absolute inset-0 -z-10 dot-pattern opacity-[0.35]" aria-hidden />
      )}
      {children}
    </div>
  )
}

/** Section card — same language as home tiles: hard shadow + border */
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
        'rounded-2xl border-2 border-foreground bg-card p-5 shadow-pop sm:p-6',
        className
      )}
    >
      {eyebrow && (
        <p className="mb-1 text-xs font-bold uppercase tracking-widest text-muted-fg">{eyebrow}</p>
      )}
      {title && (
        <h2 className="font-heading mb-4 text-lg font-bold text-foreground">{title}</h2>
      )}
      {children}
    </section>
  )
}
