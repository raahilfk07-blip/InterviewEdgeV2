import type { Agent } from '@/lib/agents'
import type { Question } from '@/lib/types'
import { hashToIndex } from '@/lib/hash'

/** Per-agent spoken lines: live (single-question interview), mock first, mock handoffs. */
export type AgentVoiceBank = {
  live: string[]
  mockFirst: string[]
  mockNext: string[]
}

/** Category-specific coaching codas — each agent gets a distinct angle for their track. */
export type AgentCategoryCoda = Partial<Record<Question['category'], string[]>>

const IB_TECH_LIVE = [
  'Alright — I am not after a textbook. Walk me through this like you would on the desk.',
  'Good. Precision matters here — show me the mechanics, not the buzzwords.',
  'Let us stay tight on the numbers and the linkage between the statements.',
  'Thanks for joining. I want to see how you build this from first principles.',
  'Okay — take your time, but I need to see the full logic, not a headline.',
]

const IB_TECH_CODA: string[] = [
  'Talk me through the steps — I care about the logic, not a memorised definition.',
  'If you sketch the bridge in words, that is fine — just make it complete.',
  'I am listening for how you sanity-check your own answer, not just the formula.',
  'Less jargon, more mechanics — what moves when this assumption changes?',
]

const IB_BEH_LIVE = [
  'I want something real — your role, your actions, not a generic team story.',
  'Good. I have seen polished answers; I am looking for substance and ownership.',
  'Let us keep this concrete — situation, what you personally did, outcome.',
  'Thanks — I will push on detail here because that is where the truth shows up.',
  'Alright — think STAR, but make the action yours in first person.',
]

const IB_BEH_CODA: string[] = [
  'Give me enough detail that I can see what you personally owned.',
  'Quantify the outcome if you can — vague wins do not help me.',
  'If you hedge with “we,” I will ask who actually did what — be ready.',
  'I want the trade-offs you faced, not a rehearsed hero narrative.',
]

const IB_FIT_LIVE = [
  'Straight answer is fine — I have heard every polished pitch already.',
  'I want to understand why this path fits you, not why it sounds good on paper.',
  'Help me see you have done homework on what the job actually looks like day-to-day.',
  'Good — authenticity beats enthusiasm if I have to choose.',
  'Let us skip slogans — tell me what genuinely pulls you toward this seat.',
]

const IB_FIT_CODA: string[] = [
  'Ground it in what you know about the day-to-day, not just the brand.',
  'I am listening for specificity about this firm, not generic “great culture.”',
  'A coherent story beats a list of achievements — connect the dots for me.',
  'If you only know the headline, say so — then tell me what you are doing to learn more.',
]

const IB_COM_LIVE = [
  'Think out loud — I want a view I can poke at, not a Wikipedia paragraph.',
  'Good — market, customer, economics — in whatever order makes sense to you.',
  'Push past the obvious; tell me what most candidates miss on this type of question.',
  'Alright — I am less interested in being right first than in how you test ideas.',
  'Thanks — give me a thesis, then how you would prove or disprove it.',
]

const IB_COM_CODA: string[] = [
  'Where would you look first to stress-test whether this actually holds?',
  'I want tension in your answer — trade-offs, not a one-sided pitch.',
  'Name the assumptions you are making so we can argue them.',
  'Show me how you would size it roughly, even if the data is imperfect.',
]

const PE_TECH_LIVE = [
  'Think like an investor — sources of return, risk, what has to go right.',
  'Good. I want entry, exit, and how you underwrite the downside, not just IRR jargon.',
  'Walk me through how you would actually diligence this, step by step.',
  'Let us stay owner-minded — what would you want to see in the data room?',
  'Okay — precision on value creation beats a slick headline multiple.',
]

const PE_TECH_CODA: string[] = [
  'Separate what you know from what you are assuming — and say both.',
  'I care about how you think about risk and mitigation, not just upside.',
  'If you cite a multiple, tell me what would make it wrong.',
  'Bridge from operations to cash — that is where the story lives.',
]

