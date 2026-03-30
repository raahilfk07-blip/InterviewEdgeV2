export interface PercentileResult {
  percentile: number
  label: string
  description: string
  tier: 'exceptional' | 'strong' | 'above_average' | 'average' | 'below_average'
}

interface Distribution {
  mean: number
  std: number
  inverted?: boolean
}

const DISTRIBUTIONS: Record<string, Distribution> = {
  overall:       { mean: 5.2, std: 1.8 },
  content:       { mean: 5.5, std: 2.0 },
  structure:     { mean: 4.8, std: 1.9 },
  communication: { mean: 5.0, std: 1.7 },
  eyeContact:    { mean: 65,  std: 18  },
  fillerCount:   { mean: 8,   std: 4,  inverted: true },
}

// Normal CDF approximation (Abramowitz and Stegun)
function normalCDF(x: number, mean: number, std: number): number {
  const z = (x - mean) / std
  const t = 1 / (1 + 0.2316419 * Math.abs(z))
  const d = 0.3989422804 * Math.exp((-z * z) / 2)
  const p =
    d *
    t *
    (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.3302744))))
  return z > 0 ? 1 - p : p
}

function toPercentile(cdf: number): number {
  return Math.round(Math.min(99, Math.max(1, cdf * 100))
  )
}

function makeTier(p: number): PercentileResult['tier'] {
  if (p >= 90) return 'exceptional'
  if (p >= 75) return 'strong'
  if (p >= 50) return 'above_average'
  if (p >= 25) return 'average'
  return 'below_average'
}

function makeLabel(p: number): string {
  const top = 100 - p
  if (top <= 5) return 'Top 5%'
  if (top <= 10) return 'Top 10%'
  if (top <= 25) return 'Top 25%'
  if (top <= 50) return 'Top 50%'
  return `Bottom ${p}%`
}

export function getPercentile(score: number, dimension: string): PercentileResult {
  const dist = DISTRIBUTIONS[dimension]
  if (!dist) {
    return {
      percentile: 50,
      label: 'Average',
      description: 'No data available for this dimension.',
      tier: 'average',
    }
  }

  let cdf = normalCDF(score, dist.mean, dist.std)
  if (dist.inverted) cdf = 1 - cdf

  const p = toPercentile(cdf)
  const tier = makeTier(p)
  const label = makeLabel(p)

  const descriptions: Record<PercentileResult['tier'], string> = {
    exceptional: `You're performing better than ${p}% of candidates.`,
    strong: `You're performing better than ${p}% of candidates.`,
    above_average: `You're performing better than ${p}% of candidates.`,
    average: `You're in the average range of candidates.`,
    below_average: `You have room to improve — you're ahead of ${p}% of candidates.`,
  }

  return { percentile: p, label, description: descriptions[tier], tier }
}

interface OverallStats {
  overall: number
  content: number
  structure: number
  communication: number
  eyeContact: number
  fillerCount?: number
}

export function getOverallPercentile(stats: OverallStats): Record<string, PercentileResult> {
  return {
    overall: getPercentile(stats.overall, 'overall'),
    content: getPercentile(stats.content, 'content'),
    structure: getPercentile(stats.structure, 'structure'),
    communication: getPercentile(stats.communication, 'communication'),
    eyeContact: getPercentile(stats.eyeContact, 'eyeContact'),
    ...(stats.fillerCount !== undefined
      ? { fillerCount: getPercentile(stats.fillerCount, 'fillerCount') }
      : {}),
  }
}
