/**
 * Screening-only prompt — takes already-extracted CV data, returns screening memo.
 * Used by /api/screen-cv (Phase 2, background call).
 * Incorporates per-bullet insights (Upgrade 3) and sparse-CV token savings (Upgrade 5).
 */

import type { CVData } from '@/lib/cv-store'

function formatExperiences(cvData: CVData): string {
  if (!cvData.experiences?.length) return 'No experiences extracted.'
  return cvData.experiences
    .map((e, i) => {
      const bullets = e.bullets?.length
        ? e.bullets.map((b, j) => `    [${j}] ${b}`).join('\n')
        : '    (no bullets)'
      return `  Experience ${i + 1}: ${e.role} @ ${e.company} (${e.startDate}–${e.endDate}) [type: ${e.type}, interviewable: ${e.interviewable}]\n${bullets}`
    })
    .join('\n')
}

function formatProjects(cvData: CVData): string {
  if (!cvData.projects?.length) return 'No projects extracted.'
  return cvData.projects
    .map((p, i) => {
      const bullets = p.bullets?.length
        ? p.bullets.map((b, j) => `    [${j}] ${b}`).join('\n')
        : '    (no bullets)'
      return `  Project ${i + 1}: ${p.name} [${p.kind}] — ${p.context}\n${bullets}`
    })
    .join('\n')
}

function formatEducation(cvData: CVData): string {
  if (!cvData.education?.length) {
    const parts = [cvData.degree, cvData.university, cvData.graduationYear].filter(Boolean)
    return parts.length ? `  ${parts.join(' · ')}` : 'No education extracted.'
  }
  return cvData.education
    .map((e) => `  ${e.degree ?? ''} — ${e.institution} (${e.dates ?? ''})`)
    .join('\n')
}

/** True when the CV is too sparse for a full screening. */
function isSparseCV(cvData: CVData): boolean {
  const interviewable = cvData.experiences?.filter((e) => e.interviewable) ?? []
  const totalBullets = cvData.experiences?.reduce((sum, e) => sum + (e.bullets?.length ?? 0), 0) ?? 0
  return interviewable.length <= 1 && (cvData.projects?.length ?? 0) === 0 && totalBullets < 4
}

/**
 * Build the screening-only prompt from already-extracted structured CV data.
 */
