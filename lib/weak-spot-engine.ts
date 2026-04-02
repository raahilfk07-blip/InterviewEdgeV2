import type { ProgressEntry } from './progress-store'
import type { Question, InterviewType, QuestionCategory } from './types'
import { questions } from './questions'

export interface WeakSpotAnalysis {
  weakestDimension: 'content' | 'structure' | 'communication'
  weakestCategory: QuestionCategory | null
  weakestInterviewType: InterviewType | null
  specificWeaknesses: string[]
  recommendedPlan: DrillPlan
}

export interface DrillPlan {
  title: string
  description: string
  questions: Question[]
  targetImprovement: string
  estimatedTime: string
  focusDimension: 'content' | 'structure' | 'communication' | 'eyeContact' | 'fillers'
}

function avg(arr: number[]): number {
  if (!arr.length) return 0
  return arr.reduce((a, b) => a + b, 0) / arr.length
}

export function analyseWeakSpots(history: ProgressEntry[]): WeakSpotAnalysis | null {
  if (history.length < 2) return null

  const avgContent = avg(history.map((e) => e.contentScore))
  const avgStructure = avg(history.map((e) => e.structureScore))
  const avgCommunication = avg(history.map((e) => e.communicationScore))
  const avgEye = avg(history.map((e) => e.eyeContactPercent))
  const avgFillers = avg(history.map((e) => e.fillerCount))

  // Identify weakest score dimension
  const dims = { content: avgContent, structure: avgStructure, communication: avgCommunication }
  const weakestDimension = (Object.entries(dims).sort(([, a], [, b]) => a - b)[0][0]) as WeakSpotAnalysis['weakestDimension']

  // Identify weakest category
  const byCategory: Record<string, number[]> = {}
  history.forEach((e) => {
    if (!byCategory[e.category]) byCategory[e.category] = []
    byCategory[e.category].push(e.overallScore)
  })
  const catEntries = Object.entries(byCategory).filter(([, scores]) => scores.length >= 2)
  const weakestCategory = catEntries.length
    ? (catEntries.sort(([, a], [, b]) => avg(a) - avg(b))[0][0] as QuestionCategory)
    : null

  // Identify weakest interview type
  const byType: Record<string, number[]> = {}
  history.forEach((e) => {
    if (!byType[e.interviewType]) byType[e.interviewType] = []
    byType[e.interviewType].push(e.overallScore)
  })
  const typeEntries = Object.entries(byType).filter(([, scores]) => scores.length >= 2)
  const weakestInterviewType = typeEntries.length
    ? (typeEntries.sort(([, a], [, b]) => avg(a) - avg(b))[0][0] as InterviewType)
    : null

  // Identify specific weaknesses
  const specificWeaknesses: string[] = []
  if (avgFillers > 6) specificWeaknesses.push(`High filler word usage (avg ${Math.round(avgFillers)} per answer)`)
  if (avgEye < 70)
    specificWeaknesses.push(
      `Lower camera engagement (avg ~${Math.round(avgEye)}% — directional; aim higher on-lens when tracking is reliable)`
    )
  if (avgStructure < 5) specificWeaknesses.push('Weak STAR method / answer structure')
  if (avgContent < 5) specificWeaknesses.push('Content gaps — key points frequently missed')
  if (avgCommunication < 5) specificWeaknesses.push('Clarity and delivery need improvement')
  if (specificWeaknesses.length === 0) specificWeaknesses.push(`${weakestDimension.charAt(0).toUpperCase() + weakestDimension.slice(1)} is your lowest scoring area`)

  const plan = generateDrillPlan(weakestDimension, weakestInterviewType ?? 'IB', {
    avgContent,
    avgStructure,
    avgCommunication,
    avgEye,
    avgFillers,
  })

  return {
    weakestDimension,
    weakestCategory,
    weakestInterviewType,
    specificWeaknesses,
    recommendedPlan: plan,
  }
}

function generateDrillPlan(
  weakness: 'content' | 'structure' | 'communication',
  interviewType: InterviewType,
  avgs: { avgContent: number; avgStructure: number; avgCommunication: number; avgEye: number; avgFillers: number }
): DrillPlan {
  let pool: Question[] = questions.filter((q) => q.type === interviewType)
  if (!pool.length) pool = questions

  let drillQuestions: Question[] = []
  let title = ''
  let description = ''
  let targetImprovement = ''
  let focusDimension: DrillPlan['focusDimension'] = weakness

  if (weakness === 'structure') {
    // Prioritise Behavioural questions for STAR practice
    const behavioural = pool.filter((q) => q.category === 'Behavioural')
    const others = pool.filter((q) => q.category !== 'Behavioural')
    const easy = behavioural.filter((q) => q.difficulty === 'Easy')
    const medium = behavioural.filter((q) => q.difficulty === 'Medium')
    drillQuestions = [
      ...shuffle(easy).slice(0, 2),
      ...shuffle(medium).slice(0, 2),
      ...shuffle(others).slice(0, 1),
    ].slice(0, 5)
    title = 'Structure Bootcamp'
    description = `5 behavioural questions to drill STAR method and structured answers. Each question requires a clear Situation → Task → Action → Result format.`
    targetImprovement = `Aim to raise your structure score from ${avgs.avgStructure.toFixed(1)} to 6.0`
  } else if (weakness === 'content') {
    // Technical questions to strengthen knowledge
    const technical = pool.filter((q) => q.category === 'Technical')
    const fit = pool.filter((q) => q.category === 'Fit')
    const easy = technical.filter((q) => q.difficulty === 'Easy')
    const medium = technical.filter((q) => q.difficulty === 'Medium')
    const hard = technical.filter((q) => q.difficulty === 'Hard')
    drillQuestions = [
      ...shuffle(easy).slice(0, 2),
      ...shuffle(medium).slice(0, 2),
      ...shuffle(hard).slice(0, 1),
    ]
    if (drillQuestions.length < 5) drillQuestions.push(...shuffle(fit).slice(0, 5 - drillQuestions.length))
    drillQuestions = drillQuestions.slice(0, 5)
    title = 'Content Deep Dive'
    description = `5 technical questions to strengthen your content quality. Review the model answers and key points after each attempt.`
    targetImprovement = `Aim to raise your content score from ${avgs.avgContent.toFixed(1)} to 6.5`
  } else {
    // Communication — mix of categories, shorter answer times to practise conciseness
    const mixed = shuffle(pool)
    drillQuestions = mixed
      .slice(0, 5)
      .map((q) => ({ ...q, answerTime: Math.min(q.answerTime, 60) })) // cap at 60s for conciseness drill
    title = 'Communication Sprint'
    description = `5 varied questions with 60-second limits to practise concise, clear delivery. Cut filler words, speak at 130–160 wpm.`
    targetImprovement = `Aim to raise your communication score from ${avgs.avgCommunication.toFixed(1)} to 6.0`
    focusDimension = 'communication'
  }

  if (drillQuestions.length < 5) {
    drillQuestions.push(...shuffle(pool).slice(0, 5 - drillQuestions.length))
    drillQuestions = drillQuestions.slice(0, 5)
  }

  const totalTime = drillQuestions.reduce((sum, q) => sum + q.prepTime + q.answerTime + 15, 0)
  const mins = Math.ceil(totalTime / 60)

  return { title, description, questions: drillQuestions, targetImprovement, estimatedTime: `${mins} minutes`, focusDimension }
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