const PE_BEH_LIVE = [
  'Private equity is small teams and high stakes — show me how you operate under that pressure.',
  'I want examples where you drove outcomes, not where you were in the room.',
  'Good — credibility here is in the specifics: who, what, when, what changed.',
  'Thanks — I will probe ownership — be ready to defend what was actually yours.',
  'Alright — give me something I can verify, not a polished anecdote.',
]

const PE_BEH_CODA: string[] = [
  'STAR is fine, but I am weighting the Action and Result heavily.',
  'Quantify impact where you can — vague “success” does not travel.',
  'Show self-awareness: what you would do differently with hindsight.',
  'I am listening for judgment under uncertainty, not just hustle.',
]

const PE_FIT_LIVE = [
  'Help me see why investing work fits you for the next several years, not just the next offer.',
  'I want honesty about what you like in the day-to-day — sourcing, diligencing, portfolio work.',
  'Good — specificity about why this firm, not why PE as a badge.',
  'Let us skip prestige — tell me what kind of problems you want to own.',
  'Thanks — a coherent narrative beats a list of brand names.',
]

const PE_FIT_CODA: string[] = [
  'Link your past choices to how you would add value on a deal team.',
  'I am listening for curiosity about businesses, not just about compensation.',
  'If you name a firm, tell me what you actually know about how they work.',
  'Show you understand the pace and ambiguity — and that you want it.',
]

const AM_TECH_LIVE = [
  'Think portfolio-first — risk, positioning, what would change your mind.',
  'Good. I want process and discipline, not a hot take dressed as analysis.',
  'Walk me through how you would stress-test this view.',
  'Alright — I am listening for how you separate signal from noise.',
  'Thanks — conviction is fine; show me what evidence you would demand.',
]

const AM_TECH_CODA: string[] = [
  'Be explicit about time horizon and benchmark — those define “good” here.',
  'I want downside scenarios, not just the base case.',
  'If you use a factor, tell me how you would monitor whether it still holds.',
  'Connect macro or sector context to what it means for the position.',
]

const AM_FIT_LIVE = [
  'Help me understand how you think about fiduciary duty and long-term clients.',
  'I want to see why asset management fits your temperament, not just your CV.',
  'Good — tell me what kind of market environments you actually enjoy working in.',
  'Thanks — authenticity beats a rehearsed “passion for markets” line.',
  'Alright — connect your story to how you would behave on a real team.',
]

const AM_FIT_CODA: string[] = [
  'Ground motivation in the craft — research, risk, client impact.',
  'I am listening for how you handle being wrong in public.',
  'Show you understand the day-to-day rhythm, not just the title.',
  'If you name a style or philosophy, be ready to defend it with examples.',
]

const HF_TECH_LIVE = [
  'Think like a risk-taker with guardrails — thesis, downside, what flips you flat.',
  'Good. I want edge and humility — what you know versus what you are betting on.',
  'Walk me through how you size this and what would stop you out intellectually.',
  'Alright — speed and clarity matter — no meandering around the idea.',
  'Thanks — show me the variant view, then how you would prove it wrong.',
]

const HF_TECH_CODA: string[] = [
  'Separate trade idea from risk management — both have to be explicit.',
  'I want scenarios: what breaks this thesis first?',
  'If you cite liquidity or crowding, tell me how you monitor it.',
  'Numbers are good; what would change your mind matters more.',
]

const CONS_CASE_LIVE = [
  'Before you answer — it is fine to ask what you need to clarify.',
  'Good. Structure first — I care about the logic tree, not a data dump.',
  'Think hypothesis-driven — what are you trying to prove or disprove?',
  'Alright — make your assumptions explicit so we can stress them.',
  'Thanks — I will reward a clean framework over a lucky number.',
]

const CONS_CASE_CODA: string[] = [
  'Lay out buckets, then go deep where it matters — do not boil the ocean.',
  'Sanity-check your answer — does it pass a quick order-of-magnitude test?',
  'Tell me what you would do next if you had another ten minutes.',
  'I am listening for prioritisation, not encyclopaedic coverage.',
]

