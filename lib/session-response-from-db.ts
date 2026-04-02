import { normalizeAnalysisResult } from '@/lib/format-analysis'
import type { InterviewType, QuestionCategory, SessionResponse } from '@/lib/types'

/** Row from `public.responses` with analysis JSONB. */
export type ResponseRowForFeedback = {
  id: string
  question_id: string
  question_text: string
  question_type: string
  question_category: string
  transcript: string | null
  analysis: unknown
  duration: number | null
  eye_contact_percent: number | null
  created_at: string
  video_key: string | null
}

export function sessionResponseFromDbRow(row: ResponseRowForFeedback): SessionResponse {
  const analysis = normalizeAnalysisResult(row.analysis)
  return {
    id: row.id,
    question: {
      id: row.question_id,
      text: row.question_text,
      type: row.question_type as InterviewType,
      category: row.question_category as QuestionCategory,
      difficulty: 'Medium',
      modelAnswer: '',
      keyPoints: [],
      prepTime: 30,
      answerTime: 120,
    },
    transcript: row.transcript ?? '',
    analysis,
    eyeContactPercent: row.eye_contact_percent ?? 0,
    duration: row.duration ?? 0,
    createdAt: row.created_at,
    videoKey: row.video_key ?? undefined,
  }
}
