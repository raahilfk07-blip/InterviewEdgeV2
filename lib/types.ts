export type InterviewType = 'IB' | 'PE' | 'AM' | 'HF' | 'Consulting'
export type QuestionCategory = 'Technical' | 'Behavioural' | 'Fit' | 'Commercial' | 'Case' | 'Deal'
export type Difficulty = 'Easy' | 'Medium' | 'Hard'

/** CV practice: why the interviewer is asking — distinct from bank category */
export type CVQuestionTaxonomy =
  | 'experience_deep_dive'
  | 'ownership_contribution'
  | 'credibility_challenge'
  | 'quantified_impact'
  | 'commercial_judgement'
  | 'technical_project_depth'
  | 'motivation_narrative'
  | 'cv_inconsistency'
  | 'strongest_bullet_stress'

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
  /** CV-only: probe type for UX and coaching */
  cvProbeKind?: CVQuestionTaxonomy
  /** CV-only: one line — why this question is being asked */
  whyAsked?: string | null
  /** CV-only: human label e.g. role @ firm or project title */
  targetLabel?: string | null
  /** CV-only: first-round vs final-style intensity hint */
  roundStyle?: 'first' | 'final' | null
  /** Deal brief context for Deal Discussion questions */
  dealBrief?: {
    target: string
    acquirer: string
    dealSize: string
    announced: string
    sector: string
    rationale: string
    structure: string
    multiplesPaid: string
    keyFacts: string[]
  }
}

export interface FillerWords {
  [word: string]: number
}

export interface TimestampedFeedback {
  time: number // seconds into answer
  message: string
  type: 'positive' | 'warning' | 'improvement'
}

/** Interviewer judgement of the answer (coach/debrief uses other fields) */
export type AnswerClassification =
  | 'answered_directly'
  | 'partial'
  | 'too_vague'
  | 'too_theoretical'
  | 'technically_incomplete'
  | 'lacked_numbers'
  | 'lacked_ownership'
  | 'strong_underdeveloped'
  | 'strong_complete'
  | 'dodged_question'

export type FollowUpMode =
  | 'none'
  | 'clarify'
  | 'challenge'
  | 'quantify'
  | 'deepen'
  | 'evidence'
  | 'reflect'

export interface AnalysisResult {
  contentScore: number       // 0–10
  structureScore: number     // 0–10
  communicationScore: number // 0–10
  overallScore: number       // 0–10
  /** Echo of the scoring agent so feedback feels anchored in a specific interviewer. */
  agentId?: string
  agentName?: string
  agentType?: InterviewType | string
  agentCategory?: QuestionCategory | string
  firmContext?: string | null
  /** Single highest-leverage focus area for the next few practice reps. */
  nextFocusArea?: string
  /** Short, coach-style closing note in the agent’s voice. */
  coachNote?: string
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

  /** Present after full analysis — how the interviewer would read the answer in-room */
  answerClassification?: AnswerClassification | string
  /** One short sentence — interviewer-style judgement, not rubric-speak */
  interviewerJudgement?: string
  /** Whether a follow-up would have been warranted (mock decision step) */
  followUpRecommended?: boolean
  followUpMode?: FollowUpMode | string
  followUpQuestion?: string | null
  /** True if the interviewer would move to the next topic without probing */
  wouldMoveOn?: boolean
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
  /**
   * Legacy binary aligned — kept for charts; mirrors attentionScore ≥ ~0.5 when confidence is good.
   */
  aligned: boolean
  /** 0–1 tracking confidence (face size, yaw, stability) */
  confidence?: number
  /** 0–1 soft attention toward camera — used for weighted scoring */
  attentionScore?: number
}

export type GazeSegmentKind =
  | 'on_camera'
  | 'brief_glance_away'
  | 'sustained_off_camera'
  | 'low_confidence'

export interface GazeSegment {
  startSec: number
  endSec: number
  kind: GazeSegmentKind
}

/** Derived coaching stats — computed client-side from gazeTimeline when present */
export interface GazeTrackingSummary {
  weightedPercent: number | null
  reliableCoverage: number
  meanConfidence: number
  sustainedOffCount: number
  briefGlanceCount: number
  lowConfidenceSpanApproxSec: number
}

export interface SessionResponse {
  id: string
  question: Question
  videoUrl?: string   // object URL — only valid in current session
  /** Cloudflare R2 key when saved while signed in; use with /api/video-url for playback */
  videoKey?: string
  transcript: string
  analysis: AnalysisResult
  /**
   * Camera-attention estimate (0–100). When gaze samples exist, this matches
   * confidence-weighted attention from `computeGazeSessionDerived`; legacy sessions may store a simpler read.
   */
  eyeContactPercent: number
  duration: number    // seconds
  createdAt: string   // ISO string
  /** Per-frame gaze (iris) — optional if tracking unavailable or legacy session */
  gazeTimeline?: GazeSample[]
  /** Optional client-computed summary for feedback (may be omitted in older saves) */
  gazeTrackingSummary?: GazeTrackingSummary
  /** Interpreted gaze segments for review UI (optional; legacy sessions omit) */
  gazeSegments?: GazeSegment[]
}