const CONS_FIT_LIVE = [
  'Help me see why consulting work fits how you like to solve problems.',
  'I want honesty about travel, pace, and feedback — this job is not for everyone.',
  'Good — tell me what kind of client problems energise you.',
  'Thanks — specificity about firm and people beats generic “strategy.”',
  'Alright — connect your past teamwork to how you would show up on a study.',
]

const CONS_FIT_CODA: string[] = [
  'I am listening for resilience and coachability, not perfection.',
  'Ground your motivation in problem-solving, not prestige alone.',
  'If you mention an industry interest, say why it pulls you.',
  'Show you understand the apprenticeship model — steep curve, fast feedback.',
]

const CONS_BEH_LIVE = [
  'Give me a real client or team moment — friction, stakes, what you did.',
  'Good — I am assessing how you influence without authority.',
  'Thanks — I want first-person detail on actions, not committee summaries.',
  'Alright — leadership here often looks like making the group smarter.',
  'Let us skip perfection — I want what you learned when it got messy.',
]

const CONS_BEH_CODA: string[] = [
  'Show impact on the client outcome or team dynamic, not just effort.',
  'I want trade-offs — what did you give up to get alignment?',
  'Quantify if you can; if not, be concrete on the before and after.',
  'Self-awareness matters — what would you do differently now?',
]

const CONS_TECH_LIVE = [
  'Stay crisp — I want the concept, then how you would apply it on a project.',
  'Good. Precision beats breadth — show me mastery on the core idea.',
  'Walk me through it stepwise — I may interrupt to test edge cases.',
  'Alright — connect the theory to a situation you have actually seen.',
  'Thanks — I am listening for structured thinking, not memorised slides.',
]

const CONS_TECH_CODA: string[] = [
  'If there are assumptions, name them — then say what breaks them.',
  'I want a practical hook — how would you explain this to a client?',
  'Sanity-check: does your answer scale or only work in a toy example?',
  'Less jargon — more “here is what I would do with it.”',
]

const IB_TECH_MOCK_FIRST = [
  'Thanks for making time — I will start with something technical.',
  'Good to meet you — we will begin with a core finance question.',
  'I appreciate you coming in — first prompt is technical; take your time.',
  'Alright — we will keep this professional. Here is where I want to start.',
  'Nice to meet you — I will open with a technical to set the bar.',
]

const PE_TECH_MOCK_FIRST = [
  'Thanks for making time — we will start with how you think as an investor.',
  'Good to meet you — first question is technical with an ownership lens.',
  'I appreciate you coming in — I will lead with value and returns.',
  'Alright — we will begin with underwriting-style thinking.',
  'Nice to meet you — first up is technical; show me your process.',
]

const IB_BEH_MOCK_FIRST = [
  'Thanks for making time — I will start with a behavioural.',
  'Good to meet you — first question is about a real experience you owned.',
  'I appreciate you coming in — we will begin with something concrete from your past.',
  'Alright — opening with a behavioural; I will probe for detail.',
  'Nice to meet you — I want substance first — here is your prompt.',
]

const IB_FIT_MOCK_FIRST = [
  'Thanks for making time — I will start with a fit question.',
  'Good to meet you — first I want to understand motivation and homework.',
  'I appreciate you coming in — we will begin with why you are here.',
  'Alright — opening with fit — straight answers work best.',
  'Nice to meet you — I will lead with what drives you toward this.',
]

const IB_COM_MOCK_FIRST = [
  'Thanks for making time — I will start with something commercial.',
  'Good to meet you — first question is market and judgment.',
  'I appreciate you coming in — we will begin with a commercial angle.',
  'Alright — opening with a commercial — think out loud.',
  'Nice to meet you — I want a view I can poke at first.',
]

const PE_BEH_MOCK_FIRST = [
  'Thanks for making time — I will start with a behavioural.',
  'Good to meet you — first I want to see how you operate under pressure.',
  'I appreciate you coming in — we will begin with ownership and outcomes.',
  'Alright — opening with a behavioural — specifics matter.',
  'Nice to meet you — I will open with a story-based question.',
]

