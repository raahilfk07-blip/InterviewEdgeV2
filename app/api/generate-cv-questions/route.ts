import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { generateCvQuestionsBodySchema, cvQuestionsArraySchema } from '@/lib/schemas/api'
import { cvPremiumModel } from '@/lib/anthropic-models'
import { buildCvQuestionsPrompt } from '@/lib/prompts/cv-questions'
import type { InterviewType } from '@/lib/types'
import { requireAnthropicKey } from '@/lib/server-env'
import { jsonError } from '@/lib/api-response'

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
    const parsed = generateCvQuestionsBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid request body', code: 'INVALID_BODY', details: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const { cvData, interviewType, count } = parsed.data

    const prompt = buildCvQuestionsPrompt({
      cvData: cvData as Record<string, unknown>,
      interviewType: interviewType as InterviewType,
      count,
    })

    const message = await anthropic.messages.create({
      model: cvPremiumModel(),
      max_tokens: 8192,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''
    const stripped = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()
    let cleaned = stripped
    try {
      JSON.parse(stripped)
    } catch {
      const start = stripped.indexOf('[')
      const end = stripped.lastIndexOf(']')
      if (start >= 0 && end > start) cleaned = stripped.slice(start, end + 1)
    }

    let questionsJson: unknown
    try {
      questionsJson = JSON.parse(cleaned)
    } catch {
      console.error('Failed to parse questions JSON:', cleaned.slice(0, 500))
      return Response.json(
        { error: 'Failed to generate questions. Please try again.' },
        { status: 502 }
      )
    }

    const arrayPayload = Array.isArray(questionsJson)
      ? questionsJson
      : questionsJson &&
          typeof questionsJson === 'object' &&
          questionsJson !== null &&
          'questions' in questionsJson &&
          Array.isArray((questionsJson as { questions: unknown }).questions)
        ? (questionsJson as { questions: unknown[] }).questions
        : questionsJson

    const validated = cvQuestionsArraySchema.safeParse(arrayPayload)
    if (!validated.success) {
      console.error('CV questions validation:', validated.error.flatten())
      return Response.json(
        { error: 'Generated questions were incomplete. Please try again.' },
        { status: 502 }
      )
    }

    return Response.json({ questions: validated.data })
  } catch (err: unknown) {
    console.error('Question generation error:', err)
    return jsonError('Failed to generate questions. Please try again.', 500, 'SERVER_ERROR')
  }
}
