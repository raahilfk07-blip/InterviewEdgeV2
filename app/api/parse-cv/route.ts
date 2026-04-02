import Anthropic from '@anthropic-ai/sdk'
import { NextRequest } from 'next/server'
import { cvPremiumModel } from '@/lib/anthropic-models'
import { CV_PARSE_JSON_INSTRUCTIONS } from '@/lib/prompts/cv-parse'
import { normalizeParsedCvPayload } from '@/lib/cv-parse-normalize'
import { requireAnthropicKey } from '@/lib/server-env'

export async function POST(req: NextRequest) {
  try {
    const missingKey = requireAnthropicKey()
    if (missingKey) return missingKey

    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    const formData = await req.formData()
    const file = formData.get('cv') as File | null

    if (!file) {
      return Response.json({ error: 'No file provided' }, { status: 400 })
    }

    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain',
    ]
    const name = (file.name || '').toLowerCase()
    const ext = name.split('.').pop() || ''
    const extensionAllowed = ext === 'pdf' || ext === 'docx' || ext === 'txt'
    const mimeAllowed = validTypes.includes(file.type)
    if (!mimeAllowed && !extensionAllowed) {
      return Response.json(
        { error: 'Please upload a PDF, DOCX, or TXT file.' },
        { status: 400 }
      )
    }

    if (file.size > 5 * 1024 * 1024) {
      return Response.json({ error: 'File too large (max 5MB).' }, { status: 413 })
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const isPdf = file.type === 'application/pdf' || ext === 'pdf'
    const isTxt = file.type === 'text/plain' || ext === 'txt'

    if (isPdf) {
      // Claude reads PDFs natively via the document block
      const base64 = buffer.toString('base64')
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const content: any[] = [
        { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: base64 } },
        { type: 'text', text: CV_PARSE_JSON_INSTRUCTIONS },
      ]
      const message = await anthropic.messages.create({
        model: cvPremiumModel(),
        max_tokens: 8192,
        messages: [{ role: 'user', content }],
      })

      const raw = message.content[0].type === 'text' ? message.content[0].text : ''
      return parsedResponse(raw)
    } else {
      // DOCX or TXT: extract text first
      let textContent = ''
      if (isTxt) {
        textContent = buffer.toString('utf-8')
      } else {
        const mammoth = await import('mammoth')
        const result = await mammoth.extractRawText({ buffer })
        textContent = result.value
      }

      if (!textContent.trim()) {
        return Response.json(
          { error: 'Could not extract text from your CV. Try uploading a PDF instead.' },
          { status: 400 }
        )
      }

      const message = await anthropic.messages.create({
        model: cvPremiumModel(),
        max_tokens: 8192,
        messages: [
          {
            role: 'user',
            content: `Here is the raw text extracted from a CV/resume:\n\n---\n${textContent.slice(0, 12000)}\n---\n\n${CV_PARSE_JSON_INSTRUCTIONS}`,
          },
        ],
      })

      const raw = message.content[0].type === 'text' ? message.content[0].text : ''
      return parsedResponse(raw)
    }
  } catch (err: unknown) {
    console.error('CV parse error:', err)
    const message = err instanceof Error ? err.message : 'Failed to process CV'
    const lower = message.toLowerCase()
    const status = (err as { status?: number } | null | undefined)?.status
    if (
      status === 401 ||
      lower.includes('authentication_error') ||
      lower.includes('invalid x-api-key') ||
      lower.includes('invalid_api_key')
    ) {
      return Response.json(
        {
          error: 'CV parsing is temporarily unavailable due to server AI configuration. Please try again later.',
          code: 'CV_PARSE_AUTH_CONFIG',
        },
        { status: 503 }
      )
    }
    return Response.json({ error: 'Failed to process CV. Please try again.' }, { status: 500 })
  }
}

function extractJsonObject(raw: string): string {
  const stripped = raw.replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim()
  try {
    JSON.parse(stripped)
    return stripped
  } catch {
    const start = stripped.indexOf('{')
    const end = stripped.lastIndexOf('}')
    if (start >= 0 && end > start) {
      return stripped.slice(start, end + 1)
    }
    return stripped
  }
}

function parsedResponse(raw: string) {
  const cleaned = extractJsonObject(raw)
  try {
    const parsed = JSON.parse(cleaned)
    const data = normalizeParsedCvPayload(parsed)
    return Response.json(data)
  } catch {
    console.error('Failed to parse CV JSON:', cleaned.slice(0, 500))
    return Response.json(
      { error: 'Could not parse your CV. Please try a different format or a PDF upload.' },
      { status: 502 }
    )
  }
}
