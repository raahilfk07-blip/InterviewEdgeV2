import { scopedStorageKey } from './storage-scope'
import type { InterviewType } from './types'

const INTERVIEW_TRACKS: InterviewType[] = ['IB', 'PE', 'AM', 'HF', 'Consulting']

/** Per-bullet interviewer read — quant, vagueness, probe risk */
export interface CVBulletInsight {
  bulletIndex: number
  hasQuant: boolean
  vagueOrThin: boolean
  pressurePoint: string | null
  signal: 'high' | 'medium' | 'low'
}

export interface CVExperience {
  id: string
  company: string
  role: string
  type: string
  startDate: string
  endDate: string
  bullets: string[]
  skills: string[]
  interviewable: boolean
  /** Optional: overlap / gap flags the model noticed */
  dateOverlapNote?: string | null
  /** Optional: how interviewable this block is overall */
  experienceSignal?: 'anchor' | 'solid' | 'thin' | null
  bulletInsights?: CVBulletInsight[]
}

/** Per-project interviewer read — which builds are worth drilling */
export interface CVProjectInterviewSignal {
  /** How impressive this looks on a quick scan */
  tier: 'standout' | 'solid' | 'thin' | 'superficial'
  /** One honest line: what a screener would say */
  oneLine: string
  /** What is genuinely strong (may be null if thin) */
  impresses: string | null
  /** What looks thin, boilerplate, or needs verification */
  thinOrRisky: string | null
  /** Specific probes for this project */
  stressTests: string[]
  /** Does this show independent thinking / edge — especially for AM, HF, PE, Consulting */
  independentThinking: string | null
}

/** Dissertation, hackathon, coursework, research, builds — first-class for questions */
export interface CVProject {
  id: string
  name: string
  kind: string
  orgOrCourse: string | null
  dateRange: string | null
  context: string
  bullets: string[]
  technologies: string[]
  outcomes: string[]
  interviewable: boolean
  questionAngles: string[]
  interviewSignal?: CVProjectInterviewSignal | null
}

/** Role-specific memo: same CV, different lens (IB vs PE vs …) */
export interface CVRoleScreenMemo {
  screenLabel: string
  /** How this track reads the profile */
  narrative: string
  /** Signals this track over-weights for this candidate */
  weightedSignals: string[]
  /** Concerns a sceptical interviewer in this track would raise */
  trackConcerns: string[]
  /** What to prioritise in a first-round */
  firstRoundPriorities: string[]
}

export interface CVInterviewReadiness {
  level: string
  rationale: string
}

/** Firm-style first-pass screen + structured judgement (neutral + per-track) */
export interface CVScreening {
  oneLineSummary: string
  candidateArchetype?: string | null
  /** Sharpest positives — prefer over generic "strengths" */
  strongestSignals: string[]
  /** Legacy field: kept for backwards compatibility; may overlap strongestSignals */
  strengths: string[]
  gapsOrConcerns: string[]
  credibilityChecks: string[]
  topicsToStressTest: string[]
  likelyQuestionThemes: string[]
  /** Stated on CV — short bullets */
  explicitFacts: string[]
  /** Fair inferences a screener would draw — label as inference */
  reasonableInferences: string[]
  /** What must be validated live — gaps, metrics, timelines */
  verificationPoints: string[]
  biggestInterviewRisk: string | null
  mostDifferentiatedAsset: string | null
  strongestBullet: string | null
  weakestClaimToProbe: string | null
  interviewReadiness: CVInterviewReadiness | null
  /** 1–2 sentences on how well claims are backed */
  evidenceStrengthNote: string | null
  /** Interpretation layer: IB, PE, AM, HF, Consulting */
  roleMemos?: Partial<Record<InterviewType, CVRoleScreenMemo>>
  /** Elite memo: 2–4 sentences — overall candidate read */
  overallProfile?: string | null
  /** How this lands in a 30-second skim */
  firstImpressionHiringRead?: string | null
  /** Progression quality: internships → return offers, deepening scope */
  trajectoryStrength?: string | null
  /** Where claims may outrun evidence */
  overclaimRisk?: string | null
  /** What top-tier firms might push back on */
  selectiveFirmObjections?: string[]
  /** Where interviewers will press hardest */
  interviewPressurePoints?: string[]
  /** Narrative angles to emphasise */
  anglesToLeanInto?: string[]
  /** Weak spots to prepare defences for */
  areasToDefend?: string[]
  /** What a sceptical partner would worry about */
  scepticalInterviewerWorries?: string[]
  /** Unusually strong vs peer set */
  unusuallyStrong?: string | null
  /** Thin, inflated, or under-evidenced areas */
  inflatedThinUnderEvidenced?: string | null
  /** Premium: top 3 stories to prep as STAR */
  topInterviewStories?: string[]
  /** Bullets likely to attract follow-up */
  bulletsProbingRisk?: string[]
  /** Best-defended experience line */
  mostDefensibleExperience?: string | null
  /** Weakest single line on the page */
  leastConvincingLine?: string | null
  /** Where metrics are missing */
  whereNeedNumbers?: string[]
  /** Narrative coherence */
  narrativeStrengthNote?: string | null
  /** Differentiation vs generic candidates */
  differentiationNote?: string | null
}

