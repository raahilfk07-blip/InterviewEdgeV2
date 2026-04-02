/**
 * First-round style CV question generation — uses full screening memo + track lens.
 */

import type { InterviewType } from '@/lib/types'

type CvPayload = Record<string, unknown>

function formatExperiences(cvData: CvPayload): string {
  const exps = (cvData.experiences as Array<Record<string, unknown>>) ?? []
  const interviewable = exps.filter((e) => e.interviewable !== false)
  return interviewable
    .map((e) => {
      const bullets = (e.bullets as string[]) ?? []
      const skills = (e.skills as string[]) ?? []
      const insights = Array.isArray(e.bulletInsights)
        ? (e.bulletInsights as Array<Record<string, unknown>>)
            .map((ins) => {
              const i = Number(ins.bulletIndex ?? ins.i)
              const line = bullets[i] ?? ''
              return `    [${i}] quant=${ins.hasQuant === true ? 'yes' : 'no'} vague=${ins.vagueOrThin === true ? 'yes' : 'no'} signal=${String(ins.signal ?? '')} :: ${line.slice(0, 120)}${ins.pressurePoint != null ? ` → probe: ${ins.pressurePoint}` : ''}`
            })
            .join('\n')
        : ''
      const overlap = e.dateOverlapNote != null ? String(e.dateOverlapNote) : ''
      const sig = e.experienceSignal != null ? String(e.experienceSignal) : ''
      return `
ID: ${e.id ?? ''}
${e.role ?? ''} at ${e.company ?? ''} (${e.startDate ?? ''} — ${e.endDate ?? ''})
Type: ${e.type ?? ''} | experienceSignal: ${sig || '—'}${overlap ? ` | date note: ${overlap}` : ''}
Key responsibilities:
${bullets.map((b) => `  - ${b}`).join('\n')}
${insights ? `Per-bullet interviewer read:\n${insights}\n` : ''}
Skills: ${skills.join(', ')}
`
    })
    .join('\n---\n')
}

function formatProjects(cvData: CvPayload): string {
  const projects = (cvData.projects as Array<Record<string, unknown>>) ?? []
  const rows = projects.filter((p) => p.interviewable !== false)
  if (!rows.length) return '(No projects extracted — generate fewer project-specific questions.)'
  return rows
    .map((p) => {
      const bullets = (p.bullets as string[]) ?? []
      const tech = (p.technologies as string[]) ?? []
      const outcomes = (p.outcomes as string[]) ?? []
      const angles = (p.questionAngles as string[]) ?? []
      const sig = p.interviewSignal as Record<string, unknown> | undefined
      const tier = sig?.tier != null ? String(sig.tier) : '—'
      const oneLine = sig?.oneLine != null ? String(sig.oneLine) : '—'
      const stress = Array.isArray(sig?.stressTests) ? (sig!.stressTests as string[]).join(' | ') : '—'
      const ind = sig?.independentThinking != null ? String(sig.independentThinking) : '—'
      return `
PROJECT ID: ${p.id ?? ''}
Name: ${p.name ?? ''} | Kind: ${p.kind ?? ''} | ${p.orgOrCourse ?? ''} (${p.dateRange ?? 'dates n/a'})
Screener tier: ${tier} — ${oneLine}
Context: ${p.context ?? ''}
Bullets:
${bullets.map((b) => `  - ${b}`).join('\n')}
Tech: ${tech.join(', ') || '—'}
Outcomes: ${outcomes.join('; ') || '—'}
Screener stress-tests: ${stress}
Independent-thinking note: ${ind}
Suggested probe angles: ${angles.join(' | ') || '—'}
`
    })
    .join('\n---\n')
}

function formatRoleMemo(cvData: CvPayload, interviewType: InterviewType): string {
  const s = cvData.screening as Record<string, unknown> | undefined
  const memos = s?.roleMemos as Record<string, unknown> | undefined
  const m = memos?.[interviewType] as Record<string, unknown> | undefined
  if (!m || typeof m !== 'object') {
    return `(No dedicated ${interviewType} memo — infer track priorities from screening + experiences.)`
  }
  const ws = Array.isArray(m.weightedSignals) ? (m.weightedSignals as string[]).join('\n  - ') : ''
  const tc = Array.isArray(m.trackConcerns) ? (m.trackConcerns as string[]).join('\n  - ') : ''
  const pr = Array.isArray(m.firstRoundPriorities) ? (m.firstRoundPriorities as string[]).join('\n  - ') : ''
  return `
TRACK: ${interviewType}
Label: ${m.screenLabel ?? ''}
Narrative: ${m.narrative ?? ''}
This track weights for this candidate:
  - ${ws}
Track-specific concerns:
  - ${tc}
First-round drill list:
  - ${pr}
`
}

