import { z } from 'zod'

/** POST /api/analyze */
export const analyzeBodySchema = z.object({
  question: z.string().min(1, 'question required'),
  transcript: z.string().min(1, 'transcript required'),
  duration: z.coerce.number().finite().nonnegative().optional().default(0),
  modelAnswer: z.string().optional().default(''),
  keyPoints: z.array(z.string()).optional().default([]),
  eyeContactPercent: z.coerce.number().min(0).max(100).optional().default(0),
  interviewType: z.string().optional().default('IB'),
  questionCategory: z.string().optional().default('Technical'),
  firm: z.string().nullable().optional(),
})

export type AnalyzeBody = z.infer<typeof analyzeBodySchema>

/** Core fields Claude must return — remainder passthrough for forward compatibility */
export const analysisResultSchema = z
  .object({
    contentScore: z.coerce.number(),
    structureScore: z.coerce.number(),
    communicationScore: z.coerce.number(),
    overallScore: z.coerce.number(),
    strengths: z.array(z.string()).default([]),
    improvements: z.array(z.string()).default([]),
  })
  .passthrough()

/** POST /api/save-response */
export const saveResponseBodySchema = z.object({
  questionId: z.string().min(1),
  questionText: z.string(),
  questionType: z.string(),
  questionCategory: z.string(),
  transcript: z.string(),
  videoKey: z.string().nullable().optional(),
  duration: z.coerce.number().finite().nonnegative(),
  eyeContactPercent: z.coerce.number().finite(),
  overallScore: z.coerce.number(),
  contentScore: z.coerce.number(),
  structureScore: z.coerce.number(),
  communicationScore: z.coerce.number(),
  analysis: z.unknown().optional(),
  fillerCount: z.coerce.number().optional(),
  wordsPerMinute: z.coerce.number().optional(),
  isMock: z.boolean().optional().default(false),
  mockSessionId: z.string().nullable().optional(),
  source: z.string().optional().default('question_bank'),
})

export type SaveResponseBody = z.infer<typeof saveResponseBodySchema>

const cvExperienceSchema = z
  .object({
    id: z.string().optional(),
    role: z.string().optional(),
    company: z.string().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    type: z.string().optional(),
    bullets: z.array(z.string()).optional().default([]),
    skills: z.array(z.string()).optional().default([]),
    interviewable: z.boolean().optional(),
  })
  .passthrough()

/** POST /api/generate-cv-questions */
export const generateCvQuestionsBodySchema = z.object({
  cvData: z
    .object({
      name: z.string().optional(),
      university: z.string().nullable().optional(),
      degree: z.string().nullable().optional(),
      graduationYear: z.union([z.string(), z.number()]).nullable().optional(),
      experiences: z.array(cvExperienceSchema).optional().default([]),
      skills: z.array(z.string()).optional(),
    })
    .passthrough(),
  interviewType: z.string().min(1),
  count: z.coerce.number().int().min(1).max(20).optional().default(5),
})

export type GenerateCvQuestionsBody = z.infer<typeof generateCvQuestionsBodySchema>

/** LLM output for /api/generate-cv-questions — validated before returning to client */
export const cvGeneratedQuestionSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
  category: z.string().min(1),
  targetExperienceId: z.string().nullable().optional(),
  targetProjectId: z.string().nullable().optional(),
  targetCompany: z.string().nullable().optional(),
  difficulty: z.string().min(1),
  keyPoints: z.array(z.string()).optional().default([]),
  followUp: z.string().nullable().optional(),
  segue: z.string().nullable().optional(),
  prepTime: z.coerce.number().int().min(5).max(600).optional().default(30),
  answerTime: z.coerce.number().int().min(30).max(900).optional().default(120),
})

export const cvQuestionsArraySchema = z.array(cvGeneratedQuestionSchema).min(1).max(25)

/** POST /api/tts — server truncates to 1000 chars for ElevenLabs */
export const ttsBodySchema = z.object({
  text: z.string().min(1).max(10_000),
  voiceId: z.string().trim().min(1).optional(),
})

/** POST /api/upload-video */
export const uploadVideoBodySchema = z.object({
  responseId: z.string().min(1).max(200),
  contentType: z.string().max(200).optional(),
})

/** POST /api/video-url */
export const videoUrlBodySchema = z.object({
  videoKey: z.string().min(1).max(500),
})
