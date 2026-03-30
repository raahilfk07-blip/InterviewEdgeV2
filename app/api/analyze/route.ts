import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { getAgent } from '@/lib/agents'
import { analysisResultSchema, analyzeBodySchema } from '@/lib/schemas/api'

// ── Server-side filler word counting ────────────────────────────────────────
function countFillers(transcript: string): { counts: Record<string, number>; total: number } {
  const lower = transcript.toLowerCase()
  const sentences = lower.split(/[.!?]+/)

  // "like" as filler: don't count comparison usage ("stocks like Apple", "would like to")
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
    'um':        (lower.match(/\bum+\b/g) ?? []).length,
    'uh':        (lower.match(/\buh+\b/g) ?? []).length,
    'like':      likeCount,
    'you know':  (lower.match(/\byou\s+know\b/g) ?? []).length,
    'basically': (lower.match(/\bbasically\b/g) ?? []).length,
    'literally': (lower.match(/\bliterally\b/g) ?? []).length,
    'actually':  (lower.match(/\bactually\b/g) ?? []).length,
    'so':        sentences.filter((s) => s.trim().startsWith('so ')).length,
    'right':     (lower.match(/\bright\s*[?,.\n]/g) ?? []).length,
  }

  const total = Object.values(counts).reduce((a, b) => a + b, 0)
  return { counts, total }
}

export async function POST(req: NextRequest) {
  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const json = await req.json()
    const parsed = analyzeBodySchema.safeParse(json)
    if (!parsed.success) {
      const msg = parsed.error.flatten().fieldErrors
      return Response.json({ error: 'Invalid request body', details: msg }, { status: 400 })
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
    } = parsed.data

    const wordCount = transcript.split(/\s+/).filter(Boolean).length
    const wpm = duration > 0 ? Math.round((wordCount / duration) * 60) : 0
    const agent = getAgent(interviewType || 'IB', questionCategory || 'Technical')

    // Count fillers server-side — LLMs are poor at counting exact occurrences
    const { counts: fillerCounts, total: fillerTotal } = countFillers(transcript)

    const prompt = `${agent.persona}

You are evaluating a candidate's response to an interview question. Write like a senior interviewer giving a quick debrief after the candidate has left the room — direct, specific, human, not a rubric checklist. Quote or paraphrase their actual words where it helps. Avoid corporate filler ("leverage", "circle back") and avoid sounding like an AI scoring engine.

Return ONLY a valid JSON object — no preamble, no commentary outside the JSON.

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

═══ THE INTERVIEW ═══

QUESTION ASKED:
${question}

${firm ? `FIRM CONTEXT: This question is for ${firm}. Evaluate whether the candidate demonstrates firm-specific knowledge and tailoring.\n` : ''}

CANDIDATE'S RESPONSE (${duration} seconds):
${transcript}

WORD COUNT: ${wordCount} | SPEAKING PACE: ${wpm} wpm
EYE CONTACT: ${eyeContactPercent}% (target: 80–90%)

FILLER WORD COUNTS (pre-computed — do NOT recount, include these exact values):
${Object.entries(fillerCounts).map(([w, n]) => `  "${w}": ${n}`).join('\n')}
TOTAL FILLERS: ${fillerTotal}

MODEL ANSWER KEY POINTS:
${keyPoints.map((p: string, i: number) => `${i + 1}. ${p}`).join('\n')}

MODEL ANSWER (for comparison):
${modelAnswer}

Return this exact JSON structure:
{
  "contentScore": <integer 0-10>,
  "structureScore": <integer 0-10>,
  "communicationScore": <integer 0-10>,
  "overallScore": <weighted average: content×0.45 + structure×0.30 + communication×0.25, one decimal place>,
  "strengths": [<2-4 specific strengths from this agent's perspective>],
  "improvements": [<2-4 specific improvements — reference the scoring rubric and penalties above>],
  "fillerWords": ${JSON.stringify(fillerCounts)},
  "fillerCount": ${fillerTotal},
  "wordsPerMinute": ${wpm},
  "keyPointsCovered": [<key points that were addressed>],
  "keyPointsMissed": [<key points that were missed>],
  "timestampedFeedback": [
    {"time": <seconds>, "message": "<short in-the-moment note as if you scribbled it while listening — e.g. 'Strong opening' or 'Lost the thread here' — not 'Structure score impacted by...'>", "type": "positive|warning|improvement"}
  ],
  "summary": "<2-3 sentences IN CHARACTER as ${agent.name}. Sound like speech: contractions okay. Reference what they actually said. No bullet-point tone.>",
  "modelComparison": "<1-2 sentences: how a standout candidate would have sharpened this answer — concrete, not generic.>"
}

Scoring guide:
- 9-10: Would hire immediately for ${agent.type}
- 7-8: Strong candidate, minor gaps
- 5-6: Adequate but needs more depth for ${agent.type}
- 3-4: Significant gaps — not yet ready
- 1-2: Fundamentally missed what ${agent.type} ${agent.category} questions require

Grade rigorously. ${agent.type} firms have extremely high standards.`

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 2048,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''

    // Strip any markdown code fences if present
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()

    // Safe JSON parse — Claude rarely returns malformed JSON but handle it gracefully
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
    const message = err instanceof Error ? err.message : 'Analysis failed'
    return Response.json({ error: message }, { status: 500 })
  }
}