const PE_FIT_MOCK_FIRST = [
  'Thanks for making time — I will start with a fit question.',
  'Good to meet you — first I want to hear why investing fits you.',
  'I appreciate you coming in — we will begin with motivation and trajectory.',
  'Alright — opening with fit — honesty beats polish.',
  'Nice to meet you — I will lead with what pulls you toward this work.',
]

const AM_TECH_MOCK_FIRST = [
  'Thanks for making time — I will start with something technical.',
  'Good to meet you — first question is about process and judgment.',
  'I appreciate you coming in — we will begin with a markets-style technical.',
  'Alright — opening with a technical — portfolio-aware thinking.',
  'Nice to meet you — I want discipline and evidence from the start.',
]

const AM_FIT_MOCK_FIRST = [
  'Thanks for making time — I will start with a fit question.',
  'Good to meet you — first I want to understand motivation relative to clients.',
  'I appreciate you coming in — we will begin with fit and long-term judgment.',
  'Alright — opening with fit — ground it in the craft.',
  'Nice to meet you — I will lead with why asset management fits you.',
]

const HF_TECH_MOCK_FIRST = [
  'Thanks for making time — I will start with something technical.',
  'Good to meet you — first question is thesis and risk.',
  'I appreciate you coming in — we will begin with an edge and a downside.',
  'Alright — opening with a technical — speed and clarity.',
  'Nice to meet you — I want your variant view first.',
]

const CONS_CASE_MOCK_FIRST = [
  'Thanks for making time — we will start with a case-style prompt.',
  'Good to meet you — first question is structured problem-solving.',
  'I appreciate you coming in — we will begin with a case — clarify if you need to.',
  'Alright — opening with a case — frame before you dive.',
  'Nice to meet you — I will start with something ambiguous on purpose.',
]

const CONS_FIT_MOCK_FIRST = [
  'Thanks for making time — I will start with a fit question.',
  'Good to meet you — first I want leadership and impact.',
  'I appreciate you coming in — we will begin with how you show up.',
  'Alright — opening with fit — specificity wins.',
  'Nice to meet you — I will lead with what drives you in consulting.',
]

const CONS_BEH_MOCK_FIRST = [
  'Thanks for making time — I will start with a behavioural.',
  'Good to meet you — first question is about a real experience.',
  'I appreciate you coming in — we will begin with something concrete.',
  'Alright — opening with a behavioural — I will probe for structure.',
  'Nice to meet you — I want consulting-relevant instincts first.',
]

const CONS_TECH_MOCK_FIRST = [
  'Thanks for making time — I will start with something analytical.',
  'Good to meet you — first question is structured problem decomposition.',
  'I appreciate you coming in — we will begin with consulting-style technicals.',
  'Alright — opening with a technical — MECE beats encyclopaedic.',
  'Nice to meet you — I will start with something you can structure.',
]

const AM_FIT_MOCK_NEXT = [
  'Thanks — next fit question — different angle on clients and long-term judgment.',
  'Good — staying on fit — I want another honest slice of motivation.',
  'Alright — next prompt is still about how you operate in a team and under pressure.',
  'Useful — another fit question — ground it in the investing craft.',
  'Fair — different fit angle — specificity and self-awareness.',
]

// Handoffs — varied by “personality” of track
const IB_MOCK_NEXT = [
  'Good — let us stay in the technical lane with a different cut.',
  'Useful colour — next I want to push on another core concept.',
  'Fair — building on that, here is a related technical.',
  'Clear — shifting to another technical while you are warmed up.',
  'Nice — staying technical; this one tests a different mechanic.',
]

const IB_BEH_MOCK_NEXT = [
  'Thanks — that helps. Next I want a different behavioural angle.',
  'Good — I have enough there. Another experience-based one for you.',
  'Alright — let us move to another situation where you had real ownership.',
  'Useful — next prompt stays behavioural; different stakes.',
  'Fair — following up with another concrete example I can probe.',
]

