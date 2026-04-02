import type { CVData, CVExperience, CVProject, CVEducation } from '@/lib/cv-store'
import {
  normalizeScreeningFromPayload,
  normalizeProjectInterviewSignal,
  normalizeBulletInsights,
} from '@/lib/cv-store'

/**
 * Harden server + client CV payloads so downstream code never crashes on partial LLM JSON.
 */
export function normalizeParsedCvPayload(raw: unknown): CVData {
  const o = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}

  const experiences: CVExperience[] = Array.isArray(o.experiences)
    ? (o.experiences as unknown[]).map((rawEntry, i) => {
        const raw =
          rawEntry && typeof rawEntry === 'object'
            ? (rawEntry as Record<string, unknown>)
            : {}
        const es = raw.experienceSignal
        return {
          id: typeof raw.id === 'string' ? raw.id : `exp_${i + 1}`,
          company: String(raw.company ?? ''),
          role: String(raw.role ?? ''),
          type: String(raw.type ?? 'Other'),
          startDate: String(raw.startDate ?? ''),
          endDate: String(raw.endDate ?? ''),
          bullets: Array.isArray(raw.bullets) ? (raw.bullets as string[]) : [],
          skills: Array.isArray(raw.skills) ? (raw.skills as string[]) : [],
          interviewable: raw.interviewable !== false,
          dateOverlapNote:
            raw.dateOverlapNote != null ? String(raw.dateOverlapNote) : null,
          experienceSignal:
            es === 'anchor' || es === 'solid' || es === 'thin' ? es : null,
          bulletInsights: normalizeBulletInsights(raw.bulletInsights),
        }
      })
    : []

  const projects: CVProject[] = Array.isArray(o.projects)
    ? (o.projects as unknown[]).map((raw, i) => {
        const p = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
        return {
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
          interviewSignal: normalizeProjectInterviewSignal(p.interviewSignal),
        }
      })
    : []

  const screening = normalizeScreeningFromPayload(o.screening)

  const education: CVEducation[] = Array.isArray(o.education)
    ? (o.education as CVEducation[]).map((e, i) => ({
        id: typeof e.id === 'string' ? e.id : `edu_${i + 1}`,
        institution: String(e.institution ?? ''),
        degree: e.degree != null ? String(e.degree) : null,
        dates: e.dates != null ? String(e.dates) : null,
        highlights: Array.isArray(e.highlights) ? (e.highlights as string[]) : [],
      }))
    : []

  let parseQuality: CVData['parseQuality'] = null
  if (o.parseQuality && typeof o.parseQuality === 'object') {
    const pq = o.parseQuality as Record<string, unknown>
    const c = pq.confidence
    parseQuality = {
      confidence: c === 'high' || c === 'medium' || c === 'low' ? c : 'medium',
      note: pq.note != null ? String(pq.note) : null,
    }
  }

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
    parseQuality,
  }
}