export interface CVEducation {
  id: string
  institution: string
  degree: string | null
  dates: string | null
  highlights: string[]
}

export interface CVParseQuality {
  confidence: 'high' | 'medium' | 'low'
  /** Honest note when extraction was partial or document is sparse */
  note: string | null
}

export interface CVData {
  name: string
  university: string | null
  degree: string | null
  graduationYear: string | null
  screening?: CVScreening | null
  education?: CVEducation[]
  experiences: CVExperience[]
  projects: CVProject[]
  skills: string[]
  interests: string[]
  languages: string[]
  uploadedAt: string
  /** Parser honesty layer — not inventing certainty */
  parseQuality?: CVParseQuality | null
}

const CV_BASE = 'ie_cv_data_v1'

function cvKey(userId?: string | null) {
  return scopedStorageKey(CV_BASE, userId ?? null)
}

export function saveCV(data: CVData, userId?: string | null): void {
  try {
    localStorage.setItem(cvKey(userId), JSON.stringify(data))
  } catch {}
}

export function normalizeBulletInsights(raw: unknown): CVBulletInsight[] {
  if (!Array.isArray(raw)) return []
  const out: CVBulletInsight[] = []
  for (const row of raw) {
    if (!row || typeof row !== 'object') continue
    const r = row as Record<string, unknown>
    const sig = r.signal
    const signal =
      sig === 'high' || sig === 'medium' || sig === 'low' ? sig : 'medium'
    const bi = Number(r.bulletIndex ?? r.i)
    if (!Number.isFinite(bi) || bi < 0) continue
    out.push({
      bulletIndex: Math.floor(bi),
      hasQuant: r.hasQuant === true || r.quant === true,
      vagueOrThin: r.vagueOrThin === true || r.vague === true || r.thin === true,
      pressurePoint: r.pressurePoint != null ? String(r.pressurePoint) : r.pp != null ? String(r.pp) : null,
      signal,
    })
  }
  return out
}

export function normalizeProjectInterviewSignal(raw: unknown): CVProjectInterviewSignal | null {
  if (raw == null || typeof raw !== 'object') return null
  const s = raw as Record<string, unknown>
  const tier = s.tier
  if (tier !== 'standout' && tier !== 'solid' && tier !== 'thin' && tier !== 'superficial') return null
  return {
    tier,
    oneLine: String(s.oneLine ?? ''),
    impresses: s.impresses != null ? String(s.impresses) : null,
    thinOrRisky: s.thinOrRisky != null ? String(s.thinOrRisky) : null,
    stressTests: Array.isArray(s.stressTests) ? (s.stressTests as string[]) : [],
    independentThinking: s.independentThinking != null ? String(s.independentThinking) : null,
  }
}