const IB_FIT_MOCK_NEXT = [
  'Appreciate the honesty — next I want to go deeper on motivation.',
  'Good — let us stay on fit with a different lens.',
  'Thanks — another fit question; I am looking for specificity again.',
  'Clear — shifting to another “why you, why here” angle.',
  'Nice — next one is still about fit — keep it grounded.',
]

const IB_COM_MOCK_NEXT = [
  'Good — different commercial angle; I want a fresh thesis.',
  'Thanks — next one stays commercial; push past the obvious.',
  'Alright — another market-style prompt — think out loud.',
  'Useful — moving to a different commercial setup.',
  'Fair — next question tests how you prioritise in ambiguity.',
]

const PE_MOCK_NEXT = [
  'Good — next one stays in the investing mindset — different angle.',
  'Thanks — building on that, another question with an owner lens.',
  'Clear — I want a different cut at risk and return.',
  'Useful — staying in PE-style thinking for the next prompt.',
  'Fair — next one pushes diligencing or value creation from another side.',
]

const AM_MOCK_NEXT = [
  'Good — next question stays portfolio and process focused.',
  'Thanks — another angle on how you think about risk and positioning.',
  'Alright — different prompt; still about disciplined judgment.',
  'Useful — moving on with another markets-style question.',
  'Fair — next one tests conviction and evidence again.',
]

const HF_MOCK_NEXT = [
  'Good — next one stays sharp — different edge case on the idea.',
  'Thanks — another hedge-fund style prompt — thesis and risk.',
  'Clear — staying fast and precise for the next question.',
  'Useful — different angle on how you size and manage downside.',
  'Fair — next prompt rewards clarity under uncertainty.',
]

const CONS_CASE_MOCK_NEXT = [
  'Good — next case-style prompt — structure before you dive.',
  'Thanks — another structured problem; clarify if you need to.',
  'Alright — shifting to a different case frame.',
  'Useful — next one rewards hypothesis and prioritisation.',
  'Fair — another consulting-style case — keep the logic visible.',
]

const CONS_FIT_MOCK_NEXT = [
  'Thanks — next fit question — different slice of motivation.',
  'Good — staying on fit with another honest prompt.',
  'Alright — another culture and trajectory question.',
  'Useful — next one is still about how you show up on a team.',
  'Fair — different fit angle — specificity wins.',
]

const CONS_BEH_MOCK_NEXT = [
  'Good — next behavioural — different client or team dynamic.',
  'Thanks — another influence and collaboration story.',
  'Alright — next experience prompt — still concrete.',
  'Useful — shifting to another behavioural with different stakes.',
  'Fair — next one — ownership and outcome again.',
]

const CONS_TECH_MOCK_NEXT = [
  'Good — next technical — I may probe on edge cases.',
  'Thanks — another concept — stay crisp and structured.',
  'Alright — different technical — connect to practice if you can.',
  'Useful — next prompt tests depth on a core idea.',
  'Fair — staying technical — precision over breadth.',
]

