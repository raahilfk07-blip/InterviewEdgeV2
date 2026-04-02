import clsx from 'clsx'
import type { PercentileResult } from '@/lib/percentile'

interface Props {
  result: PercentileResult
  size?: 'sm' | 'md'
}

const TIER_STYLES: Record<PercentileResult['tier'], string> = {
  exceptional: 'bg-foreground text-accent-fg border border-foreground/30 shadow-sm font-semibold',
  strong: 'bg-steel text-accent-fg border border-foreground/25 shadow-sm font-semibold',
  above_average: 'bg-steel-light/90 text-foreground border border-border font-semibold',
  average: 'bg-muted text-foreground border border-border font-medium',
  below_average: 'bg-muted text-muted-fg border border-border font-medium',
}

export function PercentileBadge({ result, size = 'md' }: Props) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 rounded-full font-bold',
        TIER_STYLES[result.tier],
        size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'
      )}
    >
      {result.tier === 'exceptional' && <span className="text-[10px]">★</span>}
      {result.label}
    </span>
  )
}