/** Merge legacy and new screening shapes (used by localStorage + API) */
export function normalizeScreeningFromPayload(raw: unknown): CVScreening | null {
  if (raw == null || typeof raw !== 'object') return null
  const s = raw as Record<string, unknown>
  const strengths = Array.isArray(s.strengths) ? (s.strengths as string[]) : []
  let strongestSignals = Array.isArray(s.strongestSignals) ? (s.strongestSignals as string[]) : []
  if (strongestSignals.length === 0 && strengths.length > 0) {
    strongestSignals = [...strengths]
  }

  let interviewReadiness: CVInterviewReadiness | null = null
  if (s.interviewReadiness && typeof s.interviewReadiness === 'object') {
    const ir = s.interviewReadiness as Record<string, unknown>
    interviewReadiness = {
      level: String(ir.level ?? ''),
      rationale: String(ir.rationale ?? ''),
    }
  }

  let roleMemos: Partial<Record<InterviewType, CVRoleScreenMemo>> | undefined
  if (s.roleMemos && typeof s.roleMemos === 'object') {
    const rm: Partial<Record<InterviewType, CVRoleScreenMemo>> = {}
    const src = s.roleMemos as Record<string, unknown>
    for (const t of INTERVIEW_TRACKS) {
      const m = src[t]
      if (m && typeof m === 'object') {
        const mm = m as Record<string, unknown>
        rm[t] = {
          screenLabel: String(mm.screenLabel ?? ''),
          narrative: String(mm.narrative ?? ''),
          weightedSignals: Array.isArray(mm.weightedSignals) ? (mm.weightedSignals as string[]) : [],
          trackConcerns: Array.isArray(mm.trackConcerns) ? (mm.trackConcerns as string[]) : [],
          firstRoundPriorities: Array.isArray(mm.firstRoundPriorities)
            ? (mm.firstRoundPriorities as string[])
            : [],
        }
      }
    }
    if (Object.keys(rm).length > 0) roleMemos = rm
  }

  const strArr = (k: string) => (Array.isArray(s[k]) ? (s[k] as string[]).map(String) : [])
  const optStr = (k: string) => (s[k] != null ? String(s[k]) : null)

  return {
    oneLineSummary: String(s.oneLineSummary ?? ''),
    candidateArchetype: s.candidateArchetype != null ? String(s.candidateArchetype) : null,
    strongestSignals,
    strengths,
    gapsOrConcerns: Array.isArray(s.gapsOrConcerns) ? (s.gapsOrConcerns as string[]) : [],
    credibilityChecks: Array.isArray(s.credibilityChecks) ? (s.credibilityChecks as string[]) : [],
    topicsToStressTest: Array.isArray(s.topicsToStressTest) ? (s.topicsToStressTest as string[]) : [],
    likelyQuestionThemes: Array.isArray(s.likelyQuestionThemes) ? (s.likelyQuestionThemes as string[]) : [],
    explicitFacts: Array.isArray(s.explicitFacts) ? (s.explicitFacts as string[]) : [],
    reasonableInferences: Array.isArray(s.reasonableInferences) ? (s.reasonableInferences as string[]) : [],
    verificationPoints: Array.isArray(s.verificationPoints) ? (s.verificationPoints as string[]) : [],
    biggestInterviewRisk: s.biggestInterviewRisk != null ? String(s.biggestInterviewRisk) : null,
    mostDifferentiatedAsset: s.mostDifferentiatedAsset != null ? String(s.mostDifferentiatedAsset) : null,
    strongestBullet: s.strongestBullet != null ? String(s.strongestBullet) : null,
    weakestClaimToProbe: s.weakestClaimToProbe != null ? String(s.weakestClaimToProbe) : null,
    interviewReadiness,
    evidenceStrengthNote: s.evidenceStrengthNote != null ? String(s.evidenceStrengthNote) : null,
    roleMemos,
    overallProfile: optStr('overallProfile'),
    firstImpressionHiringRead: optStr('firstImpressionHiringRead'),
    trajectoryStrength: optStr('trajectoryStrength'),
    overclaimRisk: optStr('overclaimRisk'),
    selectiveFirmObjections: strArr('selectiveFirmObjections'),
    interviewPressurePoints: strArr('interviewPressurePoints'),
    anglesToLeanInto: strArr('anglesToLeanInto'),
    areasToDefend: strArr('areasToDefend'),
    scepticalInterviewerWorries: strArr('scepticalInterviewerWorries'),
    unusuallyStrong: optStr('unusuallyStrong'),
    inflatedThinUnderEvidenced: optStr('inflatedThinUnderEvidenced'),
    topInterviewStories: strArr('topInterviewStories'),
    bulletsProbingRisk: strArr('bulletsProbingRisk'),
    mostDefensibleExperience: optStr('mostDefensibleExperience'),
    leastConvincingLine: optStr('leastConvincingLine'),
    whereNeedNumbers: strArr('whereNeedNumbers'),
    narrativeStrengthNote: optStr('narrativeStrengthNote'),
    differentiationNote: optStr('differentiationNote'),
  }
}

