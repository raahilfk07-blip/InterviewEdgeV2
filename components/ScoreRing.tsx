'use client'

interface Props {
  score: number   // 0–10
  label: string
  subLabel?: string
  size?: number
  animated?: boolean
}

/** Navy / steel / warm warning / muted danger — restrained, not neon */
function getColor(score: number): string {
  if (score >= 7) return '#1A2F45'
  if (score >= 4) return '#8B7355'
  return '#A85A62'
}

function getGrade(score: number): string {
  if (score >= 9) return 'Excellent'
  if (score >= 7) return 'Good'
  if (score >= 5) return 'Adequate'
  if (score >= 3) return 'Weak'
  return 'Poor'
}

function clampScore(score: number): number {
  const n = Number(score)
  if (!Number.isFinite(n)) return 0
  return Math.min(Math.max(n, 0), 10)
}

export function ScoreRing({ score, label, subLabel, size = 120, animated = true }: Props) {
  const s = clampScore(score)
  const radius = (size - 14) / 2
  const circumference = 2 * Math.PI * radius
  const progress = Math.min(Math.max(s / 10, 0), 1)
  const strokeDashoffset = circumference - progress * circumference
  const color = getColor(s)
  const grade = getGrade(s)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative inline-flex items-center justify-center">
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#E8EDF2"
            strokeWidth="7"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="7"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className={animated ? 'transition-all duration-1000 ease-out' : ''}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-heading text-2xl font-extrabold leading-none text-foreground">
            {Number.isInteger(s) ? s : s.toFixed(1)}
          </span>
          <span className="text-[10px] font-medium" style={{ color }}>
            {grade}
          </span>
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm font-semibold text-foreground">{label}</p>
        {subLabel && <p className="text-xs font-medium text-muted-fg">{subLabel}</p>}
      </div>
    </div>
  )
}
