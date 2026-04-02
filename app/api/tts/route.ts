import { NextRequest } from 'next/server'
import { ttsBodySchema } from '@/lib/schemas/api'
import { jsonError } from '@/lib/api-response'

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.ELEVENLABS_API_KEY
    if (!apiKey) {
      return jsonError('Voice (ElevenLabs) is not configured on the server.', 503, 'MISSING_ENV')
    }

    let json: unknown
    try {
      json = await req.json()
    } catch {
      return jsonError('Invalid JSON body', 400, 'INVALID_BODY')
    }
    const parsed = ttsBodySchema.safeParse(json)
    if (!parsed.success) {
      return Response.json({ error: 'Invalid request body', code: 'INVALID_BODY', details: parsed.error.flatten().fieldErrors }, { status: 400 })
    }

    const { text, voiceId: requestedVoiceId } = parsed.data
    const truncated = text.slice(0, 1000)
    const voiceId =
      (typeof requestedVoiceId === 'string' && requestedVoiceId.trim()) ||
      process.env.ELEVENLABS_VOICE_ID ||
      'P4DhdyNCB4Nl6MA0sL45'

    const response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'xi-api-key': apiKey,
        },
        body: JSON.stringify({
          text: truncated,
          model_id: 'eleven_turbo_v2_5',
          voice_settings: {
            stability: 0.6,
            similarity_boost: 0.8,
            style: 0.15,
            use_speaker_boost: true,
          },
        }),
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error('ElevenLabs error:', response.status, errorText.slice(0, 500))
      return Response.json({ error: 'Voice generation failed' }, { status: response.status })
    }

    const audioBuffer = await response.arrayBuffer()
    return new Response(audioBuffer, {
      headers: {
        'Content-Type': 'audio/mpeg',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (err) {
    console.error('TTS error:', err)
    return Response.json({ error: 'TTS failed' }, { status: 500 })
  }
}