/** Full banks per agent id — every interview track gets distinct openers and handoffs. */
export const AGENT_VOICE_BANKS: Record<Agent['id'], AgentVoiceBank> = {
  ib_technical: {
    live: IB_TECH_LIVE,
    mockFirst: IB_TECH_MOCK_FIRST,
    mockNext: IB_MOCK_NEXT,
  },
  ib_behavioural: {
    live: IB_BEH_LIVE,
    mockFirst: IB_BEH_MOCK_FIRST,
    mockNext: IB_BEH_MOCK_NEXT,
  },
  ib_fit: {
    live: IB_FIT_LIVE,
    mockFirst: IB_FIT_MOCK_FIRST,
    mockNext: IB_FIT_MOCK_NEXT,
  },
  ib_commercial: {
    live: IB_COM_LIVE,
    mockFirst: IB_COM_MOCK_FIRST,
    mockNext: IB_COM_MOCK_NEXT,
  },
  pe_technical: {
    live: PE_TECH_LIVE,
    mockFirst: PE_TECH_MOCK_FIRST,
    mockNext: PE_MOCK_NEXT,
  },
  pe_behavioural: {
    live: PE_BEH_LIVE,
    mockFirst: PE_BEH_MOCK_FIRST,
    mockNext: PE_MOCK_NEXT,
  },
  pe_fit: {
    live: PE_FIT_LIVE,
    mockFirst: PE_FIT_MOCK_FIRST,
    mockNext: PE_MOCK_NEXT,
  },
  am_technical: {
    live: AM_TECH_LIVE,
    mockFirst: AM_TECH_MOCK_FIRST,
    mockNext: AM_MOCK_NEXT,
  },
  am_fit: {
    live: AM_FIT_LIVE,
    mockFirst: AM_FIT_MOCK_FIRST,
    mockNext: AM_FIT_MOCK_NEXT,
  },
  hf_technical: {
    live: HF_TECH_LIVE,
    mockFirst: HF_TECH_MOCK_FIRST,
    mockNext: HF_MOCK_NEXT,
  },
  consulting_case: {
    live: CONS_CASE_LIVE,
    mockFirst: CONS_CASE_MOCK_FIRST,
    mockNext: CONS_CASE_MOCK_NEXT,
  },
  consulting_fit: {
    live: CONS_FIT_LIVE,
    mockFirst: CONS_FIT_MOCK_FIRST,
    mockNext: CONS_FIT_MOCK_NEXT,
  },
  consulting_behavioural: {
    live: CONS_BEH_LIVE,
    mockFirst: CONS_BEH_MOCK_FIRST,
    mockNext: CONS_BEH_MOCK_NEXT,
  },
  consulting_technical: {
    live: CONS_TECH_LIVE,
    mockFirst: CONS_TECH_MOCK_FIRST,
    mockNext: CONS_TECH_MOCK_NEXT,
  },
}

const AGENT_CATEGORY_CODA: Record<Agent['id'], AgentCategoryCoda> = {
  ib_technical: { Technical: IB_TECH_CODA },
  ib_behavioural: { Behavioural: IB_BEH_CODA },
  ib_fit: { Fit: IB_FIT_CODA },
  ib_commercial: { Commercial: IB_COM_CODA },
  pe_technical: { Technical: PE_TECH_CODA },
  pe_behavioural: { Behavioural: PE_BEH_CODA },
  pe_fit: { Fit: PE_FIT_CODA },
  am_technical: { Technical: AM_TECH_CODA },
  am_fit: { Fit: AM_FIT_CODA },
  hf_technical: { Technical: HF_TECH_CODA },
  consulting_fit: { Fit: CONS_FIT_CODA },
  consulting_behavioural: { Behavioural: CONS_BEH_CODA },
  consulting_technical: { Technical: CONS_TECH_CODA },
}

const FALLBACK_CODA: Record<Question['category'], string[]> = {
  Technical: IB_TECH_CODA,
  Behavioural: IB_BEH_CODA,
  Fit: IB_FIT_CODA,
  Commercial: IB_COM_CODA,
}

export function pickAgentOpening(
  agent: Agent,
  seed: string,
  mode: 'live' | 'mock_first' | 'mock_next'
): string {
  const bank = AGENT_VOICE_BANKS[agent.id]
  if (!bank) return 'Alright — here is your question.'
  const pool =
    mode === 'live'
      ? bank.live
      : mode === 'mock_first'
        ? bank.mockFirst
        : bank.mockNext ?? bank.mockFirst
  return pool[hashToIndex(seed, pool.length)]
}

export function pickAgentCategoryCoda(agent: Agent, category: Question['category'], seed: string): string {
  if (agent.id === 'consulting_case') {
    return CONS_CASE_CODA[hashToIndex(`${seed}:coda`, CONS_CASE_CODA.length)]
  }
  const specific = AGENT_CATEGORY_CODA[agent.id]?.[category]
  const list = specific?.length ? specific : FALLBACK_CODA[category]
  return list[hashToIndex(`${seed}:coda`, list.length)]
}