function formatScreening(cvData: CvPayload, interviewType: InterviewType): string {
  const s = cvData.screening as Record<string, unknown> | undefined
  if (!s) return '(No screening block — infer from experiences and projects.)'

  const pick = (k: string) => (Array.isArray(s[k]) ? (s[k] as string[]).join(' | ') : '')
  const n = (k: string) => (s[k] != null ? String(s[k]) : '')

  const readiness = s.interviewReadiness as Record<string, unknown> | undefined
  const readinessLine =
    readiness && typeof readiness === 'object'
      ? `${readiness.level ?? ''}: ${readiness.rationale ?? ''}`
      : ''

  return `
ONE-LINE: ${s.oneLineSummary ?? ''}
OVERALL PROFILE: ${n('overallProfile')}
FIRST IMPRESSION (HIRING READ): ${n('firstImpressionHiringRead')}
TRAJECTORY: ${n('trajectoryStrength')}
OVERCLAIM RISK: ${n('overclaimRisk')}
ARCHETYPE: ${s.candidateArchetype ?? ''}
READINESS: ${readinessLine}
EVIDENCE: ${s.evidenceStrengthNote ?? ''}

SELECTIVE-FIRM OBJECTIONS: ${pick('selectiveFirmObjections')}
INTERVIEW PRESSURE POINTS: ${pick('interviewPressurePoints')}
ANGLES TO LEAN INTO: ${pick('anglesToLeanInto')}
AREAS TO DEFEND: ${pick('areasToDefend')}
SCEPTICAL INTERVIEWER WORRIES: ${pick('scepticalInterviewerWorries')}
UNUSUALLY STRONG: ${n('unusuallyStrong')}
THIN / INFLATED / UNDER-EVIDENCED: ${n('inflatedThinUnderEvidenced')}
TOP 3 INTERVIEW STORIES: ${pick('topInterviewStories')}
BULLETS PROBING RISK: ${pick('bulletsProbingRisk')}
MOST DEFENSIBLE EXPERIENCE: ${n('mostDefensibleExperience')}
LEAST CONVINCING LINE: ${n('leastConvincingLine')}
WHERE NEED NUMBERS: ${pick('whereNeedNumbers')}
NARRATIVE: ${n('narrativeStrengthNote')}
DIFFERENTIATION: ${n('differentiationNote')}

JUDGEMENT CALLS:
- Most differentiated asset: ${n('mostDifferentiatedAsset')}
- Biggest interview risk: ${n('biggestInterviewRisk')}
- Strongest bullet: ${n('strongestBullet')}
- Weakest claim to probe: ${n('weakestClaimToProbe')}

EXPLICIT FACTS (stated on CV): ${pick('explicitFacts')}
REASONABLE INFERENCES: ${pick('reasonableInferences')}
VERIFICATION / CHALLENGE POINTS: ${pick('verificationPoints')}

STRONGEST SIGNALS: ${pick('strongestSignals')}
STRENGTHS (legacy list): ${pick('strengths')}
GAPS / CONCERNS: ${pick('gapsOrConcerns')}
CREDIBILITY CHECKS: ${pick('credibilityChecks')}
TOPICS TO STRESS-TEST: ${pick('topicsToStressTest')}
LIKELY THEMES: ${pick('likelyQuestionThemes')}

--- ${interviewType}-SPECIFIC MEMO ---
${formatRoleMemo(cvData, interviewType)}
`
}

