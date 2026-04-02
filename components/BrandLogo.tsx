import clsx from 'clsx'
import { BRAND_NAME } from '@/lib/brand'

type BrandLogoProps = {
  compact?: boolean
  className?: string
}

export function BrandLogo({ compact = false, className }: BrandLogoProps) {
  return (
    <span className={clsx('inline-flex items-center gap-2.5', className)}>
      <span className="relative inline-flex h-8 w-8 flex-shrink-0 overflow-hidden rounded-sm border border-foreground/40 bg-foreground">
        <span className="absolute -left-1 top-3 block h-[3px] w-11 rotate-[-45deg] bg-background/95" />
      </span>
      {!compact && (
        <span className="font-heading text-base tracking-tight text-foreground sm:text-lg">
          <span className="font-extrabold">{BRAND_NAME.split(' ')[0]}</span>{' '}
          <span className="font-medium text-foreground/90">{BRAND_NAME.split(' ').slice(1).join(' ')}</span>
        </span>
      )}
    </span>
  )
}