export function buildScreeningPrompt(cvData: CVData): string {
  const sparse = isSparseCV(cvData)
  const expCount = cvData.experiences?.filter((e) => e.interviewable)?.length ?? 0
  const hasProjects = (cvData.projects?.length ?? 0) > 0

  const cvBlock = `CANDIDATE: ${cvData.name ?? '(unknown)'}
EDUCATION:
${formatEducation(cvData)}

EXPERIENCES:
${formatExperiences(cvData)}

PROJECTS:
${formatProjects(cvData)}

SKILLS: ${cvData.skills?.join(', ') || '(none)'}
INTERESTS: ${cvData.interests?.join(', ') || '(none)'}
LANGUAGES: ${cvData.languages?.join(', ') || '(none)'}`

  if (sparse) {
    return `${cvBlock}

---

This CV has very little content. Produce a MINIMAL screening — do not invent analysis from thin material.

Return a JSON object with ONLY these fields:
{
  "oneLineSummary": "<one sentence>",
  "gapsOrConcerns": ["note the sparsity and specific gaps"],
  "interviewReadiness": { "level": "Needs work", "rationale": "<why>" },
  "strongestSignals": [],
  "strengths": [],
  "credibilityChecks": [],
  "topicsToStressTest": [],
  "likelyQuestionThemes": [],
  "explicitFacts": [],
  "reasonableInferences": [],
  "verificationPoints": [],
  "biggestInterviewRisk": null,
  "mostDifferentiatedAsset": null,
  "strongestBullet": null,
  "weakestClaimToProbe": null,
  "evidenceStrengthNote": null
}

Return ONLY the JSON object. No markdown fences.`
  }

  // Conditional sections based on CV richness
  const roleMemoInstruction = expCount < 2
    ? `"roleMemos": produce memos for IB, AM, and Consulting only (skip PE and HF — those tracks need deal/investing experience that is not present).`
    : `"roleMemos": produce memos for ALL five tracks: IB, PE, AM, HF, Consulting.`

  const projectScreeningInstruction = hasProjects
    ? `For each interviewable project, produce "interviewSignal":
{
  "tier": "<standout|solid|thin|superficial>",
  "oneLine": "<what a screener would say>",
  "impresses": "<what is genuinely strong, or null>",
  "thinOrRisky": "<what looks thin/boilerplate, or null>",
  "stressTests": ["specific probes"],
  "independentThinking": "<evidence of edge / independent thought, or null>"
}`
    : 'No projects present — skip all project-related interviewSignal fields.'

  return `${cvBlock}

---

You are a senior finance recruiter producing a screening memo from the structured CV data above.

BULLET INSIGHTS — REQUIRED for every interviewable experience:
For each interviewable experience above, produce "bulletInsights" — an array with one entry per bullet (up to 8 per role). Each entry:
{
  "bulletIndex": <0-based index matching the [n] above>,
  "hasQuant": <does this bullet contain a specific number, percentage, or currency amount?>,
  "vagueOrThin": <is this bullet vague, generic, or unsupported? "Assisted with various projects" = vague; "Built 3-statement model for £2bn acquisition" = not vague>,
  "pressurePoint": "<what would a sceptical interviewer ask about this bullet? null only if unambiguous and well-evidenced>",
  "signal": "<high|medium|low> — high = strong evidence of skill/impact, medium = decent but could be probed, low = filler/generic"
}

EXPERIENCE SIGNAL — for each interviewable experience:
"experienceSignal": "<anchor|solid|thin>" — anchor = standout role, solid = decent, thin = minimal signal.
"dateOverlapNote": "<note any date overlaps or unusual timing, or null>"

${projectScreeningInstruction}

SCREENING MEMO — return as a single JSON object with these fields:
{
  "oneLineSummary": "<one sentence — how this CV reads on a 10-second skim>",
  "candidateArchetype": "<2-3 word label, e.g. 'finance-heavy generalist', 'quant-leaning engineer'>",
  "strongestSignals": ["top 3-5 genuinely impressive things — not generic"],
  "strengths": ["3-5 strengths"],
  "gapsOrConcerns": ["specific gaps, missing experience, date issues, red flags"],
  "credibilityChecks": ["claims that need live verification"],
  "topicsToStressTest": ["where interviewers will press hardest"],
  "likelyQuestionThemes": ["themes that will come up in interviews"],
  "explicitFacts": ["stated clearly on CV"],
  "reasonableInferences": ["fair inferences a screener would draw — label as inference"],
  "verificationPoints": ["what must be validated live — gaps, metrics, timelines"],
  "biggestInterviewRisk": "<one sentence or null>",
  "mostDifferentiatedAsset": "<one sentence or null>",
  "strongestBullet": "<the single strongest line on the CV or null>",
  "weakestClaimToProbe": "<the weakest claim or null>",
  "interviewReadiness": { "level": "<Strong|Solid|Needs work>", "rationale": "<why>" },
  "evidenceStrengthNote": "<1-2 sentences on how well claims are backed>",
  ${roleMemoInstruction}
  Each roleMemo: { "screenLabel": "<track>", "narrative": "<how this track reads the profile>", "weightedSignals": [], "trackConcerns": [], "firstRoundPriorities": [] }
  "overallProfile": "<2-4 sentence elite memo>",
  "firstImpressionHiringRead": "<how this lands in a 30-second skim>",
  "trajectoryStrength": "<progression quality: internships → return offers, deepening scope>",
  "overclaimRisk": "<where claims may outrun evidence, or null>",
  "selectiveFirmObjections": ["what top-tier firms might push back on"],
  "interviewPressurePoints": ["where interviewers will press hardest"],
  "anglesToLeanInto": ["narrative angles to emphasise"],
  "areasToDefend": ["weak spots to prepare defences for"],
  "scepticalInterviewerWorries": ["what a sceptical partner would worry about"],
  "unusuallyStrong": "<vs peer set, or null>",
  "inflatedThinUnderEvidenced": "<thin/inflated areas, or null>",
  "topInterviewStories": ["top 3 stories to prep as STAR"],
  "bulletsProbingRisk": ["bullets likely to attract follow-up"],
  "mostDefensibleExperience": "<best-defended experience line, or null>",
  "leastConvincingLine": "<weakest single line on the page, or null>",
  "whereNeedNumbers": ["where metrics are missing"],
  "narrativeStrengthNote": "<narrative coherence, or null>",
  "differentiationNote": "<differentiation vs generic candidates, or null>",

  "experiences": [for each experience, include its id, experienceSignal, dateOverlapNote, and bulletInsights array],
  "projects": [for each project, include its id and interviewSignal object]
}

Rules:
- Be honest and specific. Do not pad weak CVs with generic praise.
- strongestSignals should differ from strengths — signals are impressive facts, strengths are capabilities.
- If the CV is short or sparse, say so in gapsOrConcerns rather than inventing depth.
- Return ONLY the JSON object. No markdown fences, no commentary.`
}
