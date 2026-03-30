import type { CVData, CVExperience, CVProject, CVScreening, CVEducation } from '@/lib/cv-store'

/**
 * Harden server + client CV payloads so downstream code never crashes on partial LLM JSON.
 */
export function normalizeParsedCvPayload(raw: unknown): CVData {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}

  const experiences: CVExperience[] = Array.isArray(o.experiences)
    ? (o.experiences as CVExperience[]).map((e, i) => ({
        id: typeof e.id === 'string' ? e.id : `exp_${i + 1}`,
        company: String(e.company ?? ''),
        role: String(e.role ?? ''),
        type: String(e.type ?? 'Other'),
        startDate: String(e.startDate ?? ''),
        endDate: String(e.endDate ?? ''),
        bullets: Array.isArray(e.bullets) ? (e.bullets as string[]) : [],
        skills: Array.isArray(e.skills) ? (e.skills as string[]) : [],
        interviewable: e.interviewable !== false,
      }))
    : []

  const projects: CVProject[] = Array.isArray(o.projects)
    ? (o.projects as CVProject[]).map((p, i) => ({
        id: typeof p.id === 'string' ? p.id : `proj_${i + 1}`,
        name: String(p.name ?? 'Project'),
        kind: String(p.kind ?? 'Other'),
        orgOrCourse: p.orgOrCourse != null ? String(p.orgOrCourse) : null,
        dateRange: p.dateRange != null ? String(p.dateRange) : null,
        context: String(p.context ?? ''),
        bullets: Array.isArray(p.bullets) ? (p.bullets as string[]) : [],
        technologies: Array.isArray(p.technologies) ? (p.technologies as string[]) : [],
        outcomes: Array.isArray(p.outcomes) ? (p.outcomes as string[]) : [],
        questionAngles: Array.isArray(p.questionAngles) ? (p.questionAngles as string[]) : [],
        interviewable: p.interviewable !== false,
      }))
    : []

  let screening: CVScreening | null = null
  if (o.screening && typeof o.screening === 'object') {
    const s = o.screening as Record<string, unknown>
    screening = {
      oneLineSummary: String(s.oneLineSummary ?? ''),
      candidateArchetype: s.candidateArchetype != null ? String(s.candidateArchetype) : null,
      strengths: Array.isArray(s.strengths) ? (s.strengths as string[]) : [],
      gapsOrConcerns: Array.isArray(s.gapsOrConcerns) ? (s.gapsOrConcerns as string[]) : [],
      credibilityChecks: Array.isArray(s.credibilityChecks) ? (s.credibilityChecks as string[]) : [],
      topicsToStressTest: Array.isArray(s.topicsToStressTest) ? (s.topicsToStressTest as string[]) : [],
      likelyQuestionThemes: Array.isArray(s.likelyQuestionThemes) ? (s.likelyQuestionThemes as string[]) : [],
    }
  }

  const education: CVEducation[] = Array.isArray(o.education)
    ? (o.education as CVEducation[]).map((e, i) => ({
        id: typeof e.id === 'string' ? e.id : `edu_${i + 1}`,
        institution: String(e.institution ?? ''),
        degree: e.degree != null ? String(e.degree) : null,
        dates: e.dates != null ? String(e.dates) : null,
        highlights: Array.isArray(e.highlights) ? (e.highlights as string[]) : [],
      }))
    : []

  return {
    name: String(o.name ?? ''),
    university: o.university != null ? String(o.university) : null,
    degree: o.degree != null ? String(o.degree) : null,
    graduationYear: o.graduationYear != null ? String(o.graduationYear) : null,
    screening,
    education,
    experiences,
    projects,
    skills: Array.isArray(o.skills) ? (o.skills as string[]) : [],
    interests: Array.isArray(o.interests) ? (o.interests as string[]) : [],
    languages: Array.isArray(o.languages) ? (o.languages as string[]) : [],
    uploadedAt: new Date().toISOString(),
  }
}
