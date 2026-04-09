'use client'

import { useMemo } from 'react'
import clsx from 'clsx'

interface Props {
  answer: string
  className?: string
}

/**
 * Add subtle emphasis to numbers, percentages, and currency amounts.
 * Also handles **bold** markers if present in the answer text.
 */
function highlightNumbers(text: string): string {
  // Handle **bold** markers
  let result = text.replace(
    /\*\*(.+?)\*\*/g,
    '<strong class="font-semibold text-foreground">$1</strong>'
  )

  // Highlight currency amounts (£100m, $2.5bn, €500k)
  result = result.replace(
    /([£$€][\d,.]+[bmk]?(?:\s*(?:million|billion|thousand))?)/gi,
    '<span class="font-semibold tabular-nums text-foreground">$1</span>'
  )

  // Highlight standalone percentages (30%, 5-6%, 8–12%)
  result = result.replace(
    /(\d+(?:[–-]\d+)?%)/g,
    '<span class="font-semibold tabular-nums text-foreground">$1</span>'
  )

  // Highlight multipliers (20x, 8x, 3.5x)
  result = result.replace(
    /(\d+(?:\.\d+)?x)\b/g,
    '<span class="font-semibold tabular-nums text-foreground">$1</span>'
  )

  // Preserve single newlines as line breaks
  result = result.replace(/\n/g, '<br />')

  return result
}

const WALKTHROUGH_RE = /^(start|first|then|next|finally|after|now|lastly|the key|from there)/i
const KEY_TAKEAWAY_RE = /^(the key|a good|the important|crucially|remember|the crucial)/i

/**
 * Renders a model answer with visual structure:
 * - Splits into paragraphs on double newlines
 * - First paragraph gets a "lead" style (slightly larger, bolder)
 * - Detects and highlights key terms in bold (** markers)
 * - Numbers and percentages get subtle emphasis
 * - Step indicators for technical walkthroughs
 * - Key takeaway callout for concluding paragraphs
 */
export function ModelAnswerDisplay({ answer, className }: Props) {
  const paragraphs = useMemo(() => {
    if (!answer) return []
    return answer
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(p => p.length > 0)
  }, [answer])

  if (paragraphs.length === 0) {
    return <p className="text-sm text-muted-fg italic">No model answer available.</p>
  }

  // Detect if this is a step-by-step walkthrough
  const isWalkthrough = paragraphs.length >= 3 && paragraphs.some(p =>
    WALKTHROUGH_RE.test(p.trim())
  )

  return (
    <div className={clsx('space-y-0', className)}>
      {paragraphs.map((para, i) => {
        const isFirst = i === 0
        const isLast = i === paragraphs.length - 1
        const highlighted = highlightNumbers(para)
        const isKeyTakeaway = isLast && KEY_TAKEAWAY_RE.test(para.trim())

        return (
          <div key={i} className="flex gap-3">
            {/* Step indicator for walkthroughs */}
            {isWalkthrough && (
              <div className="flex flex-col items-center pt-1.5 shrink-0">
                <div className={clsx(
                  'flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-bold',
                  isFirst ? 'bg-accent text-white' :
                  isLast ? 'bg-steel/15 text-steel border border-steel/30' :
                  'bg-muted text-muted-fg border border-border'
                )}>
                  {i + 1}
                </div>
                {!isLast && (
                  <div className="w-px flex-1 bg-border mt-1" />
                )}
              </div>
            )}

            {/* Paragraph content */}
            <div className={clsx(
              'pb-4',
              isWalkthrough ? 'flex-1' : 'w-full'
            )}>
              {isKeyTakeaway ? (
                <div className="rounded-lg border-l-[3px] border-l-steel bg-steel/5 px-3 py-2">
                  <p
                    className="text-sm leading-[1.7] text-foreground/90"
                    dangerouslySetInnerHTML={{ __html: highlighted }}
                  />
                </div>
              ) : (
                <p
                  className={clsx(
                    'leading-[1.7]',
                    isFirst && !isWalkthrough
                      ? 'text-[15px] font-medium text-foreground'
                      : 'text-sm text-foreground/90'
                  )}
                  dangerouslySetInnerHTML={{ __html: highlighted }}
                />
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

/**
 * Simpler inline version for tight spaces (mock results accordion).
 * Just paragraphs with number highlighting, no step indicators.
 */
export function ModelAnswerInline({ answer, className }: Props) {
  const paragraphs = useMemo(() => {
    if (!answer) return []
    return answer
      .split(/\n\s*\n/)
      .map(p => p.trim())
      .filter(p => p.length > 0)
  }, [answer])

  if (paragraphs.length === 0) {
    return <p className="text-sm text-muted-fg italic">No model answer available.</p>
  }

  return (
    <div className={clsx('space-y-3', className)}>
      {paragraphs.map((para, i) => (
        <p
          key={i}
          className="text-sm leading-[1.7] text-foreground/90"
          dangerouslySetInnerHTML={{ __html: highlightNumbers(para) }}
        />
      ))}
    </div>
  )
}
