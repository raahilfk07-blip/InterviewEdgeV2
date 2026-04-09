#!/usr/bin/env node
/**
 * One-time generation of lib/questions-light.ts
 * Extracts question metadata (no model answers / keyPoints / tips) into a standalone module.
 * Run: npx tsx scripts/generate-questions-light.mjs
 */
import { writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// Dynamic import of the TS sources via tsx
const { questions, INTERVIEW_TYPES } = await import('../lib/questions.ts')
const { FIRMS_BY_TYPE } = await import('../lib/firm-questions.ts')

// Strip heavy fields
const light = questions.map(q => ({
  id: q.id,
  type: q.type,
  category: q.category,
  difficulty: q.difficulty,
  text: q.text,
  prepTime: q.prepTime,
  answerTime: q.answerTime,
  ...(q.firm ? { firm: q.firm } : {}),
}))

// Serialise INTERVIEW_TYPES
const itStr = JSON.stringify(INTERVIEW_TYPES, null, 2)
// Serialise FIRMS_BY_TYPE
const fbStr = JSON.stringify(FIRMS_BY_TYPE, null, 2)
// Serialise light questions (compact: one object per line)
const qlLines = light.map(q => '  ' + JSON.stringify(q) + ',').join('\n')

const output = `// AUTO-GENERATED — do not edit manually.
// Regenerate: npx tsx scripts/generate-questions-light.mjs
import type { InterviewType, QuestionCategory, Difficulty } from './types'

export interface QuestionLight {
  id: string
  type: InterviewType
  category: QuestionCategory
  difficulty: Difficulty
  text: string
  prepTime: number
  answerTime: number
  firm?: string
}

export const INTERVIEW_TYPES: {
  value: InterviewType
  label: string
  description: string
  icon: string
  abbr?: string
}[] = ${itStr} as const satisfies { value: InterviewType }[]

export const FIRMS_BY_TYPE: Record<string, { value: string; label: string; tier: string }[]> = ${fbStr}

export const questionsLight: QuestionLight[] = [
${qlLines}
]

// ─── Light helpers (no model-answer data pulled in) ────────────────────────

export function getRandomQuestionLight(
  type?: InterviewType,
  category?: QuestionCategory,
  difficulty?: Difficulty,
): QuestionLight | undefined {
  let pool: QuestionLight[] = questionsLight
  if (type) pool = pool.filter(q => q.type === type)
  if (category) pool = pool.filter(q => q.category === category)
  if (difficulty) pool = pool.filter(q => q.difficulty === difficulty)
  if (!pool.length) pool = questionsLight
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getCategoriesLight(type: InterviewType): QuestionCategory[] {
  const available = questionsLight.filter(q => q.type === type).map(q => q.category)
  return Array.from(new Set(available))
}

export function getRandomFirmQuestionLight(firm: string): QuestionLight | undefined {
  const pool = questionsLight.filter(q => q.firm === firm)
  if (!pool.length) return undefined
  return pool[Math.floor(Math.random() * pool.length)]
}
`

const outPath = resolve(__dirname, '..', 'lib', 'questions-light.ts')
writeFileSync(outPath, output, 'utf-8')
console.log(`✓ Wrote ${outPath}  (${light.length} questions, ${(output.length / 1024).toFixed(1)} KB)`)
