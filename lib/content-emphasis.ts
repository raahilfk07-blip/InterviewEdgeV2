/**
 * Shared class names for long-form / analyst-memo style content.
 * Keep emphasis sparse — use in globals.css via @apply where needed.
 */
export const memo = {
  /** Body copy: comfortable line height, readable paragraph rhythm */
  body: 'text-[15px] leading-[1.7] text-foreground sm:text-base',
  /** Slightly tighter for secondary analytical notes */
  bodySecondary: 'text-sm leading-[1.65] text-muted-fg',
  /** Section label (uppercase kicker) */
  kicker: 'font-heading text-[11px] font-bold uppercase tracking-[0.12em] text-muted-fg',
  /** Transcript: scan-friendly, not monospace */
  transcript: 'text-[15px] leading-[1.75] text-foreground sm:text-base text-pretty',
} as const

export const callout = {
  positive: 'rounded-xl border border-steel/25 border-l-[3px] border-l-steel bg-steel/[0.06] p-4',
  caution: 'rounded-xl border border-warning/25 border-l-[3px] border-l-warning bg-warning/[0.06] p-4',
  neutral: 'rounded-xl border border-border bg-muted/50 p-4',
} as const
