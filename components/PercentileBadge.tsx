import clsx from 'clsx'
import type { PercentileResult } from '@/lib/percentile'

interface Props {
  result: PercentileResult
  size?: 'sm' | 'md'
}

const TIER_STYLES: Record<PercentileResult['tier'], string> = {
  exceptional: 'bg-tertiary text-foreground border-2 border-foreground shadow-pop-active font-bold',
  strong: 'bg-quaternary text-foreground border-2 border-foreground shadow-pop-active font-bold',
  above_average: 'bg-accent text-white border-2 border-foreground shadow-pop-active font-bold',
  average: 'bg-muted text-foreground border-2 border-border font-bold',
  below_average: 'bg-muted text-muted-fg border-2 border-border font-medium',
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
