import OpenAI from 'openai'
import { NextRequest } from 'next/server'
import { requireOpenAIKey } from '@/lib/server-env'

export async function POST(req: NextRequest) {
  try {
    const missing = requireOpenAIKey()
    if (missing) return missing

    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    const formData = await req.formData()
    const file = formData.get('video') as File | null

    if (!file) {
      return Response.json({ error: 'No video file provided' }, { status: 400 })
    }

    if (file.size > 24 * 1024 * 1024) {
      return Response.json(
        { error: 'Recording too large (max 24MB). Try a shorter answer.' },
        { status: 413 }
      )
    }

    // Whisper accepts webm/mp4 directly — no audio extraction needed
    const transcription = await openai.audio.transcriptions.create({
      file,
      model: 'whisper-1',
      language: 'en',
      response_format: 'json',
    })

    return Response.json({ transcript: transcription.text })
  } catch (err: unknown) {
    console.error('Transcription error:', err)
    const message = err instanceof Error ? err.message : 'Transcription failed'
    return Response.json({ error: message }, { status: 500 })
  }
}
