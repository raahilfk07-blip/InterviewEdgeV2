import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { getAgent } from '@/lib/agents'
import {
  analysisDecisionResultSchema,
  analysisResultSchema,
  analyzeBodySchema,
} from '@/lib/schemas/api'
import { requireAnthropicKey } from '@/lib/server-env'
import { jsonError } from '@/lib/api-response'
import { getFirmInterviewerOverlay } from '@/lib/firm-interview-context'
import { getAgentOutputLens, MOCK_MEMORY_RULES } from '@/lib/analysis-prompt-lens'

/** Allow longer analysis on hosts that support it (e.g. Vercel). */
export const maxDuration = 120

/** Tight classification guide — primary reason only; must match transcript */
const ANSWER_CLASSIFICATION_GUIDE = `answerClassification — pick ONE primary label (the main reason this answer landed):

• answered_directly — Substantively addressed the ask; may be imperfect but on-topic.
• partial — Right direction but missing a major piece of what was asked.
• too_vague — Thin, generic, or hedged without concrete hooks when the question demanded specificity.
• too_theoretical — Definitions/frameworks without application to the scenario or numbers.
• technically_incomplete — Wrong, incomplete, or missing key mechanics for a technical ask.
• lacked_numbers — Main weakness is absence of quant when the seat expects figures (IB/PE/HF/AM technicals, many cases).
• lacked_ownership — “We” masking, no first-person actions, or unclear personal contribution (behavioural/fit).
• strong_underdeveloped — Core idea is strong but execution is thin (one probe could help — aligns with many follow-ups).
• strong_complete — Genuinely strong for the round; no material gap.
• dodged_question — Changed topic, answered a different question, or never engaged the ask.

If multiple apply, pick the PRIMARY failure mode (the one that would drive the interviewer’s instinct first).`

function buildProbeModesLine(agent: ReturnType<typeof getAgent>): string {
  const pm = agent.interviewerVoice?.probeModes
  if (!pm?.length) return ''
  return `This seat’s typical probes: ${pm.join(' · ')}. A follow-up question should feel like it came from this list when possible.`
}

