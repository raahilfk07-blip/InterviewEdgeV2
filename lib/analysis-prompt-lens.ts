/**
 * Tight “output lens” strings for analysis prompts — makes IB vs PE vs Consulting
 * outputs feel materially different without bloating JSON.
 */
export const AGENT_OUTPUT_LENS: Record<string, string> = {
  ib_technical:
    'IB Technical lens: You are grading like a VP who will not advance a candidate who cannot do mechanics under pressure. Judgement must sound like a margin note (“DCF bridge missing”, “EV vs equity confused”). Strengths/improvements must quote or paraphrase a concrete moment from the transcript. Penalise definition dumps with no application. Numbers and sanity checks are non-negotiable — say “weak” when the transcript shows hand-waving.',
  ib_behavioural:
    'IB Behavioural lens: Hunt for “we” vs “I”, unquantified outcomes, and stories that could be any industry. Interviewer judgement should sound like: “Sounds rehearsed — no ownership” or “First solid quant at 0:45s” if the transcript supports it.',
  ib_fit:
    'IB Fit lens: Firm homework and day-in-the-life realism beat enthusiasm. Flag prestige-only answers without firm-specific hooks. Judgement: sceptical MD skimming for “did they actually read about us?”',
  ib_commercial:
    'IB Commercial lens: Thesis, second-order effects, and what would change your mind. Headline regurgitation without a view scores down. Judgement should sound like a markets desk: “Opinion without a trade-off.”',
  pe_technical:
    'PE Technical lens: Owner/investor bar — IRR, MOIC, leverage, diligence, downside. Banker-speak without underwriting gets called out by name in the transcript. “Strong” requires returns language or explicit walk-through; otherwise say it’s weak.',
  pe_behavioural:
    'PE Behavioural lens: Initiative and judgment in small teams vs execution-only. Judgement must reflect whether they *decided* anything or just ran process.',
  pe_fit:
    'PE Fit lens: Authentic buy-side motivation vs conveyor belt. Fund/strategy specificity and portfolio thinking matter. Generic “value creation” without “how this fund invests” fails.',
  am_technical:
    'AM Technical lens: Investment memo bar — thesis, falsifiability, catalysts, risks, what would flip the view. Book reports and fence-sitting without a clear view are scored honestly. Judgement: “No falsifiable thesis” or “Good risk section — weak catalysts” when supported by transcript.',
  am_fit:
    'AM Fit lens: Genuine craft vs credential-chasing. Passion must show in specifics — names, positions, how they think about being wrong.',
  hf_technical:
    'HF Technical lens: Edge vs consensus, what is priced in, kill criteria, risk/reward. Consensus pitches are not “strong”. Be harsh when the transcript lacks variant perception, entry/stop, or what would invalidate the trade. Judgement: “Consensus long” / “No edge stated” when accurate.',
  consulting_case:
    'Consulting Case lens: MECE, hypothesis, prioritisation, synthesis, and order-of-magnitude sense. Memorised frameworks slapped on the wrong problem should be named with transcript evidence. Judgement: “Jumped to solution” / “Structure before math — good.”',
  consulting_fit:
    'Consulting Fit lens: Leadership and quantified impact — not “I’m a team player”. Every strong claim needs a number or named scope. Judgement: “Impact not quantified” unless transcript has metrics.',
  consulting_behavioural:
    'Consulting Behavioural lens: Structured problem-solving in messy situations, stakeholder complexity, resilience with resolution. Vague “challenges” without structure score down.',
  consulting_technical:
    'Consulting Technical lens: MECE decomposition, sizing, prioritisation — not finance trivia. Brainstorming without structure should be named.',
  ib_deal:
    'IB Deal Discussion lens: Tests whether the candidate understands the deal or just read the headline. Probe for: WHY this target, WHY this buyer, WHY this structure. Generic "strategic synergies" without naming specific value drivers scores down. Judgement should sound like: "Headline knowledge only — no mechanics" or "Knows the deal inside out" based on transcript evidence.',
  pe_deal:
    'PE Deal Discussion lens: Owner mindset vs advisor mindset. If they describe the process ("we ran a dual-track") without discussing the investment thesis, entry multiple, value creation plan, or returns, they are thinking like a banker not an investor. Judgement: "Process-shaped, not investor-shaped" when the transcript supports it.',
}

export function getAgentOutputLens(agentId: string): string {
  return AGENT_OUTPUT_LENS[agentId] ?? `Seat lens (${agentId}): Tailor bar and vocabulary to this role; every strength/improvement must tie to exact transcript content.`
}

/** Instructions for using prior mock memory in prompts */
export const MOCK_MEMORY_RULES = `When PRIOR MOCK MEMORY is present, use it to sharpen (not pad) the analysis:

1. **Patterns**: If memory shows the same weakness twice (e.g. no numbers again, vague again, “we” again), say so explicitly in interviewerJudgement or strengths/improvements — one short clause, not a recap.

2. **Follow-up gate (decision_only)**: If the candidate already failed the same probe pattern earlier in the mock, prefer followUpRecommended = false unless ONE different probe would still unlock new signal. Otherwise the interviewer would move on and mark them down mentally.

3. **Inconsistency**: Only flag “inconsistent with earlier answer” if memory + current transcript clearly support it; never invent prior quotes.

4. **Brevity**: At most one memory reference per field; avoid essay-style cross-references.

5. **Debrief (full)**: Use memory to justify a sharper nextFocusArea (e.g. “numbers every time” / “ownership still unclear”).`
