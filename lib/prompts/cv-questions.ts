/**
 * First-round style CV question generation — tone and structure aimed at top firms.
 */

type CvPayload = Record<string, unknown>

function formatExperiences(cvData: CvPayload): string {
  const exps = (cvData.experiences as Array<Record<string, unknown>>) ?? []
  const interviewable = exps.filter((e) => e.interviewable !== false)
  return interviewable
    .map((e) => {
      const bullets = (e.bullets as string[]) ?? []
      const skills = (e.skills as string[]) ?? []
      return `
ID: ${e.id ?? ''}
${e.role ?? ''} at ${e.company ?? ''} (${e.startDate ?? ''} — ${e.endDate ?? ''})
Type: ${e.type ?? ''}
Key responsibilities:
${bullets.map((b) => `  - ${b}`).join('\n')}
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
      return `
PROJECT ID: ${p.id ?? ''}
Name: ${p.name ?? ''} | Kind: ${p.kind ?? ''} | ${p.orgOrCourse ?? ''} (${p.dateRange ?? 'dates n/a'})
Context: ${p.context ?? ''}
Bullets:
${bullets.map((b) => `  - ${b}`).join('\n')}
Tech: ${tech.join(', ') || '—'}
Outcomes: ${outcomes.join('; ') || '—'}
Suggested probe angles: ${angles.join(' | ') || '—'}
`
    })
    .join('\n---\n')
}

function formatScreening(cvData: CvPayload): string {
  const s = cvData.screening as Record<string, unknown> | undefined
  if (!s) return '(No screening block — infer from experiences and projects.)'
  const strengths = (s.strengths as string[]) ?? []
  const gaps = (s.gapsOrConcerns as string[]) ?? []
  const stress = (s.topicsToStressTest as string[]) ?? []
  const credibility = (s.credibilityChecks as string[]) ?? []
  const themes = (s.likelyQuestionThemes as string[]) ?? []
  return `
ONE-LINE SUMMARY: ${s.oneLineSummary ?? ''}
ARCHETYPE: ${s.candidateArchetype ?? ''}
STRENGTHS: ${strengths.join(' | ')}
GAPS / CONCERNS TO PROBE TACTFULLY: ${gaps.join(' | ')}
CREDIBILITY CHECKS: ${credibility.join(' | ')}
TOPICS TO STRESS-TEST: ${stress.join(' | ')}
LIKELY THEMES: ${themes.join(' | ')}
`
}

export function buildCvQuestionsPrompt({
  cvData,
  interviewType,
  count,
}: {
  cvData: CvPayload
  interviewType: string
  count: number
}): string {
  const name = (cvData.name as string) ?? 'Candidate'
  const uni = cvData.university ?? 'Not specified'
  const degree = cvData.degree ?? 'Not specified'
  const grad = cvData.graduationYear ?? 'Not specified'
  const skills = (cvData.skills as string[])?.join(', ') || 'None listed'

  const hasProjects = ((cvData.projects as unknown[]) ?? []).length > 0
  const expTarget = Math.max(1, Math.round(count * 0.42))
  const projTarget = hasProjects ? Math.max(1, Math.round(count * 0.42)) : 0
  const otherTarget = Math.max(0, count - expTarget - projTarget)

  return `You are a senior interviewer at a top ${interviewType} firm running a first-round interview. You have already read this candidate's CV in detail — including an internal recruiter-style screening summary. Your spoken delivery should feel like a real person: warm but rigorous, curious, never robotic. You are not reading a checklist.

## Your voice (mandatory)
- Short, natural openings; vary rhythm. Occasional softeners: "I'm curious…", "Help me understand…", "Take me a level deeper on…"
- Use plain English. No corporate filler ("leverage", "circle back", "touch base"). Avoid "Question 1:" style.
- Each question should sound like it follows from genuine interest in THEIR story, not a template.
- Include a brief **segue** (one clause) that could plausibly follow a previous answer or set the scene — e.g. "Building on what you said about your internship…" or "I want to shift to something you built on the side…" — without inventing a prior answer.
- Pitch: mix slightly longer reflective prompts with one sharp follow-up hook. Do not sound like an AI scoring rubric.

## Candidate
Name: ${name}
University: ${uni} — ${degree}
Graduation: ${grad}

## Internal screening (use to prioritise and to probe gaps fairly)
${formatScreening(cvData)}

## Work experience (interviewable roles)
${formatExperiences(cvData)}

## Projects (dissertations, coursework, hackathons, research, competitions, builds — use as first-class material)
${formatProjects(cvData)}

## Skills (global)
${skills}

## Task
Generate exactly ${count} distinct interview questions as a JSON array. Allocation targets (flexible — use judgement if the CV is thin in one area):
- About **${expTarget}** questions anchored in **work experience** (set targetExperienceId / targetCompany where relevant).
${hasProjects ? `- About **${projTarget}** questions anchored in **projects** (set targetProjectId; targetExperienceId null).` : '- No projects on file — put more weight on experience and screening themes.'}
- About **${otherTarget}** questions on fit, motivation, or gap-probing from screening (null targets unless clearly tied to one row).

Each question object must match this shape:
{
  "id": "cv_q_1",
  "text": "<question only — natural spoken English, 1–4 sentences max, may include a short segue clause>",
  "category": "<Technical | Behavioural | Fit | Commercial>",
  "targetExperienceId": "<exp id or null>",
  "targetProjectId": "<proj id or null>",
  "targetCompany": "<company name or null>",
  "difficulty": "<Easy | Medium | Hard>",
  "keyPoints": ["<3–5 bullets a strong answer would hit>"],
  "followUp": "<one natural follow-up if they answer thinly>",
  "segue": "<optional 8–20 words that could introduce this question after another — for realism; may be empty string>",
  "prepTime": 30,
  "answerTime": 75
}

Rules:
- At least half of the questions must cite something concrete (a bullet, metric, tool, or project name) from the CV.
- Project questions: probe depth — methodology, trade-offs, what they would do differently, what broke, how they validated results.
- Use screening.gapsOrConcerns to ask one or two tough-but-fair questions (never cruel).
- No duplicate angles.
- Return ONLY valid JSON array — no markdown, no commentary.`
}