export function buildCvQuestionsPrompt({
  cvData,
  interviewType,
  count,
}: {
  cvData: CvPayload
  interviewType: InterviewType
  count: number
}): string {
  const name = (cvData.name as string) ?? 'Candidate'
  const uni = cvData.university ?? 'Not specified'
  const degree = cvData.degree ?? 'Not specified'
  const grad = cvData.graduationYear ?? 'Not specified'
  const skills = (cvData.skills as string[])?.join(', ') || 'None listed'

  const hasProjects = ((cvData.projects as unknown[]) ?? []).length > 0
  const expTarget = Math.max(1, Math.round(count * 0.38))
  const projTarget = hasProjects ? Math.max(1, Math.round(count * 0.35)) : 0
  const otherTarget = Math.max(0, count - expTarget - projTarget)

  return `You are a senior interviewer at a top ${interviewType} firm. You have already read this candidate's CV and an **internal screening memo** (facts, inferences, verification points, and a ${interviewType}-specific screen). Your job is to generate questions that feel like a **real** interview: mix **first-round** breadth with **a few final-round-style** depth probes — sharp, fair, and anchored in their actual lines — not generic bank templates.

## Your voice (mandatory)
- Short, natural openings; vary rhythm. Softeners: "I'm curious…", "Help me understand…", "Take me a level deeper on…"
- Plain English. No corporate filler ("leverage", "circle back"). No "Question 1:" numbering in spoken text.
- Each question follows from genuine interest in **their** story.
- Include a brief **segue** (one clause) that could follow a prior answer — without inventing what they said.
- Mix reflective prompts with one sharp hook where appropriate.

## Candidate
Name: ${name}
University: ${uni} — ${degree}
Graduation: ${grad}

## Full screening memo (use to prioritise — especially verification points, weakest claim, ${interviewType} memo)
${formatScreening(cvData, interviewType)}

## Work experience (interviewable roles)
${formatExperiences(cvData)}

## Projects (with screener tiers — drill standout/solid; stress-test thin/superficial fairly)
${formatProjects(cvData)}

## Skills (global)
${skills}

## Task
Generate exactly ${count} distinct interview questions as a JSON array.

**Coverage mix (use screening to decide which rows get weight — targets are flexible):**
- ~**${expTarget}** anchored in **work experience** (targetExperienceId + targetCompany where relevant).
${hasProjects ? `- ~**${projTarget}** anchored in **projects** (targetProjectId; prefer standout/solid tiers for depth; for thin/superficial use **credibility / scope** questions).` : '- No projects — shift weight to experience + screening verification points.'}
- ~**${otherTarget}** on **motivation, trajectory, fit, or gap/verification** from the memo (null targets unless clearly tied to one row).

**Question types to deliberately mix — assign **cvProbeKind** (exactly one per question):**
- experience_deep_dive — walk the work, mechanics, sequence
- ownership_contribution — what was yours vs the team's
- credibility_challenge — prove it, reconcile dates, defend a claim
- quantified_impact — numbers, before/after, sizing
- commercial_judgement — trade-offs, market, client, investment angle
- technical_project_depth — methodology, stack, what broke, validation
- motivation_narrative — why this path, why this firm type
- cv_inconsistency — sceptical follow-up on thin/overlapping/vague lines
- strongest_bullet_stress — "this line is strong on paper — unpack it"

Each question object must match this shape:
{
  "id": "cv_q_1",
  "text": "<question only — natural spoken English, 1–4 sentences max, may include a short segue clause>",
  "category": "<Technical | Behavioural | Fit | Commercial — map loosely: technical depth→Technical; judgement→Commercial; story/fit→Fit or Behavioural>",
  "cvProbeKind": "<one of: experience_deep_dive | ownership_contribution | credibility_challenge | quantified_impact | commercial_judgement | technical_project_depth | motivation_narrative | cv_inconsistency | strongest_bullet_stress>",
  "whyAsked": "<one sentence: why a ${interviewType} interviewer asks this — coaching value; no fake facts>",
  "targetLabel": "<short e.g. 'Summer Analyst @ Goldman' or project name — null if purely narrative>",
  "targetExperienceId": "<exp id or null>",
  "targetProjectId": "<proj id or null>",
  "targetCompany": "<company name or null>",
  "difficulty": "<Easy | Medium | Hard>",
  "roundStyle": "<first | final — most questions first; 1–2 final-style depth probes if count≥6>",
  "keyPoints": ["<3–5 bullets a strong answer would hit>"],
  "followUp": "<one natural follow-up if they answer thinly>",
  "segue": "<optional 8–20 words that could introduce this question after another — for realism; may be empty string>",
  "prepTime": 30,
  "answerTime": 75
}

Rules:
- Cover **at least 5 distinct cvProbeKind** values across the set (no set where everything is the same kind).
- At least half the questions must cite something concrete (company, project name, metric, tool, bullet) from the CV or screening memo.
- Use **verificationPoints**, **weakestClaimToProbe**, **bulletsProbingRisk**, and **gapsOrConcerns** for at least two tough-but-fair probes (never cruel).
- Prefer questions that an interviewer reading the **${interviewType}** memo would actually ask — including comparative questions across two roles/internships when the CV allows.
- No duplicate angles.
- Return ONLY valid JSON array — no markdown, no commentary.`
}
