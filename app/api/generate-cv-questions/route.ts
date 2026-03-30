import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { generateCvQuestionsBodySchema, cvQuestionsArraySchema } from '@/lib/schemas/api'
import { cvPremiumModel } from '@/lib/anthropic-models'
import { buildCvQuestionsPrompt } from '@/lib/prompts/cv-questions'

export async function POST(req: NextRequest) {
  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const json = await req.json()
    const parsed = generateCvQuestionsBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid request body', details: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const { cvData, interviewType, count } = parsed.data

    const prompt = buildCvQuestionsPrompt({
      cvData: cvData as Record<string, unknown>,
      interviewType,
      count,
    })

    const message = await anthropic.messages.create({
      model: cvPremiumModel(),
      max_tokens: 8192,
      messages: [{ role: 'user', content: prompt }],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''
    const cleaned = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()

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
    const message = err instanceof Error ? err.message : 'Failed to generate questions'
    return Response.json({ error: message }, { status: 500 })
  }
}
