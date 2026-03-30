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
}

/** Firm-style first-pass screen — from Opus parse */
export interface CVScreening {
  oneLineSummary: string
  candidateArchetype?: string | null
  strengths: string[]
  gapsOrConcerns: string[]
  credibilityChecks: string[]
  topicsToStressTest: string[]
  likelyQuestionThemes: string[]
}

export interface CVEducation {
  id: string
  institution: string
  degree: string | null
  dates: string | null
  highlights: string[]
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
}

const CV_KEY = 'ie_cv_data_v1'

export function saveCV(data: CVData): void {
  try {
    localStorage.setItem(CV_KEY, JSON.stringify(data))
  } catch {}
}

/** Normalise legacy CV payloads missing new fields */
export function normalizeCVData(raw: unknown): CVData {
  const o = raw as Record<string, unknown>
  return {
    name: (o.name as string) ?? '',
    university: (o.university as string | null) ?? null,
    degree: (o.degree as string | null) ?? null,
    graduationYear: (o.graduationYear as string | null) ?? null,
    screening: (o.screening as CVScreening | null) ?? null,
    education: Array.isArray(o.education) ? (o.education as CVEducation[]) : [],
    experiences: Array.isArray(o.experiences) ? (o.experiences as CVExperience[]) : [],
    projects: Array.isArray(o.projects)
      ? (o.projects as CVProject[]).map((p) => ({
          ...p,
          bullets: p.bullets ?? [],
          technologies: p.technologies ?? [],
          outcomes: p.outcomes ?? [],
          questionAngles: p.questionAngles ?? [],
        }))
      : [],
    skills: Array.isArray(o.skills) ? (o.skills as string[]) : [],
    interests: Array.isArray(o.interests) ? (o.interests as string[]) : [],
    languages: Array.isArray(o.languages) ? (o.languages as string[]) : [],
    uploadedAt: (o.uploadedAt as string) ?? new Date().toISOString(),
  }
}

export function getCV(): CVData | null {
  try {
    const raw = localStorage.getItem(CV_KEY)
    return raw ? normalizeCVData(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function clearCV(): void {
  try {
    localStorage.removeItem(CV_KEY)
  } catch {}
}

export function hasCV(): boolean {
  try {
    return localStorage.getItem(CV_KEY) !== null
  } catch {
    return false
  }
}