function normalizeParseQuality(raw: unknown): CVParseQuality | null {
  if (raw == null || typeof raw !== 'object') return null
  const p = raw as Record<string, unknown>
  const c = p.confidence
  const confidence =
    c === 'high' || c === 'medium' || c === 'low' ? c : 'medium'
  return {
    confidence,
    note: p.note != null ? String(p.note) : null,
  }
}

/** Normalise legacy CV payloads missing new fields */
export function normalizeCVData(raw: unknown): CVData {
  const o = raw as Record<string, unknown>
  return {
    name: (o.name as string) ?? '',
    university: (o.university as string | null) ?? null,
    degree: (o.degree as string | null) ?? null,
    graduationYear: (o.graduationYear as string | null) ?? null,
    screening: normalizeScreeningFromPayload(o.screening),
    education: Array.isArray(o.education) ? (o.education as CVEducation[]) : [],
    experiences: Array.isArray(o.experiences)
      ? (o.experiences as CVExperience[]).map((e) => ({
          ...e,
          bullets: e.bullets ?? [],
          skills: e.skills ?? [],
          dateOverlapNote:
            e.dateOverlapNote != null ? String(e.dateOverlapNote) : null,
          experienceSignal:
            e.experienceSignal === 'anchor' ||
            e.experienceSignal === 'solid' ||
            e.experienceSignal === 'thin'
              ? e.experienceSignal
              : null,
          bulletInsights: normalizeBulletInsights(
            (e as CVExperience & { bulletInsights?: unknown }).bulletInsights
          ),
        }))
      : [],
    projects: Array.isArray(o.projects)
      ? (o.projects as CVProject[]).map((p) => ({
          ...p,
          bullets: p.bullets ?? [],
          technologies: p.technologies ?? [],
          outcomes: p.outcomes ?? [],
          questionAngles: p.questionAngles ?? [],
          interviewSignal: normalizeProjectInterviewSignal(p.interviewSignal),
        }))
      : [],
    skills: Array.isArray(o.skills) ? (o.skills as string[]) : [],
    interests: Array.isArray(o.interests) ? (o.interests as string[]) : [],
    languages: Array.isArray(o.languages) ? (o.languages as string[]) : [],
    uploadedAt: (o.uploadedAt as string) ?? new Date().toISOString(),
    parseQuality: normalizeParseQuality(o.parseQuality),
  }
}

export function getCV(userId?: string | null): CVData | null {
  try {
    const raw = localStorage.getItem(cvKey(userId))
    return raw ? normalizeCVData(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function clearCV(userId?: string | null): void {
  try {
    localStorage.removeItem(cvKey(userId))
  } catch {}
}

export function hasCV(userId?: string | null): boolean {
  try {
    return localStorage.getItem(cvKey(userId)) !== null
  } catch {
    return false
  }
}
