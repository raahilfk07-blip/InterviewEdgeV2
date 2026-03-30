import { AGENTS, getAgent, type Agent } from '@/lib/agents'
import type { Question } from '@/lib/types'
import { hashToIndex } from '@/lib/hash'
import { pickAgentCategoryCoda, pickAgentOpening } from '@/lib/interviewer-agent-voice'

export { hashToIndex } from '@/lib/hash'

/** Case-style consulting prompts use the case interviewer voice; scoring still uses `getAgent` elsewhere. */
const CASE_VOICE_HINT =
  /case interview|mece|hypothesis|framework|clarifying question|market sizing|problem[- ]?structuring|issue tree/i

export function questionVoiceAgent(question: Question): Agent {
  const base = getAgent(question.type, question.category)
  if (question.type === 'Consulting' && question.category === 'Technical') {
    const caseAgent = AGENTS.find((a) => a.id === 'consulting_case')
    if (caseAgent && CASE_VOICE_HINT.test(question.text)) return caseAgent
  }
  return base
}

function firmPrefix(firm: string | undefined, seed: string): string {
  if (!firm) return ''
  if (hashToIndex(`${seed}:firm`, 4) === 0) return ''
  const lines = [
    `So we are talking ${firm} —`,
    `For ${firm} specifically —`,
    `A ${firm}-shaped question —`,
  ]
  return `${lines[hashToIndex(seed + firm, lines.length)]} `
}

/** Optional rhythm bridge so segue + question do not run together awkwardly. */
function softBridge(seed: string): string {
  const bridges = ['', '', 'So — ', 'Here is the ask — ', 'On that note — ']
  return bridges[hashToIndex(`${seed}:bridge`, bridges.length)]
}

/**
 * Single-question interview: agent-aware opener, firm context, CV segue, question, coaching coda.
 */
export function buildLiveInterviewUtterance(question: Question, agent: Agent): string {
  const seed = `${question.id}:${question.type}:${question.category}:${agent.id}`
  const intro = pickAgentOpening(agent, seed, 'live')
  const prefix = firmPrefix(question.firm, seed)
  const tail = pickAgentCategoryCoda(agent, question.category, seed)
  const segue = question.interviewerSegue?.trim()
  const segueClause = segue ? `${segue} ` : ''
  const bridge = segue ? softBridge(seed) : ''
  return `${intro} ${segueClause}${bridge}${prefix}${question.text} ${tail}`
}

/**
 * Multi-question mock: warm handoffs, same agent voice throughout.
 */
export function buildMockInterviewUtterance(
  question: Question,
  agent: Agent,
  isFirst: boolean,
  questionIndex = 0
): string {
  const seed = `${question.id}:${question.type}:${question.category}:${agent.id}:${isFirst ? 'first' : 'next'}:${questionIndex}`
  const opener = pickAgentOpening(agent, seed, isFirst ? 'mock_first' : 'mock_next')
  const prefix = firmPrefix(question.firm, seed)
  const tail = pickAgentCategoryCoda(agent, question.category, `${seed}:mock`)
  const segue = question.interviewerSegue?.trim()
  const segueClause = segue ? `${segue} ` : ''
  const bridge = segue ? softBridge(seed) : ''
  return `${opener} ${segueClause}${bridge}${prefix}${question.text} ${tail}`
}
