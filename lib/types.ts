export type InterviewType = 'IB' | 'PE' | 'AM' | 'HF' | 'Consulting'
export type QuestionCategory = 'Technical' | 'Behavioural' | 'Fit' | 'Commercial'
export type Difficulty = 'Easy' | 'Medium' | 'Hard'

export interface Question {
  id: string
  type: InterviewType
  category: QuestionCategory
  difficulty: Difficulty
  firm?: string       // e.g. 'Goldman Sachs', 'KKR', 'Citadel'
  text: string
  modelAnswer: string
  keyPoints: string[]
  prepTime: number   // seconds
  answerTime: number // seconds
  tips?: string[]
  /** CV-generated questions only — links back to parsed CV rows */
  targetExperienceId?: string | null
  targetProjectId?: string | null
  targetCompany?: string | null
  /** Optional clause to humanise TTS (introduces the question like a real interviewer) */
  interviewerSegue?: string | null
}

export interface FillerWords {
  [word: string]: number
}

export interface TimestampedFeedback {
  time: number // seconds into answer
  message: string
  type: 'positive' | 'warning' | 'improvement'
}

export interface AnalysisResult {
  contentScore: number       // 0–10
  structureScore: number     // 0–10
  communicationScore: number // 0–10
  overallScore: number       // 0–10
  strengths: string[]
  improvements: string[]
  fillerWords: FillerWords
  fillerCount: number
  wordsPerMinute: number
  keyPointsCovered: string[]
  keyPointsMissed: string[]
  timestampedFeedback: TimestampedFeedback[]
  summary: string
  modelComparison: string
}

/** One iris sample during recording — used for eye-contact % and review visualization */
export interface GazeSample {
  /** Seconds from answer start */
  t: number
  /** Average vertical iris position in eye opening (0 top → 1 bottom); ~0.45 = toward camera */
  avgV: number
  /** Average horizontal (0 left → 1 right of eye box) */
  avgH: number
  /** Normalised head yaw (eyes midpoint vs face box) */
  yaw: number
  /** Instant “camera aligned” from same logic as live badge */
  aligned: boolean
}

export interface SessionResponse {
  id: string
  question: Question
  videoUrl?: string   // object URL — only valid in current session
  transcript: string
  analysis: AnalysisResult
  eyeContactPercent: number
  duration: number    // seconds
  createdAt: string   // ISO string
  /** Per-frame gaze (iris) — optional if tracking unavailable or legacy session */
  gazeTimeline?: GazeSample[]
}