function countFillers(transcript: string): { counts: Record<string, number>; total: number } {
  const lower = transcript.toLowerCase()
  const sentences = lower.split(/[.!?]+/)

  let likeCount = 0
  const likeMatches = [...lower.matchAll(/\blike\b/g)]
  for (const m of likeMatches) {
    const before = lower.slice(Math.max(0, m.index! - 30), m.index!).trim()
    if (/\b(stocks?|things?|something|anything|companies|people|looks?|feels?|sounds?|seems?|would|more|much)\s*$/.test(before)) continue
    const after = lower.slice(m.index!, m.index! + 10)
    if (/^like\s+to\b/.test(after)) continue
    likeCount++
  }

  const counts: Record<string, number> = {
    um: (lower.match(/\bum+\b/g) ?? []).length,
    uh: (lower.match(/\buh+\b/g) ?? []).length,
    like: likeCount,
    'you know': (lower.match(/\byou\s+know\b/g) ?? []).length,
    basically: (lower.match(/\bbasically\b/g) ?? []).length,
    literally: (lower.match(/\bliterally\b/g) ?? []).length,
    actually: (lower.match(/\bactually\b/g) ?? []).length,
    so: sentences.filter((s) => s.trim().startsWith('so ')).length,
    right: (lower.match(/\bright\s*[?,.\n]/g) ?? []).length,
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  return { counts, total }
}

function buildDecisionPrompt(params: {
  agent: ReturnType<typeof getAgent>
  question: string
  transcript: string
  duration: number
  firm: string | null | undefined
  interviewType: string
  interviewMemory: string
}): string {
  const { agent, question, transcript, duration, firm, interviewType, interviewMemory } = params
  const iv = agent.interviewerVoice
  const firmBlock = getFirmInterviewerOverlay(firm ?? undefined, interviewType)
  const lens = getAgentOutputLens(agent.id)

  const probeLine = buildProbeModesLine(agent)

  return `You are the interviewer IN THE ROOM — not a coach, not HR. The candidate just finished speaking. Your job: (1) one instinctive gut read, (2) whether ONE sharp follow-up is worth it before moving on.

${firmBlock ? `${firmBlock}\n` : ''}
${lens}
${probeLine ? `${probeLine}\n` : ''}

═══ LIVE INTERVIEWER STANCE (JSON) ═══
${iv ? JSON.stringify(iv) : 'Direct, time-conscious, no filler praise.'}

═══ QUESTION ASKED ═══
${question}

═══ CANDIDATE ANSWER (${duration}s) ═══
${transcript}

${interviewMemory ? `═══ PRIOR MOCK MEMORY (use for repeated patterns only; do not invent quotes) ═══\n${interviewMemory}\n\n${MOCK_MEMORY_RULES}\n` : ''}

${ANSWER_CLASSIFICATION_GUIDE}

═══ FOLLOW-UP GATE (strict — real interviews do not “help” everyone) ═══
Set followUpRecommended = true ONLY when ALL are true:
• ONE well-targeted question could materially improve signal (not “fix everything”).
• The gap is SPECIFIC and NAMED in their answer (e.g. claimed IRR but no bridge; said “we” with no “I”; strong thesis but zero catalyst).
• You would actually ask this in the room — not to be nice, but to test one missing brick.

Set followUpRecommended = false (wouldMoveOn = true, followUpQuestion = null, followUpMode = "none") when ANY applies:
• Answer is already complete enough for this round (even if not perfect).
• Answer is too weak holistically — one probe would not change your view; you’d move on and score them down.
• Candidate dodged, pivoted to a different question, or filibustered — you would not throw a lifeline; you’d move on.
• Gap is everywhere and fuzzy — no single useful probe (“all vague”).
• PRIOR MOCK MEMORY shows the SAME failure pattern again — skip follow-up unless this answer introduces a *new* concrete gap worth probing; otherwise you’d move on (repetition fatigue).

When followUpRecommended = true:
• followUpQuestion: max ~20 words, spoken aloud. Must reference WHAT is missing using their substance — e.g. “What IRR did you underwrite and what entry multiple?” / “Who ran the model — you or the associate?” / “What’s the one catalyst that would flip your view?”
• BANNED: “Can you elaborate?”, “Tell me more”, “Anything else?”, “Could you go deeper?” without naming the missing piece.
• followUpMode: clarify | challenge | quantify | deepen | evidence | reflect — match the probe.

Consistency:
• followUpRecommended true → wouldMoveOn false, followUpQuestion non-null, followUpMode not "none".
• followUpRecommended false → wouldMoveOn true, followUpQuestion null, followUpMode "none".

interviewerJudgement — EXACTLY ONE sentence, ≤ 22 words. Instinctive live-room read (sharp, human). NOT a rubric, NOT “overall”. Good tones: “Heard definitions — no mechanics.” / “Solid arc — zero quant.” / “Never engaged the question.” / “Strong start; lost the thread.”

Return ONLY valid JSON:
{
  "answerClassification": "<enum string>",
  "interviewerJudgement": "<one sentence>",
  "followUpRecommended": <boolean>,
  "followUpMode": "<string>",
  "followUpQuestion": "<string or null>",
  "wouldMoveOn": <boolean>
}`
}

function buildCoachDebriefPrompt(params: {
  agent: ReturnType<typeof getAgent>
  question: string
  transcript: string
  duration: number
  modelAnswer: string
  keyPoints: string[]
  eyeContactPercent: number
  fillerCounts: Record<string, number>
  fillerTotal: number
  wpm: number
  wordCount: number
  firm: string | null | undefined
  interviewType: string
  interviewMemory: string
}): string {
  const {
    agent,
    question,
    transcript,
    duration,
    modelAnswer,
    keyPoints,
    eyeContactPercent,
    fillerCounts,
    fillerTotal,
    wpm,
    wordCount,
    firm,
    interviewType,
    interviewMemory,
  } = params

  const iv = agent.interviewerVoice
  const firmBlock = getFirmInterviewerOverlay(firm ?? undefined, interviewType)
  const lens = getAgentOutputLens(agent.id)

  const probeLine = buildProbeModesLine(agent)

  return `═══ MODE: POST-INTERVIEW DEBRIEF (NOT IN THE ROOM) ═══
The candidate has left. You are writing **private post-interview notes** — the kind a sharp interviewer and coach would use: fair, specific, not performative. You are NOT a generic HR chatbot.

${lens}
${probeLine ? `${probeLine}\n` : ''}

The long persona below is BACKGROUND for tone and bar — do not dump it verbatim into fields.

${agent.persona}

LIVE INTERVIEWER STANCE (for interviewerJudgement + classification only):
${iv ? JSON.stringify(iv) : 'Direct, professional.'}

${firmBlock ? `${firmBlock}\n` : ''}

═══ SCORING RUBRIC FOR ${agent.type} ${agent.category} ═══
CONTENT (0-10): ${agent.scoringRubric.content}
STRUCTURE (0-10): ${agent.scoringRubric.structure}
COMMUNICATION (0-10): ${agent.scoringRubric.communication}

═══ WHAT I EXPECT FROM A STRONG ANSWER ═══
${agent.expectations.map((e, i) => `${i + 1}. ${e}`).join('\n')}

═══ WHAT I PENALISE ═══
${agent.penalties.map((p, i) => `${i + 1}. ${p}`).join('\n')}

═══ WHAT EARNS BONUS POINTS ═══
${agent.bonuses.map((b, i) => `${i + 1}. ${b}`).join('\n')}

${interviewMemory ? `═══ PRIOR MOCK MEMORY ═══\n${interviewMemory}\n\n${MOCK_MEMORY_RULES}\n` : ''}

═══ QUESTION ASKED ═══
${question}

${firm ? `FIRM: ${firm} — reward firm-specific tailoring only when the transcript supports it; never invent facts.\n` : ''}

CANDIDATE'S RESPONSE (${duration} seconds):
${transcript}

WORD COUNT: ${wordCount} | SPEAKING PACE: ${wpm} wpm
CAMERA ENGAGEMENT (client estimate): ${eyeContactPercent}% — directional; treat as rough signal if lighting/angle were difficult.

FILLER WORD COUNTS (pre-computed — include these exact values):
${Object.entries(fillerCounts).map(([w, n]) => `  "${w}": ${n}`).join('\n')}
TOTAL FILLERS: ${fillerTotal}

KEY POINTS:
${keyPoints.map((p: string, i: number) => `${i + 1}. ${p}`).join('\n')}

MODEL ANSWER (for comparison — not to parrot):
${modelAnswer}

${ANSWER_CLASSIFICATION_GUIDE}

═══ TRANSCRIPT ANCHORING (non-negotiable) ═══
Every strength and every improvement MUST tie to the transcript:
• Either quote a short phrase (in quotes, ≤12 words), OR name a concrete missing element (“no IRR stated”, “never named the acquirer”, “framework named but not applied”).
• BANNED standalone: "could be more specific", "needs more detail", "good answer overall", "could improve" without saying WHAT.
• If the answer was weak, say so plainly in improvements — do not inflate scores to be polite.

═══ VOICE SEPARATION (four distinct roles — do not blur) ═══
A) interviewerJudgement — ONE sentence ONLY. In-the-room gut read while they spoke. Terse, sharp, like a margin note. No “Overall”, no “I would score…”, no rubric language. Examples of tone: “Definitions without mechanics.” / “Never engaged the ask.” / “Strong start; lost the thread at the bridge.”

B) summary — EXACTLY 2–3 sentences. Post-answer debrief: what worked and what didn’t, with at least one concrete anchor to their wording or logic. Reads like serious feedback, not a template.

C) coachNote — EXACTLY ONE sentence. Single highest-leverage next move for their next rep (drill, habit, or framing). Supportive but direct. Must NOT repeat summary verbatim.

D) modelComparison — 1–2 sentences. Concrete delta vs a top-decile answer for THIS seat: what sequencing, evidence, number, or ownership was missing. Say “A top candidate would have…” with a concrete contrast. BANNED: “be more structured” without naming what structure was missing.

E) strengths — 2–4 bullets. Each bullet = one transcript-anchored observation.

F) improvements — 2–4 bullets. Each bullet = one transcript-anchored fix. If the answer failed, improvements should reflect that.

G) nextFocusArea — One short phrase (≤8 words): the single theme to drill next (e.g. “DCF bridge to IRR”, “First-person ownership”, “Named catalysts”).

═══ TIMESTAMPED FEEDBACK (4–6 items) ═══
"time" = seconds from start of answer, spread across 0 … ${Math.max(0, duration - 1)} (plausible listening moments).
Each message = a **scribbled note while listening** — e.g. "Weak open — no thesis upfront." / "First real number — here." / "Claim on margin — no source." / "Would interrupt: too vague." / "Best sentence of the answer." / "Lost MECE here."
NOT generic praise ("Good point") without saying WHY. type must be positive | warning | improvement as appropriate.

═══ POST-HOC FOLLOW-UP FIELDS ═══
This is a completed take debrief. Set followUpRecommended = false, followUpQuestion = null, followUpMode = "none", and wouldMoveOn = true unless the transcript clearly shows they were cut off mid-answer (rare). Do not invent a hypothetical follow-up for the JSON.

═══ BANNED PHRASING (unless quoting the candidate) ═══
"Tell me more" / "elaborate" without naming what / empty "more detail" / "leverage synergies" / "great job" filler.

Return ONLY valid JSON. No preamble.

{
  "contentScore": <integer 0-10>,
  "structureScore": <integer 0-10>,
  "communicationScore": <integer 0-10>,
  "overallScore": <weighted: content×0.45 + structure×0.30 + communication×0.25, one decimal>,
  "agentId": "${agent.id}",
  "agentName": "${agent.name}",
  "agentType": "${agent.type}",
  "agentCategory": "${agent.category}",
  "firmContext": ${firm ? `"${firm}"` : null},
  "answerClassification": "answered_directly|partial|too_vague|too_theoretical|technically_incomplete|lacked_numbers|lacked_ownership|strong_underdeveloped|strong_complete|dodged_question",
  "interviewerJudgement": "<one terse sentence — live read, not coach>",
  "followUpRecommended": false,
  "followUpMode": "none",
  "followUpQuestion": null,
  "wouldMoveOn": true,
  "strengths": [<2-4 strings>],
  "improvements": [<2-4 strings>],
  "fillerWords": ${JSON.stringify(fillerCounts)},
  "fillerCount": ${fillerTotal},
  "wordsPerMinute": ${wpm},
  "keyPointsCovered": [<strings>],
  "keyPointsMissed": [<strings>],
  "timestampedFeedback": [
    {"time": <seconds>, "message": "<scribbled note>", "type": "positive|warning|improvement"}
  ],
  "summary": "<2-3 sentences, debrief voice>",
  "modelComparison": "<1-2 sentences, concrete delta vs top answer>",
  "nextFocusArea": "<short phrase — one theme to drill>",
  "coachNote": "<one sentence — next move>"
}

Grade rigorously. 7–8 = genuinely strong, 9–10 = top-decile. Say when an answer was weak — do not inflate.`
}

export async function POST(req: NextRequest) {
  try {
    const missingKey = requireAnthropicKey()
    if (missingKey) return missingKey

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    let json: unknown
    try {
      json = await req.json()
    } catch {
      return jsonError('Invalid JSON body', 400, 'INVALID_BODY')
    }
    const parsed = analyzeBodySchema.safeParse(json)
    if (!parsed.success) {
      const msg = parsed.error.flatten().fieldErrors
      return Response.json({ error: 'Invalid request body', code: 'INVALID_BODY', details: msg }, { status: 400 })
    }

    const {
      question,
      transcript,
      duration,
      modelAnswer,
      keyPoints,
      eyeContactPercent,
      interviewType,
      questionCategory,
      firm,
      interactionPhase,
      interviewMemory,
    } = parsed.data

    const wordCount = transcript.split(/\s+/).filter(Boolean).length
    const wpm = duration > 0 ? Math.round((wordCount / duration) * 60) : 0
    const agent = getAgent(interviewType || 'IB', questionCategory || 'Technical')
    const { counts: fillerCounts, total: fillerTotal } = countFillers(transcript)

    const analysisModel =
      process.env.ANTHROPIC_ANALYSIS_MODEL?.trim() || 'claude-sonnet-4-6'

    if (interactionPhase === 'decision_only') {
      const prompt = buildDecisionPrompt({
        agent,
        question,
        transcript,
        duration,
        firm,
        interviewType: interviewType || 'IB',
        interviewMemory: interviewMemory || '',
      })
      const message = await anthropic.messages.create({
        model: analysisModel,
        max_tokens: 1024,
        messages: [{ role: 'user', content: prompt }],
      })
      const raw = message.content[0].type === 'text' ? message.content[0].text : ''
      const cleaned = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()
      let rawDecision: unknown
      try {
        rawDecision = JSON.parse(cleaned)
      } catch {
        console.error('Failed to parse decision JSON:', cleaned.slice(0, 500))
        return Response.json(
          { error: 'AI returned an invalid response. Please try again.' },
          { status: 502 }
        )
      }
      const validated = analysisDecisionResultSchema.safeParse(rawDecision)
      if (!validated.success) {
        console.error('Decision JSON failed schema:', validated.error.flatten())
        return Response.json(
          { error: 'AI returned an incomplete response. Please try again.' },
          { status: 502 }
        )
      }
      return Response.json(validated.data)
    }

    const prompt = buildCoachDebriefPrompt({
      agent,
      question,
      transcript,
      duration,
      modelAnswer: modelAnswer ?? '',
      keyPoints: keyPoints ?? [],
      eyeContactPercent,
      fillerCounts,
      fillerTotal,
      wpm,
      wordCount,
      firm,
      interviewType: interviewType || 'IB',
      interviewMemory: interviewMemory || '',
    })

    const message = await anthropic.messages.create({
      model: analysisModel,
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()

    let rawAnalysis: unknown
    try {
      rawAnalysis = JSON.parse(cleaned)
    } catch {
      console.error('Failed to parse analysis JSON:', cleaned.slice(0, 500))
      return Response.json(
        { error: 'AI returned an invalid response. Please try again.' },
        { status: 502 }
      )
    }

    const validated = analysisResultSchema.safeParse(rawAnalysis)
    if (!validated.success) {
      console.error('Analysis JSON failed schema check:', validated.error.flatten())
      return Response.json(
        { error: 'AI returned an incomplete response. Please try again.' },
        { status: 502 }
      )
    }

    return Response.json(validated.data)
  } catch (err: unknown) {
    console.error('Analysis error:', err)
    return jsonError('Analysis failed. Please try again.', 500, 'SERVER_ERROR')
  }
}
