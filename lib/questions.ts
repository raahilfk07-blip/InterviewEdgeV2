import type { Question, InterviewType, QuestionCategory, Difficulty } from './types'
import { firmQuestions, FIRMS_BY_TYPE, getFirmQuestions, getAllFirms } from './firm-questions'
export { FIRMS_BY_TYPE, getFirmQuestions, getAllFirms }

export const questions: Question[] = [
  // ─── INVESTMENT BANKING — TECHNICAL ────────────────────────────────────────
  {
    id: 'IB_T_001',
    type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through a DCF analysis step by step.',
    keyPoints: [
      'Project unlevered free cash flows (5–10 years)',
      'Calculate WACC as discount rate',
      'Determine terminal value (Gordon Growth or exit multiple)',
      'Discount all cash flows back to present',
      'Bridge from enterprise value to equity value',
    ],
    modelAnswer: `Start by projecting free cash flows for 5 to 10 years. I'd build revenue projections from market growth and company-specific assumptions, then work down to EBIT, apply taxes to get NOPAT, and add back D&A while subtracting CapEx and changes in working capital. That gives unlevered free cash flow.

Then I'd calculate the discount rate — WACC, which is the weighted average of cost of equity via CAPM and post-tax cost of debt, weighted by market value of each.

For terminal value, I'd typically use an exit multiple — say EV/EBITDA at the final year — because a Gordon Growth assumption of perpetual growth can be hard to justify. I'd cross-check it with a Gordon Growth model.

Finally, I discount everything back using WACC to get enterprise value. To get equity value, I subtract net debt, minority interest, and preferred stock. A good analyst always sense-checks the implied output against comparables — if your DCF says the company is worth 20x EBITDA and the sector trades at 8x, something's wrong in your assumptions.`,
    tips: ['Be clear on the difference between levered and unlevered FCF', 'Mention sensitivity analysis on WACC and terminal growth rate'],
  },
  {
    id: 'IB_T_002',
    type: 'IB', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Walk me through how £10 of depreciation flows through the three financial statements.',
    keyPoints: [
      'Income statement: pre-tax income falls £10, tax saving of ~£3 (30% rate), net income falls £7',
      'Cash flow: net income starts at −£7, add back depreciation +£10, net cash effect +£3',
      'Balance sheet: PP&A −£10, retained earnings −£7, tax liability −£3 — all balances',
    ],
    modelAnswer: `Starting on the income statement: depreciation is a non-cash expense that reduces EBIT by £10. Assuming a 30% tax rate, tax falls by £3, so net income only decreases by £7.

On the cash flow statement, you start with that £7 lower net income, then in operating activities you add back the £10 depreciation — because it's non-cash — giving a net positive cash impact of £3. That £3 is the tax shield on the depreciation.

On the balance sheet: assets fall by £10 as PP&E depreciates. On the liabilities and equity side, retained earnings fall by £7 and tax payable falls by £3 — so the balance sheet balances: minus £10 on assets equals minus £7 minus £3 on the other side.

The key insight is that depreciation creates a real cash benefit via the tax shield. That's why CapEx-heavy businesses with high depreciation can have lower effective tax rates.`,
    tips: ['This is one of the most common technical questions — have it completely memorised', 'Always mention the tax shield'],
  },
  {
    id: 'IB_T_003',
    type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is WACC and how do you calculate it?',
    keyPoints: [
      'WACC = (E/V) × Ke + (D/V) × Kd × (1−t)',
      'Cost of equity via CAPM: Rf + β × ERP',
      'Use market values not book values for weights',
      'Debt cheaper than equity due to tax deductibility',
      'Represents minimum required return to satisfy all capital providers',
    ],
    modelAnswer: `WACC stands for Weighted Average Cost of Capital. It represents the minimum return a company must earn to satisfy both its equity holders and debt holders.

The formula is: WACC equals the equity weight times cost of equity, plus the debt weight times cost of debt times one minus the tax rate. The weights are calculated using market values, not book values — that's an important distinction.

For cost of equity, I'd use CAPM: risk-free rate plus beta times the equity risk premium. In the UK, that's typically the 10-year gilt yield for the risk-free rate, and around 5–6% for the equity risk premium.

For cost of debt, you'd use the yield on the company's existing bonds or a synthetic rating approach. The key reason debt is cheaper than equity is the tax shield — interest is tax-deductible, so the effective cost is Kd times one minus the tax rate.

A higher WACC makes DCF values lower — so when interest rates rise, company valuations tend to fall, which is exactly what we've seen in recent years.`,
    tips: ['Interviewers often follow up asking what happens to WACC if you add more debt'],
  },
  {
    id: 'IB_T_004',
    type: 'IB', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 75,
    text: 'What is the difference between Enterprise Value and Equity Value?',
    keyPoints: [
      'EV = Equity Value + Net Debt + Minority Interest + Preferred Stock',
      'EV = total cost to acquire entire business, debt-free',
      'Equity Value = what equity holders own = EV − net debt',
      'EV multiples (EV/EBITDA) for capital structure comparisons',
      'Equity multiples (P/E) for equity investor perspective',
    ],
    modelAnswer: `Enterprise value represents the total value of a business, irrespective of capital structure — it's what you'd theoretically pay to buy the entire company and eliminate all its debt. Enterprise value equals equity value plus net debt — that's debt minus cash — plus any minority interest and preferred stock.

Equity value is what the equity holders own. You get there from enterprise value by subtracting net debt. If a company has £500m of EV, £100m of debt, and £20m of cash, equity value is £420m.

The distinction matters enormously for comparables analysis. EV multiples like EV/EBITDA remove the distortion of capital structure differences — so you can compare a heavily levered company with a net cash one. P/E, which is an equity multiple, gets distorted by leverage because interest expense affects earnings.

A common trap is forgetting to add minority interest to EV. If a company consolidates a subsidiary it doesn't fully own, that subsidiary's EBITDA is in the denominator, so the minority interest must be in the numerator of EV.`,
    tips: ['Know the full bridge: EV to equity value and back'],
  },
  {
    id: 'IB_T_005',
    type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through an LBO model and what drives returns.',
    keyPoints: [
      'Buy company using ~60–70% debt, 30–40% equity',
      'Three return drivers: EBITDA growth, multiple expansion, debt paydown',
      'IRR vs MOIC — understand both',
      'Typical targets: 20%+ IRR, 2–3x MOIC over 3–5 years',
      'Leverage amplifies returns in upside, amplifies losses in downside',
    ],
    modelAnswer: `An LBO model works like this: a PE firm buys a company using a mix of equity — typically 30–40% — and debt, the rest. The debt is secured against the company's cash flows and assets.

During the hold period, two things happen: the company generates free cash flow which pays down debt, and — if the thesis is right — EBITDA grows. At exit, typically 3–5 years later, the PE firm sells the company, hopefully at a similar or higher multiple.

Returns are driven by three levers. First, EBITDA growth — if EBITDA doubles, enterprise value doubles at the same exit multiple. Second, multiple expansion — buying at 7x and selling at 9x creates significant equity value. Third, debt paydown — each pound of debt repaid with cash flow flows directly to equity holders.

The reason leverage amplifies returns is straightforward: you're putting in £30 of equity to control a £100 asset. If the asset value increases to £120, your equity has gone from £30 to £50 — a 67% return on equity, not just 20%.

PE firms typically target 20%+ IRR and 2–3x money, with IRR being more important for LP capital that has an opportunity cost.`,
    tips: ['Be ready to discuss what breaks an LBO — what makes the deal fail'],
  },
  {
    id: 'IB_T_006',
    type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'When would you use EV/EBITDA versus P/E as a valuation multiple?',
    keyPoints: [
      'EV/EBITDA: removes capital structure and D&A policy differences',
      'P/E: distorted by leverage and accounting choices',
      'EV/EBITDA preferred for M&A comps, cross-capital-structure comparisons',
      'P/E useful for same-sector comparisons, financial institutions',
      'Financials (banks, insurance): use P/BV, P/TBV instead',
    ],
    modelAnswer: `EV/EBITDA and P/E each have their place, and the choice depends on what you're trying to compare.

EV/EBITDA is generally more useful for M&A and cross-company comparisons because it removes two distortions. First, it's pre-capital-structure — a company with lots of debt has lower earnings but the same EBITDA, so P/E would make it look cheap on an apples-to-apples basis. Second, it's pre-depreciation — two companies with identical assets but different D&A policies would have different EBIT and earnings, but the same EBITDA.

P/E is better when you're comparing companies in the same sector with similar capital structures, or when a sector norm is well established, like retail trading at 15x earnings. It's also easier to communicate to clients. That said, P/E can be manipulated by aggressive accounting, one-time items, and share buybacks.

For financial institutions — banks, insurance — neither works well. Banks use debt as an input to their business, so EV/EBITDA doesn't make conceptual sense. P/E matters, but P/Book or Price-to-Tangible-Book is the primary valuation lens.`,
    tips: ['Know the sector-specific multiples: REITs use FFO, mining uses EV/EBITDA ex-royalties, tech often EV/Revenue'],
  },
  {
    id: 'IB_T_007',
    type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What makes a company a good LBO candidate?',
    keyPoints: [
      'Stable, predictable free cash flows to service debt',
      'Defensible market position / limited downside risk',
      'Low existing leverage (room to add debt)',
      'Clear exit path: strategic buyers, IPO, or larger PE',
      'Management team aligned and willing to roll equity',
      'Identifiable operational improvement opportunities',
    ],
    modelAnswer: `A good LBO candidate needs to tick several boxes. The most important is stable, predictable free cash flow — the company has to be able to service significant debt through different parts of the economic cycle. That means businesses with recurring revenue, long-term contracts, or non-discretionary spending: think business services, healthcare services, or infrastructure software.

Second, the company needs a defensible competitive position. You don't want to be five years into an LBO when a new entrant commoditises the market.

Third, low existing leverage — if the company's already at 5x net debt to EBITDA, there's no room to put on the incremental debt the LBO structure requires.

Fourth, a clear exit path. PE needs to sell. That means identifiable strategic buyers in the sector, or a realistic route to IPO when the company is large enough.

Finally, there needs to be an operational improvement thesis — PE firms don't just want financial engineering. They want to buy something, professionalise it, grow it, and sell it for more. That could be pricing power, add-on acquisitions, geographic expansion, or margin improvement.

Classic examples of good LBO targets: business process outsourcing firms, niche healthcare services, vertically integrated software.`,
    tips: ['Be ready with a current live example of a company you think is a good LBO candidate'],
  },
  {
    id: 'IB_T_008',
    type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'Why might a company choose to issue debt rather than equity?',
    keyPoints: [
      'Tax shield: interest is tax-deductible, dividends are not',
      'No dilution to existing shareholders',
      'Debt is cheaper than equity (lower risk, so lower required return)',
      'Signal of management confidence in future cash flows',
      'Downside: financial risk, covenants, must repay principal',
    ],
    modelAnswer: `There are several strong reasons a company might prefer debt over equity.

The most important is the tax shield. Interest payments are tax-deductible, so the effective cost of debt is the coupon rate multiplied by one minus the tax rate. Dividends have no such benefit. This is the core of Modigliani-Miller's capital structure theory — debt creates real value via the tax shield.

Second, issuing equity dilutes existing shareholders. Management teams and founders with significant holdings generally prefer to avoid dilution unless they genuinely think the stock is overvalued.

Third, debt is simply cheaper — lenders accept a lower return than equity investors because they're higher in the capital structure and have contractual claims.

That said, there are constraints. Too much debt increases financial risk — if cash flows disappoint, you can't service the debt. Covenants restrict management's flexibility. And at the extreme, over-leverage leads to distress, which destroys value through management distraction, customer loss, and potential bankruptcy.

The optimal capital structure, per trade-off theory, is where the marginal benefit of the tax shield equals the marginal cost of financial distress.`,
    tips: ['Know the Modigliani-Miller theorem — interviewers at top banks will ask about it'],
  },
  {
    id: 'IB_T_009',
    type: 'IB', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What are synergies in an M&A deal, and how do you value them?',
    keyPoints: [
      'Revenue synergies: cross-selling, new markets, pricing power',
      'Cost synergies: headcount, procurement, facilities — more certain',
      'Revenue synergies harder to achieve — discount more heavily',
      'Synergies typically valued at DCF or an EBITDA multiple',
      'Must justify the premium paid over standalone value',
    ],
    modelAnswer: `Synergies are the incremental value created by combining two businesses that wouldn't exist independently.

They come in two flavours. Cost synergies are the more reliable: eliminating duplicate headcount, shared procurement scale, consolidating facilities. These are reasonably quantifiable and tend to materialise within 12–24 months. Revenue synergies are trickier — cross-selling each other's products to existing customer bases, entering new geographies, or pricing power from reduced competition. They take longer, are harder to execute, and often disappoint.

In valuation, a rule of thumb is to discount revenue synergies by around 50% for achievability risk, and cost synergies by 25%. Then you DCF those synergy cash flows, or apply a multiple.

The critical question in any M&A deal is: are these synergies worth the premium? In most deals, the acquirer pays 20–40% over the unaffected share price. Synergies have to be large enough to justify that premium, otherwise you've just transferred value from the acquirer's shareholders to the target's.

That's why studies consistently show most acquisitions destroy acquirer shareholder value — synergy estimates are too optimistic.`,
    tips: ['Bankers need to justify the premium paid — synergies is how you do it'],
  },
  {
    id: 'IB_T_010',
    type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 75,
    text: 'How does leverage affect equity returns and what happens in a downside scenario?',
    keyPoints: [
      'Leverage amplifies equity returns (up and down)',
      'Example: 5x levered asset, equity = 20% of structure',
      '20% asset appreciation = 100% equity return',
      'Downside: 20% asset decline can wipe out equity entirely',
      'Debt service must be maintained regardless of trading — cash flow protection key',
    ],
    modelAnswer: `Leverage is a double-edged sword. Let me walk through the maths.

Imagine you buy a £100 asset with £80 of debt and £20 of equity — 5x leverage. If the asset appreciates 20% to £120, the debt is still £80, so equity is now £40. You've doubled your money — a 100% return on the £20 equity — from only a 20% increase in the underlying asset.

That's the upside. The downside is symmetric. If the asset falls 20% to £80, the debt is still £80, equity is zero. You've been wiped out.

In a real LBO, the key risk is cash flow. The company must generate enough free cash flow to service its debt interest. If trading deteriorates — say revenue falls 15% in a recession — EBITDA might fall below the debt service threshold. That triggers a covenant breach, which gives lenders control. In an extreme case, the business goes into administration.

Good PE firms model downside scenarios at entry: what does EBITDA have to fall to before debt service is impaired? They typically require at least 30–40% headroom. They also include covenant headroom in term sheets to avoid technical breaches during temporary dips.`,
    tips: ['Know Altman Z-score and interest coverage ratios for technical follow-ups'],
  },

  // ─── INVESTMENT BANKING — BEHAVIOURAL ─────────────────────────────────────
  {
    id: 'IB_B_001',
    type: 'IB', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Why investment banking? Why not go directly into PE or a hedge fund?',
    keyPoints: [
      'Breadth of deal exposure across sectors',
      'Technical foundation in financial modelling and valuation',
      'Access to senior client relationships and deal-flow insight',
      'Strong exit opportunities after developing two-year foundation',
      'Specific rationale tied to personal experience',
    ],
    modelAnswer: `I want to do investment banking because it provides the broadest possible exposure to transactions at the earliest stage in my career. IB is where you develop the technical foundations — financial modelling, M&A process, capital markets mechanics — that underpin everything that comes after. Whether I end up in PE, a hedge fund, or corporate development, the skills I build in IB are non-negotiable.

Beyond the technical side, I'm genuinely excited about the client advisory aspect. You're sitting across from a CFO or board discussing whether to sell the company, do a transformational acquisition, or access debt markets — those are consequential decisions and I want to be in that room.

As for why not go straight to PE: I've seen enough in my Graphite internship to know that the best PE investors are the ones who cut their teeth originating and executing transactions first. PE at the junior end is about analysing deals, and a few years in banking makes you significantly better at that.

I'm also specifically drawn to this bank's [sector] practice because of deals like [specific recent transaction] — the quality of work here is something I want to be part of.`,
    tips: ['Always tie back to specific experience — your Graphite and Tatsu background is relevant here'],
  },
  {
    id: 'IB_B_002',
    type: 'IB', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Tell me about a deal you have been following closely. What is your view on it?',
    keyPoints: [
      'Deal name, acquirer, target, transaction value',
      'Strategic rationale — why are they doing this?',
      'Valuation / multiple paid',
      'Key risks to the deal',
      'Your personal view: good deal or not, and why',
    ],
    modelAnswer: `I've been closely following [specific recent deal — e.g. "Synopsys's $35bn acquisition of Ansys"]. Let me walk through it.

Synopsys is a leading EDA software company and Ansys is the dominant player in simulation software. Together they'd create what could become the essential toolchain for semiconductor and hardware engineering — design, verify, simulate, all in one platform.

Strategically, this is about owning the entire engineering workflow as chips get more complex. The AI hardware boom is driving massive R&D investment, and both companies are right in the path of that spending.

On valuation, Synopsys paid roughly 35x forward EBITDA, which is high in absolute terms but reflects Ansys's sticky recurring revenues and dominant market position. Regulatory risk was the key overhang — both companies have overlapping EDA-adjacent products — and indeed it's faced antitrust scrutiny.

My view is that the strategic logic is compelling but execution risk is real. Integrating two large software businesses with different cultures and go-to-market motions is difficult. The premium paid means synergies have to materialise. If they can cross-sell effectively and avoid customer disruption, this will look like a good deal in five years.`,
    tips: ['Pick a deal from the last 6 months — shows you stay current. Know the numbers precisely.'],
  },
  {
    id: 'IB_B_003',
    type: 'IB', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about yourself and why you are a good fit for this role.',
    keyPoints: [
      'Academic foundation relevant to the role',
      'Relevant internship/work experience that builds the narrative',
      'Key skill: financial analysis, attention to detail, work ethic',
      'Clear, confident "why now, why this bank"',
      'Keep it to 60–90 seconds, not a CV recitation',
    ],
    modelAnswer: `I'm a Mathematics and Finance student with a particular interest in how capital markets and transactions shape businesses.

I've been deliberate about building experience across the deal spectrum. My PE internship at Graphite Capital exposed me to how buyout firms think about value creation and deal selection. At Goodwin Procter on the M&A law side, I got a different lens — how transactions are structured, negotiated, and documented. And this summer I'm starting at Tatsu Partners in debt advisory, which will give me a creditor's perspective on structuring.

What ties these together is that each experience has made me a sharper analyst and a more rounded thinker about capital allocation. I've built financial models, contributed to deal memos, and seen transactions from multiple angles.

I want to be at this bank specifically because [specific reason] — and I think the structured finance work this team has done on [sector/deal] is exactly the type of complex transaction I want to learn from.

I'm hardworking, technically strong, and genuinely interested in the work — not just the title.`,
    tips: ['Your narrative is strong — PE + M&A law + debt advisory is a compelling story. Own it.'],
  },
  {
    id: 'IB_B_004',
    type: 'IB', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Describe a time you worked under significant pressure and how you handled it.',
    keyPoints: [
      'STAR: Situation, Task, Action, Result',
      'High-stakes, time-pressured scenario',
      'Show: prioritisation, calm execution, outcome delivered',
      'Reflect briefly: what did you learn?',
    ],
    modelAnswer: `During my PE internship at Graphite, I was tasked with preparing a detailed sector analysis and initial screening memo for a potential acquisition target — with a deadline that got pulled forward by 48 hours because the partner wanted to present it to the investment committee earlier than expected.

The task involved building a comparables model, pulling together key operational metrics, and writing a coherent investment narrative — work that would normally take four to five days, compressed into two evenings.

My approach was to immediately triage: what was critical for the IC decision versus nice-to-have? I focused first on the valuation benchmarks and deal rationale, which were the core of the decision, and flagged clearly what was preliminary work that would need further diligence if we progressed.

I worked late both evenings, checked my assumptions with the analyst above me to catch errors under time pressure, and delivered the memo on time. The partner presented it, and the company was shortlisted for further diligence.

What I took away was that under pressure, clarity of prioritisation matters more than perfect completeness. Knowing what to cut — and communicating that clearly — is a skill in itself.`,
    tips: ['STAR format is essential — interviewers are mentally scoring you against the four stages'],
  },
  {
    id: 'IB_B_005',
    type: 'IB', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Where do you see yourself in five years?',
    keyPoints: [
      'Show ambition without arrogance',
      "Acknowledge you're here to learn first",
      'Honest about potential paths (stay in banking or move to PE/HF)',
      'Frame it around skill development, not status',
    ],
    modelAnswer: `Honestly, I'm more focused on the next two years than five — I want to use this role to develop the strongest possible technical and analytical foundation. Understanding how transactions actually work from execution to close, building credibility with clients, and developing good judgement around valuation and deal structuring.

After a few years, I'd reassess. Some of the best bankers stay because they love the advisory work and deal-flow — that's a legitimate path I'd genuinely consider. Others move to the buy-side in PE or a hedge fund to apply that analytical capability to portfolio decisions. I'm open to both.

What I'm sure about is that I want to be someone who is genuinely excellent at what they do, not just going through the motions. Five years from now, I want to be working on complex transactions and having earned the trust of people above me. The exact title or firm matters less than whether I've become really good at this.`,
    tips: ['Never say "I want to go to PE in two years" — even if true, it signals you see this as a stepping stone'],
  },
  {
    id: 'IB_B_006',
    type: 'IB', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What questions do you have for me?',
    keyPoints: [
      'Show genuine intellectual curiosity',
      'Ask about the interviewer\'s experience and career path',
      'Ask about the team\'s current deal flow or sector focus',
      'Avoid asking about salary, hours, or promotion timelines',
    ],
    modelAnswer: `I have a few questions — and I'm genuinely curious, not just going through a checklist.

Firstly, I'd love to hear about your own path into banking and what's kept you here. You came in as an analyst — what made you decide to stay rather than going to the buy-side?

Secondly, in terms of the team's current focus: where are you seeing the most interesting deal activity right now? I've noticed a lot of infrastructure and energy transition M&A lately — is that flowing through to your deal pipeline?

And finally, for someone joining as an analyst, what separates the analysts who really excel in their first year from those who find it harder? What would your advice be for making the most of the first six months?`,
    tips: ['Questions show you\'ve done your homework — reference specific sectors or deals the bank has worked on'],
  },

  // ─── PRIVATE EQUITY — TECHNICAL ────────────────────────────────────────────
  {
    id: 'PE_T_001',
    type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What returns does a PE fund target, and what is the difference between IRR and MOIC?',
    keyPoints: [
      'MOIC = exit proceeds / invested capital (time-agnostic)',
      'IRR = annualized rate of return (time-sensitive)',
      'PE typically targets 20%+ IRR and 2–3x MOIC over 3–5 year hold',
      '2x in 2 years ≈ 41% IRR vs 2x in 5 years ≈ 15% IRR',
      'LPs care about IRR (capital has opportunity cost); GPs market with MOIC',
    ],
    modelAnswer: `PE funds typically target 20–25% net IRR and 2 to 3 times money over a 3 to 5 year hold period. The specific target varies by strategy — buyout funds have different expectations to growth equity or venture.

IRR and MOIC measure return very differently. MOIC — multiple on invested capital — is simply exit proceeds divided by what you put in. It's intuitive and time-agnostic. A 3x MOIC means you tripled your money, full stop. MOIC is great for comparing absolute return.

IRR is the annualised rate of return and is highly sensitive to timing. A 2x MOIC over two years is roughly a 41% IRR. The same 2x MOIC over five years is only around 15%. So a deal that looks identical by MOIC can look very different by IRR depending on hold period.

In practice, LPs care more about IRR because their capital has an opportunity cost — if it's tied up for seven years rather than four, they miss other investment opportunities. Fund managers often prefer to promote MOIC because it's simpler and doesn't penalise longer holds.

The tension between the two metrics means PE funds sometimes feel pressure to sell assets earlier to improve IRR at the expense of MOIC — a key governance consideration.`,
    tips: ['Know the maths: 2x in N years, what IRR? Can derive from (1+r)^N = 2'],
  },
  {
    id: 'PE_T_002',
    type: 'PE', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through how PE creates value in a portfolio company after acquisition.',
    keyPoints: [
      'Three levers: operational improvement, financial engineering, multiple expansion',
      'Operational: revenue growth, margin expansion, working capital improvement',
      'Financial: leverage, dividend recaps, tax structuring',
      'Multiple expansion: buy cheap, professionalise, sell at premium',
      '100-day plan, KPIs, board engagement, add-on acquisitions',
    ],
    modelAnswer: `PE value creation comes from three broad levers — operational improvement, financial engineering, and multiple expansion.

The most sustainable lever is operational improvement. A PE firm will go in with a 100-day plan: identify quick wins, align management incentives with performance targets, professionalise the reporting and KPI framework. Over the hold period, this means driving revenue growth through better sales processes or geographic expansion, improving margins through procurement savings or headcount efficiency, and working capital management to convert more earnings to cash.

Financial engineering is the second lever. Leverage itself amplifies equity returns as I described. But there are also more sophisticated tools: dividend recapitalisations where you take cash out of the business after paying down debt; tax structuring to reduce the effective rate; and optimising the debt stack to use cheaper senior facilities rather than expensive mezzanine.

Multiple expansion is the most unpredictable — you can't guarantee you'll sell at a higher multiple than you bought. But a professionalised business with better governance, a cleaner story, and a larger scale often commands a premium at exit versus entry, especially if you've used add-on acquisitions to build a platform.

The best PE investments stack all three levers. Entry discipline — buying at the right price — sets up the return. Operational execution delivers it.`,
    tips: ['Have a specific portco example in mind — even a public case study from a firm like Graphite'],
  },
  {
    id: 'PE_T_003',
    type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is a PIK note and when would a PE firm use one?',
    keyPoints: [
      'PIK = Payment-in-Kind: interest accrues as additional principal, not cash',
      'Used when company has limited near-term free cash flow',
      'Compounding: principal grows over time (expensive, used sparingly)',
      'Typically mezzanine or vendor debt layer',
      'PE uses to bridge gap between senior debt capacity and equity',
    ],
    modelAnswer: `A PIK note — Payment-in-Kind — is a debt instrument where the interest isn't paid in cash. Instead, it accrues and is added to the principal balance. So if you have a £10m PIK note at 12%, after year one you owe £11.2m, and interest in year two is charged on that higher balance. It compounds.

PE firms use PIK notes when the acquisition target doesn't have enough near-term free cash flow to service all the debt in cash. The PIK instrument lets you put in more leverage than the cash flows would support on a cash-pay basis, which can increase equity returns.

Typically, PIK sits in the mezzanine layer — behind senior debt, before equity. Vendor loans are sometimes structured as PIK when a seller is willing to defer their proceeds.

The downside is significant. The compounding effect means total debt grows rapidly, which increases financial risk. If the operational thesis doesn't play out and you haven't deleveraged by exit, you might have more debt than when you started despite several years of holding. That's why PIK is used selectively and is typically associated with higher-risk, higher-leverage transactions or special situations.`,
    tips: ['Follow-up: how does PIK affect the MOIC calculation? (It doesn\'t directly — it\'s part of the debt stack)'],
  },
  {
    id: 'PE_T_004',
    type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is the difference between a primary buyout, secondary buyout, and add-on acquisition?',
    keyPoints: [
      'Primary: buying from a founder/corporate/family owner for first time',
      'Secondary: PE firm buying from another PE firm',
      'Add-on: existing portco acquires smaller business',
      'Secondary typically commands less premium but less operational upside',
      'Add-on builds platform scale, often at lower multiples than platforms',
    ],
    modelAnswer: `A primary buyout is the acquisition of a business from its original owner — a founder, a family, or a corporate divesting a non-core division. These often have significant operational improvement runway because the business hasn't been under PE ownership before: reporting is less sophisticated, procurement isn't optimised, management incentives may not be aligned.

A secondary buyout is where a PE firm acquires a business from another PE firm. The target has already been professionalised — often the low-hanging fruit is gone. The buy argument is usually about a different value creation thesis or that the first PE firm was the wrong fit. Secondaries typically trade at tighter multiples and are more competitively bid.

An add-on acquisition is different — it's an existing portfolio company acquiring a smaller business to build scale. The add-on might be a regional competitor, a product line extension, or a talent acquisition. The strategic logic is platform building: a larger business at exit typically commands a higher multiple and attracts more interest from strategic buyers. Add-ons are also often priced at lower multiples than the platform itself, creating immediate value accretion.

The interplay of these is what makes PE so dynamic — a good mid-market buyout strategy often involves a primary platform, several add-ons, and an eventual secondary or strategic exit.`,
    tips: ['Graphite would have done multiple secondaries — good to reference if asked'],
  },
  {
    id: 'PE_T_005',
    type: 'PE', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Pitch me a company you would want to acquire as a PE investment.',
    keyPoints: [
      'Thesis: why this company, why now, why PE',
      'Business quality: moat, cash flow profile, market position',
      'Value creation levers: what you would do to grow it',
      'Entry multiple and return scenario',
      'Key risks and mitigants',
    ],
    modelAnswer: `I'd pitch [specific company — e.g. a niche healthcare services or business services firm]. Let me walk through the thesis.

The business is a [describe business — e.g. UK-based provider of occupational health services]. It operates in a structurally growing market — increasing regulatory requirements around workplace health are driving demand, and it's relatively non-cyclical because employers must provide these services regardless of economic conditions.

Competitively, it has a strong regional network that would take years and significant capital to replicate. Clients tend to be long-term contracts with NHS, local authorities, and large employers.

From a PE perspective, the current owners are a founding family who have grown it well but haven't professionalised the platform. There's scope to improve the tech infrastructure, consolidate the fragmented market through add-on acquisitions of smaller regional players, and improve gross margins through better procurement and process standardisation.

At entry, I'd expect to pay around 10–11x EBITDA. With organic EBITDA growth of 12–15% per year and 2–3 bolt-on acquisitions, I'd project exiting at 12–13x in 4–5 years with materially higher EBITDA — delivering a 2.5–3x MOIC and around 22–25% IRR.

The key risks are integration complexity of add-ons and sensitivity to NHS procurement decisions. I'd mitigate those with experienced management and a disciplined acquisition framework.`,
    tips: ['Have a real company in mind before any PE interview — ideally in a sector you know from experience'],
  },

  // ─── PRIVATE EQUITY — BEHAVIOURAL ─────────────────────────────────────────
  {
    id: 'PE_B_001',
    type: 'PE', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 75,
    text: 'Why PE over IB? Why not stay in banking long-term?',
    keyPoints: [
      'Ownership of investment decisions, not just execution',
      'Longer-term value creation vs transactional mindset',
      'Principal investing — skin in the game',
      'Operational engagement with portfolio companies',
      'Tie back to personal experience or observation',
    ],
    modelAnswer: `Both are excellent careers, but they're fundamentally different in how you add value.

In banking, you're an advisor — you execute transactions brilliantly and provide counsel, but at the end of the day, the decision is the client's. In PE, you own the decision. You're deploying capital and you live with the outcome for 3–5 years. That level of accountability is something I find genuinely compelling.

I also think PE suits me because I'm more interested in the long-term value creation story than the transactional nature of banking. Working with a management team over multiple years to build something — professionalising reporting, executing add-ons, driving EBITDA growth — is more aligned with what I want to do than being on to the next transaction.

My experience at Graphite reinforced this. Sitting in on IC discussions, seeing how partners evaluated businesses, the rigour of the investment process — it struck me as exactly the kind of thinking I want to develop. And the fact that carried interest aligns your incentives with the success of your investments is a model I respect.

I also recognise that the best PE investors almost always come from banking. The two years in IB are where you develop the technical foundation. So in my mind, banking is the path to PE, not an alternative to it.`,
    tips: ['If interviewing at Graphite or similar, reference your actual experience there'],
  },
  {
    id: 'PE_B_002',
    type: 'PE', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a situation where you disagreed with a decision and how you handled it.',
    keyPoints: [
      'Show intellectual independence without arrogance',
      'Demonstrate you can challenge respectfully and constructively',
      'Evidence-based disagreement (data, not opinion)',
      'Accept outcome gracefully if overruled',
      'Focus on the process, not the personal conflict',
    ],
    modelAnswer: `During my PE internship, I was working on the initial screening of a potential acquisition — a business services company. My analysis suggested the revenue growth was largely a function of one-time contract wins rather than underlying organic growth, and that normalised growth would be materially lower than the headline figure.

The senior analyst disagreed — he felt management's explanation was credible and that the contracts would sustain. I was relatively junior, but I felt the concern was material enough to raise.

I put together a concise slide showing the revenue bridge — stripping out the one-time items and showing what organic growth had been over three years. I shared it with the analyst, not to contradict him directly, but to say "here's how I'm thinking about it — what am I missing?"

He looked at it and acknowledged that the decomposition raised a fair point. We ended up adding a sensitivity scenario in the deal memo that stress-tested the lower growth case, which the partner actually said was one of the more useful parts of the preliminary analysis.

The disagreement was resolved constructively because I focused on the analysis rather than being right. I also learnt that data-driven pushback at any level of seniority is welcome if it's well-reasoned and delivered professionally.`,
    tips: ['PE interviews look for intellectual independence — being a "yes person" is a red flag'],
  },

  // ─── ASSET MANAGEMENT — TECHNICAL ─────────────────────────────────────────
  {
    id: 'AM_T_001',
    type: 'AM', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'Pitch me a stock you would buy today. Walk through your investment thesis.',
    keyPoints: [
      'Company overview: what it does, why it matters',
      'Competitive moat / business quality',
      'Variant perception: what does the market misunderstand?',
      'Valuation: specific multiple or price target',
      'Catalyst for re-rating',
      'Key risks',
    ],
    modelAnswer: `I'd pitch [specific company — e.g. Diploma PLC]. It's a UK-listed specialist distributor operating in healthcare, life sciences, and industrial controls. What makes it interesting is the business model: it distributes mission-critical components with low price sensitivity — customers don't switch suppliers because the cost of failure is much higher than the cost of the part.

This means incredibly sticky revenues, high gross margins for a distributor, and strong pricing power. The organic growth has been 7–9% per year consistently, supplemented by a disciplined acquisition programme of niche distributors.

My variant perception is that the market undervalues the compounding quality of the business. It looks expensive on a one-year forward P/E basis, but on a through-cycle free cash flow yield with the acquisition pipeline in mind, I think there's 20–25% upside to intrinsic value.

The catalyst is the continued execution of the M&A programme — if they close two or three acquisitions in the next 12 months at their typical 8–10x EBITDA entry multiple and integrate them well, consensus estimates will move up.

Key risks are a broader UK industrial slowdown and execution risk on acquisitions. I'd size it as a 3–4% position, with a stop-loss if FCF generation disappoints for two consecutive quarters.`,
    tips: ['Know your company deeply — interviewers will probe every number and assumption'],
  },
  {
    id: 'AM_T_002',
    type: 'AM', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is duration and why does it matter for a bond portfolio manager?',
    keyPoints: [
      'Duration = price sensitivity to a 1% change in yields',
      'Modified duration: % price change per % rate change',
      'Longer maturity = higher duration = more rate risk',
      'Duration matching for ALM (pension/insurance)',
      'Convexity: bonds benefit more from rate falls than they lose from rises',
    ],
    modelAnswer: `Duration measures how sensitive a bond's price is to changes in interest rates. Specifically, modified duration tells you the approximate percentage change in price for a 1% move in yields. A bond with duration of 7 years will fall roughly 7% in price if yields rise 1%.

This matters hugely for portfolio management. If you're running a long-duration bond portfolio and rates rise sharply — as they did in 2022 — the mark-to-market losses can be severe. That's why 2022 was such a brutal year for fixed income, even for investment-grade bonds.

For ALM — asset-liability management — duration matching is critical. A pension fund with long-dated liabilities needs to hold long-duration assets so that if rates fall, the increase in liability value is offset by the increase in asset value. Mis-matches in duration create funding risk.

Convexity adds a second-order effect: bonds gain more in price when yields fall than they lose when yields rise by the same amount. Callable bonds have negative convexity — they get called when rates fall, capping your upside. Zero-coupon bonds have the highest duration for their maturity.

In practice, portfolio managers express duration views through the mix of maturities and through Treasury futures or rate swaps to adjust exposure efficiently.`,
    tips: ['Know the rough duration of major bond indices — 10-year UST duration ≈ 8.5 years'],
  },
  {
    id: 'AM_T_003',
    type: 'AM', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Explain the yield curve and what an inversion historically signals.',
    keyPoints: [
      'Yield curve plots yields vs maturities for same issuer',
      'Normal: upward sloping (term premium + liquidity)',
      'Inverted: short rates > long rates',
      '2s10s inversion historically precedes recession by 6–18 months',
      'Mechanism: tight monetary policy, falling long-term growth expectations',
    ],
    modelAnswer: `The yield curve plots bond yields against their maturities for the same issuer — typically US Treasuries. In a normal environment, it slopes upward: you earn more yield for lending money for longer, reflecting time value, inflation uncertainty, and liquidity premium.

An inversion happens when short-term rates exceed long-term rates. The most watched measure is the 2-year versus 10-year Treasury spread. When 2-year yields exceed 10-year yields, the curve is inverted.

The reason inversions historically signal recessions is twofold. First, short rates are driven by monetary policy — the Fed raises them to fight inflation. But as tightening cools the economy, long-term growth and inflation expectations fall, pulling long rates down. Second, when short rates exceed long rates, bank profitability is squeezed because banks borrow short and lend long. Tighter bank margins lead to tighter credit conditions, which slows growth.

The 2s10s inverted in 2022 and has been discussed extensively since. It's not a perfect signal — there's a lag of 6 to 18 months to recession, and this cycle has been unusual given pandemic distortions. But it's directionally correct more often than not, and worth integrating into macro positioning.

As a portfolio manager, an inverted curve would typically prompt me to reduce credit risk, lengthen duration, and reduce cyclical equity exposure.`,
    tips: ['Know current 2s10s spread and what it has been doing — shows you follow markets daily'],
  },
  {
    id: 'AM_T_004',
    type: 'AM', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 75,
    text: 'What is the Sharpe ratio and what are its limitations?',
    keyPoints: [
      'Sharpe = (return − risk-free rate) / standard deviation',
      'Measures risk-adjusted return per unit of volatility',
      'Assumes normal distribution — underestimates tail risk',
      'Standard deviation penalises upside volatility equally',
      'Gameable: smooth returns, short volatility, illiquid assets inflate it',
    ],
    modelAnswer: `The Sharpe ratio is (portfolio return minus risk-free rate) divided by the portfolio's standard deviation of returns. It measures how much excess return you earn per unit of volatility — a Sharpe of 1 means you earn 1% excess return per 1% of annualised vol.

It's a useful first-pass comparison tool. A manager with a 12% return at 8% vol looks much better than one with 12% return at 15% vol — and Sharpe makes that comparison clean.

But its limitations are significant, and this is where it gets interesting.

First, it assumes returns are normally distributed. In reality, financial returns have fat tails — extreme events happen much more often than a normal distribution predicts. A strategy that looks great on Sharpe can have terrible drawdown risk. The Sortino ratio, which only penalises downside deviation, is more appropriate for many strategies.

Second, the Sharpe can be gamed. A fund that takes on illiquid assets will appear to smooth returns because you're marking to model rather than market — artificially lowering measured volatility. Similarly, short volatility strategies earn steady premium most of the time but blow up in crises, showing great Sharpe until they don't.

Third, it uses historical standard deviation, which may not reflect forward-looking risk. And it doesn't account for correlation to other portfolio assets — a strategy with moderate Sharpe but zero correlation to your existing portfolio might be very valuable from a portfolio construction standpoint.`,
    tips: ['Be ready to compare Sharpe vs Sortino vs Information Ratio — interviewers test depth here'],
  },

  // ─── HEDGE FUNDS — TECHNICAL ───────────────────────────────────────────────
  {
    id: 'HF_T_001',
    type: 'HF', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through your process for initiating a short position on a stock.',
    keyPoints: [
      'Identify overvaluation thesis: rich multiple, deteriorating fundamentals, narrative vs reality',
      'Accounting analysis: look for red flags (aggressive revenue recognition, unusual cash/earnings divergence)',
      'Short mechanics: borrow from prime broker, sell, cover later',
      'Risk management: crowded shorts, borrow cost, stop-loss discipline',
      'Catalysts to close the gap: earnings miss, guidance cut, management change, fraud',
    ],
    modelAnswer: `Shorting starts with identifying a fundamental mispricing where I believe the market is too optimistic. The short thesis comes in a few flavours: valuation shorts where the stock is priced for perfection, fundamental deterioration where business quality is declining but the stock hasn't repriced, and accounting shorts where earnings quality is low and eventual restatement risk exists.

For a specific example, I'd look for situations where consensus estimates embed assumptions that seem structurally too high — maybe a consumer business facing secular headwinds being valued on peak-cycle margins, or a tech company with slowing growth still trading at 50x forward earnings.

Before initiating, I'd do detailed account analysis — look for divergences between earnings and cash flow, unusual working capital movements, aggressive revenue recognition, or acquisition accounting that flatters reported earnings. Earnings quality is critical because low-quality earnings tend to mean-revert.

Mechanically: I'd borrow the shares through my prime broker, note the borrow cost (which can be very high for popular shorts), sell them into the market, and receive cash proceeds held in my margin account. My profit is the difference between my sale price and the price I cover at.

Risk management is crucial. Shorts can hurt you disproportionately — you can lose more than 100% of invested capital in theory if the stock doubles. I'd set a stop-loss level, probably 15–20% above entry, and size the position small enough that it doesn't materially impair the portfolio if I'm wrong. I'd also be wary of crowded shorts where any positive catalyst triggers a squeeze.

Catalysts that close the gap: earnings miss, guidance cut, management departure, regulatory action, or an activist that forces a strategic rethink.`,
    tips: ['Know a specific short thesis you\'ve thought through — interviewers will probe it relentlessly'],
  },
  {
    id: 'HF_T_002',
    type: 'HF', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What alternative data sources would you use to analyse a large consumer retail chain before earnings?',
    keyPoints: [
      'Foot traffic data (SafeGraph, Placer.ai)',
      'Credit card transaction data (Bloomberg Second Measure, Earnest)',
      'App download data → customer acquisition trends',
      'Job listings → store openings, layoffs',
      'Social media sentiment + web scraping for pricing',
      'Satellite imagery of parking lots / distribution centres',
    ],
    modelAnswer: `For a consumer retailer heading into earnings, I'd layer multiple data sources to build a picture before consensus can.

The most direct signal is foot traffic data from providers like SafeGraph or Placer.ai, which use mobile device location data to estimate in-store visits week by week. If foot traffic is trending down versus the prior year while consensus expects flat comps, that's a meaningful edge.

Alongside that, credit card transaction data — Bloomberg Second Measure, Earnest Research, or Yipit — can give very granular spend trends by retailer, including basket sizes and purchase frequency.

For forward-looking insights, I'd look at job postings. A company opening new stores aggressively will be hiring store managers and associates; a company struggling will be reducing headcount. Scraping job listing counts monthly gives a real-time indicator of expansion or contraction.

App download data and app engagement metrics from companies like Apptopia can show customer acquisition trends, particularly for retailers with strong digital channels.

And for distribution-heavy retailers, satellite imagery of fulfilment centres and distribution hubs can signal inventory build or drawdown ahead of reported data.

The synthesis of these data sources ahead of earnings allows you to have a more calibrated view of whether the company will beat, miss, or meet consensus — which is ultimately what drives the stock on the day.`,
    tips: ['Alternative data is a growing edge — interviewers at HFs expect you to know specific providers'],
  },
  {
    id: 'HF_T_003',
    type: 'HF', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is the difference between market risk and idiosyncratic risk, and how do you hedge each?',
    keyPoints: [
      'Market risk = systematic, cannot be diversified away (beta)',
      'Idiosyncratic = stock-specific, can be diversified',
      'Hedge market risk: short index futures, buy puts, use pairs',
      'Hedge sector risk: short ETF or sector peer',
      'Long/short equity: target low net beta to isolate alpha',
    ],
    modelAnswer: `Market risk — also called systematic risk — is the risk that the whole market moves against you. It's captured by beta: how correlated your portfolio's returns are to the index. You can't diversify this away by holding more stocks because they all tend to fall together in a market sell-off.

Idiosyncratic risk is company-specific — an earnings miss, management change, or product failure. This can be diversified away by holding enough positions with low correlation to each other.

Hedging market risk is straightforward: you can short index futures (S&P 500 e-minis, FTSE futures) to reduce net long exposure, or buy index puts for tail protection. You can also run a market-neutral book by pairing longs and shorts with similar betas so the portfolio has near-zero beta to the index.

Sector risk sits in between. If you're long a tech stock, you're also exposed to the whole tech sector moving. You can hedge that by shorting a tech ETF or a sector peer — creating a pair trade that isolates company-specific factors.

Long/short equity hedge funds typically aim for low net exposure — often plus or minus 20% net — precisely to strip out market beta and be compensated for stock-picking ability rather than market direction. The goal is to earn alpha that's not correlated with the index.`,
    tips: ['Know your own portfolio\'s gross/net exposure and net beta — fundamental to HF interviews'],
  },

  // ─── COMMERCIAL AWARENESS ─────────────────────────────────────────────────
  {
    id: 'COM_001',
    type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is happening in global M&A markets right now, and what is driving activity or the lack of it?',
    keyPoints: [
      'Current M&A volume vs historical average',
      'Interest rate environment impact on deal economics',
      'Regulatory environment (antitrust tightening)',
      'Strategic drivers: AI, energy transition, healthcare consolidation',
      'PE deal flow: challenges vs pre-2022 environment',
    ],
    modelAnswer: `Global M&A volumes have been recovering through 2024–2025 after the significant slowdown driven by higher interest rates in 2022 and 2023. When rates rose sharply, the cost of acquisition financing increased substantially, making leveraged deals more expensive, and the valuation disconnect between buyers and sellers widened — strategic and PE buyers wanted lower prices to account for higher financing costs, while sellers anchored to 2021 peak multiples.

What's driving recovery now is a combination of factors. Interest rates are coming down from peak in most developed markets, which improves deal economics and restores financing availability. CEO confidence is recovering. And there's a significant backlog of PE exits that have been deferred — portfolio companies that should have been sold in 2022–2023 are now coming to market.

On the strategic side, there are powerful sector themes. AI infrastructure and software consolidation is driving significant tech M&A. Energy transition — renewables, grid infrastructure — is generating substantial deal flow. Healthcare and life sciences consolidation continues as large pharma looks to replenish pipelines through bolt-on acquisitions.

The headwind is the antitrust environment. Regulators on both sides of the Atlantic have been significantly more interventionist since 2020, and that's creating uncertainty for large-cap deals, particularly in tech and media. The market has adapted somewhat — more structured remedies, cleaner deals — but regulatory risk is now embedded in deal pricing.

As a banker, the opportunity right now is significant — pent-up supply of deals, improving financing conditions, and strategic drivers creating genuine M&A need.`,
    tips: ['Read the FT Lex and Alphaville columns daily — interviewers test whether you follow markets'],
  },
  {
    id: 'COM_002',
    type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'How do rising interest rates affect different asset classes and why?',
    keyPoints: [
      'Bonds: prices fall as yields rise (inverse relationship)',
      'Equities: higher discount rate lowers DCF values; expensive growth stocks hurt most',
      'Property: cap rates expand, values fall; refinancing costs rise',
      'PE/LBO: higher financing costs, lower entry multiples',
      'Banks: NIM improves short-term but credit quality risks emerge',
    ],
    modelAnswer: `Interest rates are the single most important macro variable for asset pricing, and the mechanisms differ by asset class.

Bonds are most directly affected: there's an inverse relationship between yields and prices. When rates rise, existing bonds become less valuable relative to new issuance — so prices fall. The magnitude depends on duration: a 10-year government bond falls roughly 8–9% per 1% rise in yields.

Equities are affected through the discount rate. Higher rates increase WACC, which reduces the present value of future cash flows. This hurts long-duration growth stocks most severely — companies that derive most of their value from earnings far in the future. That's exactly why high-multiple tech stocks fell 60–70% in 2022 when the Fed hiked aggressively.

Property is hit through cap rate expansion. If risk-free rates rise, investors demand higher cap rates, which means lower property values for the same income stream. Leveraged property — REITs with significant debt — gets double-hit: value falls and refinancing costs rise.

Private equity faces higher LBO financing costs, which reduces how much debt you can put on a deal, which reduces returns unless entry multiples come down. We saw PE deal volumes fall dramatically in 2022–2023 for this reason.

The one winner from initial rate rises is banks — higher short-term rates improve net interest margins. But this benefit erodes as the economy slows, credit quality deteriorates, and deposit beta catches up.`,
    tips: ['Be ready to discuss the current rate environment — where are we in the cycle right now?'],
  },

  // ─── CONSULTING — BEHAVIOURAL ─────────────────────────────────────────────
  {
    id: 'CON_B_001',
    type: 'Consulting', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you led a team through an ambiguous problem with no clear answer.',
    keyPoints: [
      'STAR structure',
      'Show structured thinking in ambiguity (hypothesis-led)',
      'Team leadership: aligning on approach, managing disagreement',
      'Iterate: refined approach as new information came in',
      'Outcome: delivered insight even without perfect data',
    ],
    modelAnswer: `During my final-year group project, our team was tasked with advising a fictional mid-market retailer on whether to expand internationally — but with very limited information, no clear data on the target market, and a diverse team with different views on approach.

My role became de facto project lead, partly because I pushed early for structure. The first thing I did was frame what we were actually trying to answer: not "should they expand" but "under what conditions would expansion create value, and can those conditions be met here?" That reframe helped the team stop debating and start hypothesis-testing.

I then broke the question into three workstreams: market attractiveness, competitive positioning, and operational capability — with each team member owning one thread. We agreed on a weekly synthesis meeting and used a shared hypothesis log to track what we believed and what evidence would change our view.

As new information came in — through industry reports, competitor analysis, proxy data — we updated our hypotheses rather than defending the original answer. The final output wasn't "yes" or "no" but a clear decision framework with specific conditions, which the academic panel noted as more practically useful than most submissions.

What I learnt is that in genuinely ambiguous situations, the process matters as much as the answer. A clear framework and an iterative approach allows a team to navigate uncertainty better than trying to get perfect information upfront.`,
    tips: ['Consulting interviews value structured thinking — show you build hypothesis trees, not just tell stories'],
  },

  // ─── IB DEAL DISCUSSION ───────────────────────────────────────────────────
  {
    id: 'IB_D_001',
    type: 'IB', category: 'Deal', difficulty: 'Hard',
    prepTime: 60, answerTime: 120,
    text: 'Walk me through the deal described in the brief. Cover the strategic rationale, deal structure, and key considerations. Then tell me what you think of it.',
    dealBrief: {
      target: 'Asda Group',
      acquirer: 'TDR Capital and the Issa Brothers',
      dealSize: '£6.8 billion',
      announced: '2021',
      sector: 'UK Grocery Retail',
      rationale: 'Take-private of the UK\'s third-largest supermarket chain from Walmart. Buyer thesis: operational improvement, property portfolio monetisation, and margin expansion through supply chain optimisation.',
      structure: 'Leveraged buyout with significant debt financing. Walmart retained a minority stake initially.',
      multiplesPaid: 'Approximately 7x EV/EBITDA',
      keyFacts: [
        'Asda had approximately £22bn revenue at the time',
        'Walmart had owned Asda since 1999',
        'The deal included a sale-and-leaseback of some properties',
        'CMA had previously blocked an Asda-Sainsbury\'s merger in 2019',
        'Significant leverage used in the transaction structure',
      ],
    },
    keyPoints: [
      'Identifies LBO structure and leverage',
      'Explains property monetisation angle',
      'References CMA context from failed Sainsbury\'s merger',
      'Discusses post-acquisition operational plan',
      'Forms a view on whether the deal was good',
    ],
    modelAnswer: `This was a £6.8 billion leveraged take-private of Asda by TDR Capital and the Issa Brothers, completed in 2021. Walmart had owned Asda since 1999, and this represented a full exit from the UK grocery market after the CMA blocked their attempted merger with Sainsbury's in 2019. The failed merger left Walmart with a stranded asset in a competitive market where Aldi and Lidl were taking share, making a sale to a financial sponsor the logical next step.

The strategic rationale from the buyer side centred on three levers. First, operational improvement — Asda had underinvested relative to peers under Walmart's ownership, and the Issa Brothers (who built the EG Group petrol station empire) brought operational turnaround credibility. Second, property monetisation — Asda's freehold property estate was worth several billion pounds, and sale-and-leaseback transactions could be used to recoup a significant portion of the equity cheque. Third, margin expansion through supply chain restructuring and a shift away from Walmart's centralised global procurement model.

The deal was structured as an LBO at approximately 7x EV/EBITDA, which is high for UK grocery — Morrisons traded around 8x in its subsequent take-private, but grocery is a low-margin, operationally intensive sector where high leverage carries real risk. The significant debt load was partially justified by the cash generative nature of grocery retail, but the sale-and-leaseback component was controversial because it increased annual lease costs while extracting value from the property base.

My view is that this was a deal where the financial engineering — property monetisation, leverage — did more work than the industrial logic. In a rising rate environment, the debt burden became more expensive, and the competitive dynamics of UK grocery (Aldi and Lidl continuing to gain share, cost-of-living pressures on consumers) meant the margin expansion thesis was harder to execute. The CMA context is important: Walmart had limited exit options after the Sainsbury's block, which likely gave TDR negotiating leverage on price. It is a deal where the outcome depends heavily on execution — the thesis is credible but the margin of error is thin.`,
    tips: [
      'Have a clear opinion on whether this was a good deal',
      'Reference the failed Sainsbury\'s merger for context',
      'Discuss the sale-and-leaseback controversy',
    ],
  },
  {
    id: 'IB_D_002',
    type: 'IB', category: 'Deal', difficulty: 'Hard',
    prepTime: 60, answerTime: 120,
    text: 'Walk me through the deal described in the brief. Discuss the regulatory challenges, strategic rationale, and what made this deal unusual. Give me your view on the outcome.',
    dealBrief: {
      target: 'Activision Blizzard',
      acquirer: 'Microsoft',
      dealSize: '$68.7 billion (approximately £55 billion)',
      announced: 'January 2022, closed October 2023',
      sector: 'Gaming / Technology',
      rationale: 'Microsoft\'s largest-ever acquisition, aimed at becoming the third-largest gaming company globally. Strategic drivers included mobile gaming (King/Candy Crush), content library for Game Pass, and metaverse positioning.',
      structure: 'All-cash acquisition at $95 per share, representing a 45% premium to the undisturbed share price.',
      multiplesPaid: 'Approximately 17x trailing EBITDA',
      keyFacts: [
        'Largest all-cash acquisition in tech history at the time',
        'CMA initially blocked the deal in April 2023, later approved a restructured version',
        'FTC sued to block the deal — lost in federal court',
        'EU approved with conditions (cloud gaming licensing commitments)',
        'Activision was trading at a significant discount due to workplace culture controversies',
        'Microsoft divested Activision\'s cloud gaming rights to Ubisoft to satisfy CMA concerns',
      ],
    },
    keyPoints: [
      'Explains the multi-regulator challenge (CMA, FTC, EU)',
      'Identifies the mobile gaming and Game Pass content strategy',
      'Discusses the 45% premium in context of Activision\'s depressed price',
      'Explains the CMA restructuring and cloud gaming divestiture',
      'Forms a view on the strategic logic vs the price paid',
    ],
    modelAnswer: `Microsoft's $68.7 billion all-cash acquisition of Activision Blizzard was announced in January 2022 and became the most scrutinised tech deal in a generation. The strategic rationale was threefold: acquiring a massive content library (Call of Duty, World of Warcraft, Overwatch) for the Game Pass subscription service, gaining a dominant mobile gaming footprint through King (Candy Crush generates over $2 billion annually), and positioning Microsoft as the third-largest gaming company behind Tencent and Sony.

The deal was struck at $95 per share, a 45% premium to the undisturbed price, but Activision had been trading at a significant discount due to workplace culture controversies and sexual harassment allegations that had depressed the stock from its 2021 highs of over $100. So the premium was arguably less generous than the headline suggests — Microsoft was buying at a price below the company's clean trading range.

What made this deal exceptional was the regulatory saga. The CMA initially blocked the deal outright in April 2023 over cloud gaming competition concerns, the FTC sued to block it in US federal court (and lost), and the EU approved with conditions requiring Microsoft to license Activision's games to rival cloud gaming platforms for ten years. The CMA block forced a restructuring: Microsoft divested Activision's cloud gaming rights to Ubisoft, allowing the CMA to approve a modified deal in October 2023. This was a landmark case for global antitrust coordination — the CMA essentially reshaped a US tech deal.

My view is that at 17x trailing EBITDA, the price was full but defensible given the recurring revenue quality of Game Pass integration and the mobile gaming earnings. The regulatory risk premium that depressed Activision's stock during the 18-month process meant Microsoft ultimately got a better deal than the headline multiple suggests. The strategic logic is strong — gaming is shifting to subscription and cloud delivery, and Microsoft now controls essential content. The key risk is execution: integrating a 10,000-person studio with a history of cultural issues is not trivial.`,
    tips: [
      'Focus on the regulatory complexity — this is what made the deal unique',
      'Note the distinction between headline premium and effective premium given the depressed share price',
      'Have a clear view on whether the price was justified',
    ],
  },
  {
    id: 'IB_D_003',
    type: 'IB', category: 'Deal', difficulty: 'Hard',
    prepTime: 60, answerTime: 120,
    text: 'Walk me through the deal described in the brief. Explain the strategic logic for both parties, the cross-border dynamics, and whether this combination makes sense.',
    dealBrief: {
      target: 'DS Smith',
      acquirer: 'International Paper',
      dealSize: '£5.8 billion (approximately $7.2 billion)',
      announced: 'April 2024',
      sector: 'Packaging / Paper',
      rationale: 'International Paper acquiring DS Smith to create the world\'s largest packaging company. Strategic logic centred on European market access, sustainability credentials, and cost synergies through vertical integration.',
      structure: 'All-share deal with DS Smith shareholders receiving 0.1285 IP shares per DS Smith share. IP had to outbid an initial approach from Mondi.',
      multiplesPaid: 'Approximately 8.7x EV/EBITDA',
      keyFacts: [
        'IP outbid Mondi, which had made an earlier approach for DS Smith',
        'All-share structure meant DS Smith shareholders took IP equity risk',
        'DS Smith had strong European recycled containerboard operations',
        'Projected annual cost synergies of approximately $500 million',
        'Combined entity would have revenue of approximately $30 billion',
        'Cross-border deal (US acquirer, UK target) with significant EU operations',
      ],
    },
    keyPoints: [
      'Explains the competitive bidding dynamic with Mondi',
      'Discusses the all-share structure and what it means for DS Smith shareholders',
      'Identifies the European market access rationale',
      'Analyses the synergy assumptions and vertical integration logic',
      'Considers whether the combined entity makes strategic sense',
    ],
    modelAnswer: `International Paper's £5.8 billion acquisition of DS Smith, announced in April 2024, creates the world's largest packaging company with combined revenues of approximately $30 billion. The deal emerged from a competitive process — Mondi had made an earlier approach for DS Smith, and IP had to outbid them, which tells you the asset was coveted and the price reflects competitive tension.

The strategic rationale for International Paper is clear: DS Smith gives them a strong European recycled containerboard platform that IP lacked. IP is predominantly US-focused, and the packaging industry is consolidating globally. DS Smith's operations in the UK and Continental Europe, combined with its sustainability credentials in recycled packaging, fill a geographic and capability gap that IP could not easily build organically. From DS Smith's perspective, this gives their shareholders access to IP's scale advantages in North America and raw material sourcing.

The all-share structure is notable. DS Smith shareholders receive 0.1285 IP shares per DS Smith share, meaning they are taking on IP equity risk rather than receiving cash. This is typically a sign that the acquirer wants to conserve cash and share integration risk with the target's shareholders. At approximately 8.7x EV/EBITDA, the price is reasonable for packaging — not a bargain, but the competitive bidding from Mondi established a floor. The projected $500 million in annual cost synergies is ambitious but plausible given supply chain overlap, procurement savings, and mill optimisation.

My view is that the industrial logic is sound — this is a genuine consolidation play in a sector that benefits from scale, and the European exposure diversifies IP's geographic risk. The main risks are integration complexity in a cross-border deal with significant operational overlap, and the cyclicality of the packaging sector. If we hit a recession, a $30 billion packaging company carrying integration costs could face margin pressure. But the direction of travel — towards recycled, sustainable packaging — supports the long-term thesis.`,
    tips: [
      'The Mondi competitive dynamic is important context for the price',
      'Discuss what the all-share structure signals about risk sharing',
      'Have a view on the synergy assumptions',
    ],
  },
  {
    id: 'IB_D_004',
    type: 'IB', category: 'Deal', difficulty: 'Hard',
    prepTime: 60, answerTime: 120,
    text: 'Walk me through the deal described in the brief. Discuss the regulatory landscape, the consumer impact argument, and whether telecom consolidation in the UK makes sense.',
    dealBrief: {
      target: 'Three UK (CK Hutchison)',
      acquirer: 'Vodafone UK',
      dealSize: 'Combined enterprise valued at approximately £16.5 billion',
      announced: 'June 2023',
      sector: 'UK Telecommunications',
      rationale: 'Merger of the UK\'s third and fourth largest mobile operators to create a stronger competitor to BT/EE and Virgin Media O2. Both operators had been underinvesting in network infrastructure independently.',
      structure: 'Merger of equals structure, with CK Hutchison taking 51% and Vodafone 49% of the combined entity. Not a traditional acquisition — both parties contributed their UK operations.',
      multiplesPaid: 'Not a traditional acquisition multiple — valued on combined synergies and spectrum holdings',
      keyFacts: [
        'CMA launched a Phase 2 investigation in December 2023',
        'Would reduce UK mobile operators from four to three',
        'Both Three and Vodafone had been losing market share individually',
        'Significant 5G investment commitments made as part of regulatory undertakings',
        'Previous Three/O2 merger was blocked by the EU in 2016',
        'Combined entity would have approximately 27 million customers',
      ],
    },
    keyPoints: [
      'Explains the four-to-three reduction and regulatory precedent from 2016 EU block',
      'Discusses the investment undertakings and 5G commitment',
      'Analyses the "merger of equals" structure and control split',
      'Considers consumer impact — price vs infrastructure investment',
      'Forms a view on whether telecom consolidation helps or harms the UK market',
    ],
    modelAnswer: `The Vodafone-Three UK merger, announced in June 2023, combines the third and fourth largest UK mobile operators into a single entity with approximately 27 million customers, creating a genuine third force behind BT/EE and Virgin Media O2. The deal is structured as a merger of equals, with CK Hutchison (Three's parent) taking 51% and Vodafone 49% of the combined entity — both parties contribute their UK mobile operations rather than one acquiring the other.

The strategic rationale rests on a scale argument. Both Three and Vodafone UK had been underinvesting in network infrastructure individually because neither had the customer base to generate sufficient returns on 5G capex. The UK was falling behind European peers in 5G rollout, and both operators were losing market share. The merger thesis is that a combined network with greater scale can justify the billions required for nationwide 5G deployment — the parties committed to an £11 billion investment programme as part of their regulatory undertakings.

The regulatory challenge is the defining feature of this deal. Reducing the UK mobile market from four to three operators is inherently contentious — CK Hutchison's previous attempt to merge Three with O2 was blocked by the EU Commission in 2016 on competition grounds. The CMA launched a Phase 2 investigation in December 2023, and the key question is whether the investment commitments and potential network improvements outweigh the loss of a competitor. The parties argue that four subscale operators investing inadequately is worse for consumers than three well-capitalised operators competing on quality.

My view is that the industrial logic is compelling but the consumer impact is genuinely uncertain. Telecom consolidation tends to lead to higher prices in the short term — that is the empirical evidence from European markets. The counterargument — that investment in better networks benefits consumers — is harder to verify ex ante. I think the deal likely gets approved with significant conditions (price caps, MVNO access, investment commitments), but whether those conditions are enforceable over a decade is the real question. The merger of equals structure avoids a control premium but makes post-merger governance more complex.`,
    tips: [
      'Reference the 2016 Three/O2 block as regulatory precedent',
      'Discuss the tension between competition and investment',
      'The merger of equals structure is unusual — explain what it signals',
    ],
  },

  // ─── PE DEAL DISCUSSION ───────────────────────────────────────────────────
  {
    id: 'PE_D_001',
    type: 'PE', category: 'Deal', difficulty: 'Hard',
    prepTime: 60, answerTime: 120,
    text: 'Walk me through the investment described in the brief from an investor\'s perspective. Cover the thesis, value creation plan, and what you think of it as a PE investment.',
    dealBrief: {
      target: 'nGAGE Specialist Recruitment',
      acquirer: 'Graphite Capital',
      dealSize: 'Undisclosed (estimated £100-150 million enterprise value)',
      announced: '2014 (initial investment), with buy-and-build through 2020+',
      sector: 'Specialist Recruitment / Staffing',
      rationale: 'Buy-and-build platform in fragmented specialist recruitment. Thesis: consolidate niche recruitment brands under a shared services platform, cross-sell, and achieve margin expansion through scale.',
      structure: 'Platform acquisition followed by multiple bolt-on acquisitions. Graphite provided growth equity alongside management team.',
      multiplesPaid: 'Estimated 7-9x EBITDA at entry (specialist recruitment sector typical)',
      keyFacts: [
        'nGAGE operated across multiple specialist niches (engineering, life sciences, technology)',
        'Graphite Capital is a mid-market UK PE firm with expertise in business services',
        'The strategy involved acquiring 10+ bolt-on recruitment agencies post-investment',
        'Shared services (back office, technology, compliance) drove margin improvement',
        'Recruitment is highly cyclical — revenue can drop 20-30% in a downturn',
        'Exit was achieved at a significant multiple uplift through both organic growth and multiple arbitrage',
      ],
    },
    keyPoints: [
      'Identifies the buy-and-build strategy as the core value creation lever',
      'Explains why recruitment is attractive for consolidation (fragmented, low capex)',
      'Discusses cyclicality risk and how it was managed',
      'Understands the margin expansion through shared services',
      'Articulates the multiple arbitrage logic (buy small at 5-7x, sell platform at 9-11x)',
    ],
    modelAnswer: `Graphite Capital's investment in nGAGE is a textbook mid-market buy-and-build in specialist recruitment. The thesis was straightforward: the UK specialist recruitment market is highly fragmented — hundreds of small agencies, each with £5-20 million in revenue, operating in niches like engineering, life sciences, and technology. Individually, they trade at 5-7x EBITDA. Consolidated under a shared platform, you create a business that trades at 9-11x due to greater scale, diversification, and operational efficiency. The multiple arbitrage alone can drive strong returns.

The value creation plan had three pillars. First, bolt-on acquisitions — Graphite and the management team acquired over ten specialist agencies post-investment, adding revenue and cross-selling opportunities across niches. Second, shared services — by centralising back office functions (finance, compliance, technology, CRM), they drove margin expansion across the group. Individual agencies running their own payroll and compliance are inherently inefficient. Third, organic growth — the combined platform's brand and reach helped win larger, multi-discipline client mandates that individual agencies could not compete for.

From an investor's perspective, the attractions are clear: recruitment is a low-capex, cash-generative business with high operating leverage. The fragmented market provides an almost unlimited supply of bolt-on targets. The risks are equally clear: recruitment is highly cyclical. A recession can cut revenue 20-30% in a single year, and with an acquisitive strategy comes integration risk — culture clashes between entrepreneurial recruitment founders and a corporate PE-backed platform are common.

My view is that this was a well-executed PE playbook. The entry multiple was reasonable for mid-market recruitment, the buy-and-build strategy was disciplined (specialist niches, not generalist staffing), and the shared services model genuinely improved margins. The cyclicality risk was managed by diversifying across end-markets — if engineering recruitment softens, life sciences may hold up. The key learning is that buy-and-build works best when the platform genuinely adds operational value to acquisitions, not just financial leverage.`,
    tips: [
      'Think like an investor — focus on returns, not process',
      'Explain the multiple arbitrage concept clearly',
      'Address cyclicality risk directly rather than ignoring it',
    ],
  },
  {
    id: 'PE_D_002',
    type: 'PE', category: 'Deal', difficulty: 'Hard',
    prepTime: 60, answerTime: 120,
    text: 'Walk me through the investment described in the brief. Discuss the carve-out thesis, the brand portfolio value, and what makes this a good or bad PE investment.',
    dealBrief: {
      target: 'Unilever Tea Business (now ekaterra)',
      acquirer: 'CVC Capital Partners',
      dealSize: '€4.5 billion',
      announced: 'November 2021',
      sector: 'Consumer Goods / Beverages',
      rationale: 'Carve-out of Unilever\'s global tea division, including brands such as PG Tips, Lipton (select markets), and Pukka. Thesis: standalone focus and operational independence would unlock growth and margin potential suppressed under Unilever\'s ESG-driven portfolio reshaping.',
      structure: 'Leveraged carve-out. CVC acquired the business as a standalone entity (renamed ekaterra) with its own management team and operations.',
      multiplesPaid: 'Approximately 10-11x EBITDA',
      keyFacts: [
        'Portfolio included 34 tea brands across 100+ markets',
        'Lipton brand in certain markets was retained by Unilever (joint venture with PepsiCo)',
        'Tea is a structurally declining category in Western markets but growing in emerging markets',
        'Unilever sold to focus on higher-growth categories (health, beauty, nutrition)',
        'Carve-out complexity: separating IT systems, supply chains, and shared services from Unilever',
        'CVC\'s thesis relied on premiumisation and emerging market growth to offset Western decline',
      ],
    },
    keyPoints: [
      'Identifies the carve-out complexity as a key challenge and opportunity',
      'Explains why Unilever was selling (portfolio reshaping, not distress)',
      'Discusses the structural decline vs emerging market growth tension',
      'Understands the premiumisation thesis (Pukka, specialty teas)',
      'Forms a view on whether 10-11x is a good entry for a declining category',
    ],
    modelAnswer: `CVC's €4.5 billion acquisition of Unilever's global tea business — rebranded as ekaterra — is a classic corporate carve-out thesis. Unilever was reshaping its portfolio towards higher-growth categories like health, beauty, and nutrition, and tea did not fit the narrative. This was a motivated seller disposing of a non-core asset, not a distressed sale. The tea division had revenues of approximately €2 billion and strong brands (PG Tips, Pukka, select Lipton markets), but it was not receiving the management attention or investment it needed within a conglomerate focused elsewhere.

The investment thesis from CVC's perspective centred on three pillars. First, operational independence — carved out from Unilever's matrix structure, the business could make faster decisions, invest in its own supply chain, and build a focused management team. Corporate carve-outs frequently unlock 200-400 basis points of margin improvement simply through standalone efficiency. Second, premiumisation — the specialty tea segment (Pukka, herbal, wellness teas) is growing rapidly, and CVC's thesis was to shift the portfolio mix towards higher-margin products. Third, emerging market growth — while Western tea consumption is structurally flat or declining, markets in the Middle East, Africa, and parts of Asia are growing.

The entry multiple of 10-11x EBITDA is full for a consumer goods carve-out, particularly one with structural headwinds in its largest markets. The key risk is category decline — if premiumisation and emerging markets do not offset the volume erosion in Western black tea, the returns will disappoint. The carve-out execution risk is also significant: separating IT systems, supply chains, and shared services from Unilever is a multi-year programme that absorbs management bandwidth and incurs stranded costs.

My view is that this is a deal where the thesis is plausible but the margin of error is narrow. The carve-out playbook is well-understood and CVC has done it before, so operational improvement is likely. But paying 10-11x for a business with structural headwinds in its core category means you need everything to work — premiumisation, emerging market growth, and cost efficiencies. If Western tea declines faster than specialty and emerging markets grow, the returns will be mediocre. It is a deal that tests whether a PE firm can outperform the secular trend through active management.`,
    tips: [
      'Distinguish between motivated seller and distressed seller — it matters for pricing',
      'Address the structural decline question directly',
      'Explain what makes carve-outs attractive to PE specifically',
    ],
  },
  {
    id: 'PE_D_003',
    type: 'PE', category: 'Deal', difficulty: 'Hard',
    prepTime: 60, answerTime: 120,
    text: 'Walk me through the investment described in the brief. Discuss the buy-and-build strategy, the software model economics, and what makes this one of European PE\'s most successful platforms.',
    dealBrief: {
      target: 'Visma',
      acquirer: 'Hg Capital (lead investor across multiple rounds)',
      dealSize: 'Valued at over €12 billion (as of 2021 secondary transaction)',
      announced: 'Initial investment 2006, with multiple recapitalisations and secondary sales',
      sector: 'Enterprise Software / ERP (Nordic-focused)',
      rationale: 'Long-term buy-and-build platform in Nordic enterprise software. Thesis: consolidate mission-critical ERP and accounting software providers in fragmented Nordic SME market, drive recurring revenue growth, and achieve scale through 150+ acquisitions.',
      structure: 'Multiple PE rounds with Hg maintaining lead position. Secondary sales to other investors (including KKR, Warburg Pincus) at increasing valuations.',
      multiplesPaid: 'Entry at approximately 10-12x EBITDA; most recent secondary at 30x+',
      keyFacts: [
        'Visma has completed over 150 acquisitions since Hg\'s initial investment',
        'Revenue has grown from approximately €300 million to over €2 billion',
        'Over 80% of revenue is recurring (SaaS subscriptions and maintenance)',
        'Operates primarily in Norway, Sweden, Finland, and the Netherlands',
        'Products include accounting, ERP, payroll, and compliance software for SMEs',
        'Hg has realised significant returns through multiple secondary transactions while maintaining ownership',
      ],
    },
    keyPoints: [
      'Explains the mission-critical, sticky nature of ERP software',
      'Discusses the recurring revenue model and why PE values it',
      'Articulates the buy-and-build mechanics at scale (150+ acquisitions)',
      'Understands the multiple expansion from entry to current valuation',
      'Discusses the secondary transaction model as a liquidity mechanism',
    ],
    modelAnswer: `Hg Capital's investment in Visma is arguably the most successful buy-and-build in European PE history. The thesis, initiated in 2006, was to consolidate mission-critical enterprise software in the Nordic SME market — accounting, ERP, payroll, and compliance tools that businesses cannot easily switch away from. The fragmented Nordic market, with hundreds of small software providers serving local SMEs, was an ideal hunting ground for consolidation.

The economics of the software model are what make this investment exceptional. Over 80% of Visma's revenue is recurring — SaaS subscriptions and maintenance contracts that renew at 90%+ rates. This gives the business extraordinary visibility, predictability, and resilience. In a downturn, businesses cut discretionary spending but do not cancel their accounting software. From an investor's perspective, recurring revenue software businesses command premium multiples precisely because of this defensive quality and compounding growth.

The buy-and-build execution is remarkable in its scale: Visma has completed over 150 acquisitions under Hg's ownership, growing revenue from approximately €300 million to over €2 billion. Each acquisition adds recurring revenue, local market share, and cross-selling opportunities. The acquired companies benefit from Visma's shared technology platform, R&D investment, and operational best practices. This is not financial aggregation — it is genuine platform value creation.

What makes this investment particularly instructive is the returns profile. Hg entered at approximately 10-12x EBITDA and has executed multiple secondary transactions at progressively higher valuations, with the most recent secondary valuing Visma at over €12 billion and 30x+ EBITDA. The multiple expansion alone — from 10x to 30x — has been a major returns driver alongside revenue growth. Hg has maintained its lead investor position through these secondaries, realising significant liquidity while retaining upside. My view is that this represents the gold standard of PE value creation: a long-duration hold, disciplined buy-and-build, and a sector with structural tailwinds. The risk now is whether the multiple can be sustained — 30x EBITDA prices in a lot of future growth — but the quality of the underlying business is undeniable.`,
    tips: [
      'Emphasise the recurring revenue model and why it commands premium multiples',
      'Explain the secondary transaction mechanism — this is a PE-specific concept',
      'Discuss multiple expansion as a returns driver alongside operational improvement',
    ],
  },
  {
    id: 'PE_D_004',
    type: 'PE', category: 'Deal', difficulty: 'Hard',
    prepTime: 60, answerTime: 120,
    text: 'Walk me through the investment described in the brief. Discuss the take-private thesis, the veterinary pharma sector dynamics, and whether this was a good entry point.',
    dealBrief: {
      target: 'Dechra Pharmaceuticals',
      acquirer: 'EQT',
      dealSize: '£4.5 billion (approximately €5.2 billion)',
      announced: 'June 2023',
      sector: 'Veterinary Pharmaceuticals',
      rationale: 'Take-private of a listed UK veterinary pharma specialist. Thesis: accelerate international expansion, invest in R&D pipeline, and consolidate the fragmented animal health market away from public market short-termism.',
      structure: 'Public-to-private acquisition at 4,070p per share, approximately 44% premium to undisturbed price.',
      multiplesPaid: 'Approximately 25x trailing EBITDA',
      keyFacts: [
        'Dechra specialised in companion animal (pets) and livestock pharmaceuticals',
        'Pet healthcare spending is structurally growing at 7-10% annually',
        'Dechra had been acquisitive as a public company — 15+ acquisitions in 5 years',
        'EQT is one of Europe\'s largest PE firms with healthcare sector expertise',
        'The veterinary pharma market is fragmented with numerous niche players',
        'Public market valuation had compressed from pandemic highs, creating a take-private window',
      ],
    },
    keyPoints: [
      'Identifies the pet humanisation trend driving structural growth',
      'Explains why public-to-private creates value (remove short-term pressure, accelerate M&A)',
      'Discusses the 25x entry multiple and whether it is justified',
      'Understands the buy-and-build opportunity in fragmented vet pharma',
      'Analyses the timing — public market de-rating creating the entry window',
    ],
    modelAnswer: `EQT's £4.5 billion take-private of Dechra Pharmaceuticals in June 2023 is a sector-driven conviction bet on the structural growth of companion animal healthcare. The thesis is built on a powerful secular trend: the humanisation of pets. As households spend more on pet health — premium diets, preventative care, specialist treatments — the veterinary pharmaceutical market is growing at 7-10% annually, well above GDP growth. Dechra, as a pure-play veterinary pharma company with expertise in companion animal medicines, sits directly in this trend.

The take-private rationale is about removing public market constraints. As a listed company, Dechra was acquisitive — completing 15+ bolt-on acquisitions in five years — but public market investors were increasingly sceptical of the pace of M&A and the integration risks. The share price had de-rated from pandemic highs (when pet adoption surged) as growth normalised and rising interest rates compressed multiples across healthcare. EQT saw a window: a high-quality business in a structurally growing market, temporarily available at a discount to its intrinsic value due to public market sentiment.

The 25x trailing EBITDA entry multiple is undeniably high, even for a quality healthcare compounder. The justification rests on two factors: the structural growth rate of the underlying market means you are buying into a multi-year compounding story, and the buy-and-build opportunity — the veterinary pharma market remains fragmented with numerous niche players in specific therapeutic areas and geographies. Under PE ownership, Dechra can accelerate acquisitions without public market scrutiny of quarterly earnings impact. EQT's healthcare expertise and European network support this.

My view is that this is a high-conviction, high-multiple bet where the downside is paying too much rather than the business fundamentally deteriorating. The pet healthcare market is genuinely defensive and structurally growing — pets do not stop getting sick in a recession, and owners are increasingly willing to pay for treatment. The risk is execution: at 25x entry, you need significant revenue growth and margin expansion to generate acceptable returns. If EQT can execute the buy-and-build at sensible multiples (acquiring smaller players at 8-12x and integrating them into a 25x platform), the multiple arbitrage alone contributes meaningfully. But there is limited margin of error — this is a deal where you are paying for quality and betting on continued execution.`,
    tips: [
      'The pet humanisation trend is the core thesis — lead with it',
      'Address the high entry multiple directly rather than avoiding it',
      'Explain the public-to-private logic as a value creation mechanism',
    ],
  },
]

// ─── Helpers ──────────────────────────────────────────────────────────────────

export function getQuestion(id: string): Question | undefined {
  return questions.find((q) => q.id === id)
}

export function getRandomQuestion(
  type?: InterviewType,
  category?: QuestionCategory,
  difficulty?: Difficulty
): Question | undefined {
  let pool = questions
  if (type) pool = pool.filter((q) => q.type === type)
  if (category) pool = pool.filter((q) => q.category === category)
  if (difficulty) pool = pool.filter((q) => q.difficulty === difficulty)
  if (!pool.length) pool = questions // fallback to full bank
  return pool[Math.floor(Math.random() * pool.length)]
}

export function getCategories(type: InterviewType): QuestionCategory[] {
  const available = questions.filter((q) => q.type === type).map((q) => q.category)
  return Array.from(new Set(available))
}

// ─── ADDITIONAL QUESTIONS ────────────────────────────────────────────────────

export const additionalQuestions: Question[] = [

  // ── IB Technical (advanced) ──────────────────────────────────────────────
  {
    id: 'IB_T_011', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 75,
    text: 'Walk me through purchase price allocation and how goodwill arises in an M&A deal.',
    keyPoints: [
      'PPA allocates deal price across acquired assets and liabilities at fair value',
      'Goodwill = purchase price − fair value of net identifiable assets',
      'Intangibles must be separately identified (brand, customer lists, IP)',
      'Goodwill is not amortised (IFRS/US GAAP) but tested annually for impairment',
      'Deferred tax liabilities arise from fair value step-ups on non-deductible assets',
    ],
    modelAnswer: `When you acquire a company, the purchase price rarely equals the book value of net assets. Purchase price allocation is the process of assigning that price to all identifiable assets and liabilities at fair value on the acquisition date.

First, you identify and fair-value all tangible assets: property, equipment, inventory. Then you separately identify intangible assets — brand value, customer relationships, developed technology, non-compete agreements. These weren't on the target's balance sheet because they were internally generated, but an acquirer must recognise them.

After assigning fair values to everything identifiable, the residual — purchase price minus fair value of net identifiable assets — is goodwill. Goodwill represents the premium paid for things you can't precisely value: the workforce, synergies, strategic positioning.

Under both IFRS and US GAAP, goodwill isn't amortised. Instead, it sits on the balance sheet permanently unless impaired. So if the deal thesis fails, you take an impairment charge — which is a real earnings hit that markets watch closely.

One complication: when you step up asset values, you often create a deferred tax liability because book depreciation will be higher than tax depreciation going forward. This DTA also flows into the goodwill calculation.

For modelling, the key impact is: higher goodwill means higher assets post-acquisition, and any future impairment is a non-cash income statement hit. It doesn't affect cash flow but it does hit EPS.`,
    tips: ['Know the difference between goodwill impairment test (IFRS: one step; US GAAP: two step historically)'],
  },
  {
    id: 'IB_T_012', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 75,
    text: 'What is accretion/dilution analysis and when is a deal accretive vs dilutive?',
    keyPoints: [
      'Accretion/dilution compares pro forma EPS to standalone EPS',
      'Accretive if combined EPS > acquirer standalone EPS',
      'Cash deals easier to model; stock deals depend on relative P/E',
      'Synergies, cost of financing, and deal multiple all drive outcome',
      'EPS accretion is not the same as value creation — beware',
    ],
    modelAnswer: `Accretion/dilution analysis answers a simple question: does this deal increase or decrease the acquirer's earnings per share in the first year post-closing?

You compare pro forma EPS — the combined entity after adjusting for the deal — against the acquirer's standalone EPS. If combined EPS is higher, the deal is accretive. If lower, it's dilutive.

The mechanics depend on how you finance the deal. In a cash deal, you pay cash and the target's earnings flow in. The cost of financing — debt interest, or foregone interest on cash — must be weighed against the acquired earnings. If target earnings contribution exceeds financing cost, it's accretive.

In a stock deal, it depends on relative P/E multiples. If you're buying at a lower P/E than your own multiple, the deal is typically accretive — you get more earnings per share issued than you give up. If you pay a P/E premium to your own multiple, it's dilutive.

The key insight, which interviewers love, is that EPS accretion is not the same as value creation. You can engineer accretion by using cheap debt, but if you overpay for the target and synergies don't materialise, you've destroyed shareholder value even though EPS went up. Savvy boards and analysts look at whether synergies justify the premium, not just whether EPS improves.`,
    tips: ['A stock deal is accretive when: target P/E < acquirer P/E (before synergies)'],
  },
  {
    id: 'IB_T_013', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is the difference between investment grade and high yield debt, and what are the key structural differences?',
    keyPoints: [
      'IG: BBB-/Baa3 and above; HY: below BBB-/Baa3 (junk)',
      'HY has higher coupon, shorter maturity, more covenants',
      'HY often includes call features (callable after non-call period)',
      'IG market: mostly institutional, relationship-driven',
      'HY: used heavily in LBO financing (senior secured, senior unsecured, PIK)',
    ],
    modelAnswer: `Investment grade refers to debt rated BBB minus by S&P or Baa3 by Moody's and above. High yield — sometimes called junk — is below those thresholds. The rating reflects perceived credit risk: IG issuers are considered financially stable with a low default probability, while HY issuers have weaker balance sheets or business profiles.

From a structural standpoint, high yield bonds have several distinctive features. First, the coupon is higher — compensating investors for more risk. Second, they're almost always fixed-rate and come with a non-call period, after which the issuer can repay at a slight premium. Third, covenants are far more restrictive: financial maintenance covenants (leverage, interest coverage), incurrence covenants around additional debt, asset sales, and restricted payments.

In practice, IG financing is typically used by investment-grade companies for general corporate purposes — it's cleaner, lighter on covenants, and cheaper. HY debt is the engine of leveraged buyouts. A typical LBO capital structure might include senior secured term loans, senior secured bonds, and senior unsecured bonds — all in the HY world.

One nuance: the credit cycle matters enormously. In tight credit conditions, HY issuance falls off a cliff, and the spread over Treasuries widens. That's a direct constraint on LBO activity — which is why PE deal volumes collapsed when rates rose in 2022.`,
    tips: ['Know the key HY bond covenants — EBITDA-based leverage tests, restricted payments basket, asset sale proceeds'],
  },
  {
    id: 'IB_T_014', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is a rights issue and why would a company choose this over other equity raising methods?',
    keyPoints: [
      'Rights issue: existing shareholders offered new shares pro-rata at a discount',
      'Preserves existing ownership proportions if shareholders take up rights',
      'Cheaper than a full public offering; no underwriting fees on rights taken up',
      'Used when company needs capital but wants to avoid heavy dilution of existing holders',
      'Failure to take up rights causes dilution; rights often tradeable (TERP)',
    ],
    modelAnswer: `A rights issue is a way for a company to raise equity from its existing shareholders before going to the broader market. Each shareholder is offered the right to buy new shares in proportion to their existing holding — for example, 1 new share for every 4 held — at a discount to the current market price.

The key distinction from a placing or secondary offering is that existing shareholders get first refusal. This means if all shareholders take up their rights, nobody is diluted. From the company's perspective, it's often faster and cheaper than a full public offering because you're not marketing to new investors — you're going to a captive audience who already know the business.

Companies typically use rights issues when they need significant capital — debt restructurings, large acquisitions, or shoring up a stressed balance sheet — and want to avoid the optics of selling to new investors at a discount, which can signal weakness.

The downside is execution risk: if the market falls below the rights price, shareholders won't take them up unless the discount is sufficient. That's why rights issues are typically underwritten — an investment bank agrees to subscribe for any shares not taken up by shareholders, charging a fee for that guarantee.

The theoretical ex-rights price, or TERP, tells you what the share price should be after the rights issue is factored in. Any rights not exercised can often be sold, which partially compensates shareholders who don't have the capital to participate.`,
    tips: ['Know how to calculate TERP: (market cap + proceeds) / new share count'],
  },
  {
    id: 'IB_T_015', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 75,
    text: 'How would you value a SaaS company differently from a traditional business?',
    keyPoints: [
      'Revenue multiple (EV/ARR or EV/NTM Revenue) more relevant than EBITDA for early-stage SaaS',
      'Key metrics: ARR, MRR, NRR (net revenue retention), churn, CAC, LTV',
      'Rule of 40: growth rate + FCF margin should exceed 40%',
      'Recurring revenue deserves premium to one-time revenue',
      'DCF still applicable but terminal assumptions more sensitive to growth rate',
    ],
    modelAnswer: `SaaS companies require a different valuation lens because their economics are fundamentally different from traditional businesses. A SaaS company often operates at a loss in early years because customer acquisition costs are expensed upfront, while the lifetime value of those customers accrues over years of recurring subscription revenue.

For high-growth SaaS, EV/Revenue or EV/ARR — annual recurring revenue — is the primary multiple. EBITDA multiples aren't useful if EBITDA is negative or distorted by heavy investment. Public SaaS companies have historically traded at 5 to 30 times forward ARR depending on growth rate, net retention, and profitability.

The key metrics I'd analyse are: ARR and its growth rate, net revenue retention — which captures both upsell and churn, so NRR above 120% means the existing customer base is growing even with no new logos — CAC payback period (how long to recover customer acquisition cost), and gross margin (SaaS should be 70-80%+ gross margin).

The Rule of 40 is a useful shorthand: if growth rate plus free cash flow margin exceeds 40%, it's generally considered a healthy business. High growth can compensate for current losses.

For DCF, you'd model out to profitability — typically 5-10 years out for hypergrowth businesses — and then apply a terminal multiple or Gordon Growth. The challenge is that the DCF is extremely sensitive to your terminal growth rate assumption, which for SaaS is less predictable than for mature businesses.`,
    tips: ['Know current EV/ARR multiples for software — they collapsed from 20x to 5-6x in 2022 and have partially recovered'],
  },
  {
    id: 'IB_T_016', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is a leveraged recapitalisation and why would a company do one?',
    keyPoints: [
      'Company borrows significant debt and pays special dividend or buys back stock',
      'Increases leverage, reduces equity, changes capital structure',
      'Purpose: return cash to shareholders, deter hostile takeover',
      'Makes company less attractive LBO target (already levered)',
      'Risk: financial distress if cash flows deteriorate',
    ],
    modelAnswer: `A leveraged recapitalisation is when a company significantly increases its debt load and uses the proceeds to return capital to shareholders — either through a special one-time dividend or a large share buyback. The result is a materially more leveraged balance sheet.

Companies do this for several reasons. First, capital return: if management believes the company is undervalued and they want to return cash to shareholders without selling assets, a levered recap achieves this while keeping the company independent. Second, takeover defence: a highly leveraged company is a much less attractive LBO target, because a buyer would be piling additional debt on top of already significant leverage. The recap essentially pre-empts a hostile acquirer's financial engineering.

Third, and more strategically — it can force the company to be more disciplined. High debt service acts as a forcing function on management: every free cash flow dollar is needed for debt service, which limits discretionary spending and wasteful capital allocation.

The risk is obvious. If business conditions deteriorate — revenue falls, margins compress — the debt service becomes a burden. Unlike a public equity raise where you can skip the dividend, debt interest is contractual. Companies that over-leveraged in a levered recap have run into serious distress when their business cycle turned. Dell's 2013 leveraged buyout is one example where it worked; there are plenty of counterexamples in retail and energy.`,
    tips: ['Compare to a dividend recap in PE context — same mechanics, different ownership structure'],
  },
  {
    id: 'IB_T_017', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'Walk me through how you would value a bank.',
    keyPoints: [
      'EV/EBITDA not applicable — debt is product, not just capital structure',
      'P/E and P/Book (P/TBV) are primary multiples',
      'Key drivers: ROE vs cost of equity, NIM, CET1 ratio, loan book quality',
      'DCF: dividend discount model or equity FCF model',
      'Regulatory capital (Basel III) constrains leverage and distributions',
    ],
    modelAnswer: `Banks are fundamentally different from industrial companies, and the standard EV/EBITDA approach doesn't work. For a bank, debt — deposits and wholesale funding — is the raw material of the business, not just a capital structure choice. You can't meaningfully separate financing from operations.

The primary multiples for banks are P/E and Price-to-Tangible Book Value — P/TBV. P/TBV is particularly useful because it compares the market value of equity to the book value of tangible equity. A bank trading above 1x P/TBV is pricing in franchise value and future returns above cost of equity; below 1x implies the market doesn't believe the bank can earn its cost of equity.

The key value driver is ROE versus cost of equity. If a bank earns 15% ROE against a 10% cost of equity, it deserves a significant P/TBV premium. If ROE is 8% and cost of equity is 12%, it should trade below book.

For DCF, I'd use a dividend discount model or equity free cash flow model, where I'm discounting distributable earnings to equity holders. The discount rate is cost of equity, not WACC, because we're valuing equity directly.

Other key metrics: net interest margin — the spread between lending and funding rates, which has expanded significantly with rising rates — CET1 ratio measuring capital adequacy under Basel III, and non-performing loan ratios indicating asset quality. In a recessionary scenario, credit quality deterioration is the key risk.`,
    tips: ['Know the current NIM environment and how rate cuts affect bank earnings going forward'],
  },
  {
    id: 'IB_T_018', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is a convertible bond and why would an issuer choose it over straight debt or equity?',
    keyPoints: [
      'Convertible: bond with option for holder to convert into equity at preset price',
      'Issuer benefits: lower coupon than straight debt (equity option has value)',
      'Dilution is deferred — only occurs if conversion happens',
      'Used by growth companies: lower interest cost, option premium funds it',
      'Investor gets downside protection (bond floor) + upside (equity option)',
    ],
    modelAnswer: `A convertible bond is a hybrid instrument — it pays a coupon like a bond, but gives the holder the option to convert into equity at a predetermined conversion price. The bondholder essentially holds a straight bond plus a call option on the company's stock.

From the issuer's perspective, the big advantage is a lower coupon. Because the equity option has value — investors will pay for the upside exposure — they accept a lower interest rate than they would on a straight bond. For a growth company that might otherwise pay 8% on high yield debt, a convertible might price at 2-3%, massively reducing interest expense.

The other benefit is deferred dilution. Unlike issuing equity outright, conversion only happens if the stock price appreciates above the conversion price. If the stock stays flat or falls, you've raised cheap debt with no dilution. If it rises, you've effectively issued equity at a premium to today's price.

Companies that use convertibles are typically high-growth, where equity volatility is high (making the embedded option more valuable) and where management wants to avoid near-term dilution at what they consider a low stock price.

From an investor's perspective, convertibles offer a "best of both worlds" profile: bond-floor protection if the stock falls (you still get your principal back), plus equity-like upside if the stock rises. Hedge funds often trade the volatility embedded in the convertible rather than the directional equity bet.`,
    tips: ['Know bond floor: PV of cash flows discounted at straight debt rate, ignoring the conversion feature'],
  },

  // ── IB Capital Markets & Process ─────────────────────────────────────────
  {
    id: 'IB_T_019', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'Walk me through the IPO process from mandate to listing.',
    keyPoints: [
      'Banks selected, mandate signed, deal team formed',
      'Due diligence, drafting prospectus (registration statement)',
      'Cornerstone investors, pilot fishing',
      'Roadshow (2 weeks), bookbuilding, pricing',
      'Listing, stabilisation (greenshoe option)',
    ],
    modelAnswer: `An IPO runs roughly six to nine months from mandate to listing, though compressed timelines are possible.

It starts with the company selecting its banks — typically a bookrunner and co-managers — through a bake-off process. Once mandated, the bank's team embeds with the company's management and finance team to do deep due diligence.

The central document is the prospectus — a comprehensive disclosure document covering the business, financials, risk factors, and use of proceeds. This goes through multiple drafts and is filed with the regulator, FCA in the UK or SEC in the US.

Pre-marketing starts with pilot fishing — informal conversations with a select group of large institutions to gauge appetite and preliminary valuation. This informs the price range.

Then the roadshow. Management travels — and increasingly presents virtually — to institutional investors over two weeks, pitching the story. Investor feedback goes into the bookbuild: which investors want how many shares at what price.

Pricing happens the night before listing. The lead banks set the final price based on demand from the book. On listing day, the stock starts trading on the exchange.

Banks also manage post-IPO price stabilisation — the greenshoe option allows them to buy back shares in the aftermarket to support the price if it falls below the issue price.`,
    tips: ['Know the difference between primary (company raises capital) and secondary (existing shareholders sell) in an IPO'],
  },

  // ── IB Behavioural (more) ────────────────────────────────────────────────
  {
    id: 'IB_B_007', type: 'IB', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you had to learn something complex very quickly. How did you approach it?',
    keyPoints: [
      'Specific example with a genuine knowledge gap',
      'Structured approach to learning: break it down, prioritise, use resources',
      'Show initiative — didn\'t wait to be taught',
      'Outcome: applied the learning effectively',
    ],
    modelAnswer: `During my debt advisory internship at Tatsu Partners, I was asked to work on an analysis for a client considering a high yield bond refinancing. I had a reasonable understanding of investment grade debt from my coursework and PE internship, but high yield structures — covenants, call schedules, make-whole provisions — were genuinely new to me.

I didn't want to slow the team down, so I took a structured approach. First, I spent two evenings going through the LSTA and ISDA primer materials and a few key high yield prospectuses from recent comparable transactions the team had worked on. I built a one-page cheat sheet of the key structural features — call protection periods, non-call provisions, restricted payments baskets, EBITDA add-backs — so I could reference them quickly.

I also asked the associate above me for 20 minutes to walk through one specific clause I was uncertain about — the EBITDA definition — because that was directly relevant to the analysis I was producing. I framed it as a specific question rather than a broad "explain everything to me", which I think worked better for both of us.

By day three, I was drafting the covenant comparison table myself and flagging structural differences that were relevant to the client's situation.

What I learnt is that the fastest way to get up to speed on technical material is to start with the application — have a specific output you're trying to produce, then learn precisely what you need to produce it well.`,
    tips: [],
  },
  {
    id: 'IB_B_008', type: 'IB', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you made a mistake. What happened and what did you do?',
    keyPoints: [
      'Own the mistake — don\'t deflect or minimise',
      'Show what you did to fix it and contain the damage',
      'Reflection: what did you change as a result?',
      'Pick a real example that shows judgement in the recovery',
    ],
    modelAnswer: `During my PE internship, I was building a three-statement model for an initial screen on a potential acquisition. I had the revenue projections linked to the income statement correctly, but when I built the balance sheet I made an error in the cash flow reconciliation — specifically, I had working capital flowing the wrong direction, which caused the balance sheet to mismatch by about £4 million across the projection period.

I only caught it when I was reviewing the final output and the closing cash balance had an implausibly large swing in year three. Rather than trying to silently fix it before anyone saw, I immediately flagged it to the analyst I was working with, explained exactly what I'd done wrong, and told him I was fixing it.

I rebuilt that section from scratch — not just patching the formula, but reworking the logic to make sure I understood why working capital moves the way it does through the cash flow statement. I presented him with a revised model within two hours with a brief note explaining the error and the fix.

His response was actually positive — he appreciated both the transparency and the fact that I'd caught it myself and fixed it cleanly. He also pointed out a second, smaller formula error I hadn't noticed, which was a good reminder that self-review under pressure can miss things.

Since then, I've built a checklist for model review: balance sheet balance, cash flow ties to balance sheet, sense-check outputs against industry benchmarks. I've caught several small errors before they became bigger problems.`,
    tips: ['Never give a fake or trivial "mistake" — interviewers can tell, and it makes you seem self-serving'],
  },

  // ── PE Technical (more) ──────────────────────────────────────────────────
  {
    id: 'PE_T_006', type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is a management buyout (MBO) and what makes it different from a regular PE deal?',
    keyPoints: [
      'MBO: incumbent management team leads the buyout, usually backed by PE',
      'Management\'s knowledge of the business reduces due diligence risk',
      'Management rollover equity aligns incentives',
      'Risk: management may have conflicting interests (as buyer and seller representative)',
      'Banks sometimes more willing to lend on MBO (management credibility)',
    ],
    modelAnswer: `An MBO is a leveraged buyout where the target company's existing management team acquires the business, usually backed by a PE sponsor who provides the majority of the equity capital. Management typically invests their own capital — often a meaningful portion of their net worth — and receives a larger equity stake than they'd get as pure employees.

What makes MBOs attractive from a PE perspective is information asymmetry in your favour. The management team understands the business, its customers, its cost structure, and its risks far better than any external buyer. That reduces due diligence risk and typically means the 100-day plan is already formulated before the deal closes.

The alignment is also stronger. When management has a significant portion of their personal wealth tied up in the business alongside the PE firm, their interests are very directly aligned with creating value. The carried interest structure further incentivises the outcome.

The tension in MBOs is governance. The management team is both the operator and, in effect, the seller's representative in negotiations — because they have information the PE sponsor doesn't have. This conflict of interest means independent advisors are critical, and the PE sponsor needs to do independent diligence on the management's own assumptions.

Lenders tend to view MBOs favourably for the same reason as PE: proven management with skin in the game reduces operational risk, which translates to stronger credit metrics and sometimes better lending terms.`,
    tips: ['Know how management rollover equity works — management exchanges their equity in the target for equity in the NewCo (holdco)'],
  },
  {
    id: 'PE_T_007', type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is the J-curve in private equity and why does it matter to LPs?',
    keyPoints: [
      'J-curve: PE fund shows negative returns in early years, positive in later years',
      'Cause: management fees + early costs, before exits materialise',
      'Cash flows: capital calls front-loaded, distributions back-loaded',
      'LPs need to model for negative near-term cash flows',
      'DPI (distributions to paid-in) vs TVPI — DPI more meaningful in early years',
    ],
    modelAnswer: `The J-curve describes the typical return profile of a PE fund over its life. In the early years — typically years one through three — the fund shows negative returns. This is because management fees are being charged from day one, but the portfolio companies haven't had time to appreciate in value and no exits have happened yet. The fund is drawing down capital and investing it, but there's nothing in the "distributions" column yet.

As the portfolio matures — years four through seven — the fund manager begins to realise investments. EBITDA has grown, the portfolio has been professionalised, and the debt has been paid down. Exits start to generate distributions that exceed the capital originally invested.

The result when you plot it looks like a J: initial dip below zero, then a recovery and upswing into positive territory.

This matters enormously for LPs because of liquidity planning. An LP — a pension fund, endowment, or family office — needs to model for significant capital outflows in years one through five, with no inflows to offset them. The LP must hold liquid assets elsewhere to fund capital calls. Getting this wrong can create a liquidity crisis, which is what happened to some over-committed LPs in 2008.

It also affects how you interpret performance metrics early in a fund's life. IRR and TVPI look poor in years one to three even for a great fund. DPI — distributions to paid-in capital — is the most meaningful metric in later years because it captures actual cash returned, not paper marks.`,
    tips: ['Know the denominator effect — PE allocation appears to grow as public markets fall, forcing LPs to sell PE stakes'],
  },
  {
    id: 'PE_T_008', type: 'PE', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 75,
    text: 'What is a dividend recapitalisation and how does it affect IRR vs MOIC?',
    keyPoints: [
      'Dividend recap: portco borrows additional debt, proceeds paid to PE sponsor as dividend',
      'Returns capital to LP earlier → improves IRR (time value)',
      'MOIC unchanged in cash terms (same total return)',
      'Increases leverage → increases risk to portco and remaining equity',
      'Controversial: extracts value before exit, can leave portco over-levered',
    ],
    modelAnswer: `A dividend recapitalisation is when a PE-owned portfolio company takes on additional debt and uses the proceeds to pay a dividend to its PE sponsor. The sponsor is essentially extracting some of their invested capital before a formal exit.

The impact on IRR versus MOIC is an interesting one that interviewers love. A dividend recap improves IRR but doesn't necessarily change MOIC.

Here's why. MOIC is total return divided by invested capital. If you invested £100m and ultimately receive £300m total — £100m dividend recap plus £200m at exit — your MOIC is 3x regardless of timing. But IRR is annualised, so receiving £100m back in year two rather than year five dramatically improves the IRR on that portion of capital, because you can reinvest it earlier.

In practice, PE firms use dividend recaps when:
- The portco has performed well and generates excess cash
- Exit conditions aren't ideal but they want to return LP capital
- They want to improve the IRR of an older fund that's approaching the end of its life

The controversy around dividend recaps is real. From the portco's perspective, you're increasing leverage on a business that's performing well — potentially jeopardising that performance if conditions deteriorate. Lenders and rating agencies look at dividend recaps very carefully. And from an LP perspective, while you like getting capital back early, you're also aware that over-levering the portco increases risk of a future write-down.`,
    tips: ['Dividend recaps have been common in PE — know a real example from a public fund'],
  },

  // ── AM Technical (more) ─────────────────────────────────────────────────
  {
    id: 'AM_T_005', type: 'AM', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is factor investing and name five key equity factors with their rationale.',
    keyPoints: [
      'Factor investing: systematic exposure to characteristics that explain returns',
      'Value: cheap stocks outperform expensive ones long-term',
      'Momentum: stocks that have risen tend to keep rising (medium term)',
      'Quality: high ROIC, low leverage, stable earnings outperform',
      'Low volatility: lower beta stocks outperform on risk-adjusted basis',
      'Size: small caps outperform large caps long-term (Fama-French)',
    ],
    modelAnswer: `Factor investing is a systematic approach where you build portfolios based on characteristics — factors — that have been empirically shown to explain differences in expected returns across stocks over time.

The original framework was Fama-French: market beta (CAPM), size — small caps outperform large caps — and value — cheap stocks outperform expensive ones. Research since then has identified additional factors that are robust across markets and time periods.

Value: buying stocks with low P/E, P/B, or EV/EBITDA relative to the market. The rationale is that markets systematically overprice growth and underprice distressed-but-viable businesses. The risk premium compensates for the discomfort of holding out-of-favour stocks.

Momentum: stocks that have outperformed over the past 12 months (excluding the most recent month to avoid reversal) continue to outperform over the next 3-12 months. This is behavioural — investors are slow to update their views on positive news.

Quality: companies with high return on invested capital, clean balance sheets, and stable earnings outperform. This makes intuitive sense: durable business quality creates compounding.

Low volatility: low-beta stocks have historically delivered superior risk-adjusted returns, which is counterintuitive under CAPM but reflects the fact that many institutional investors are constrained to be fully invested, creating demand for high-volatility stocks.

In practice, multi-factor portfolios tend to have better risk-adjusted returns and lower correlation to each other than single-factor exposures, because the factors tend to work at different points in the cycle.`,
    tips: ['Know when each factor works: value does well in recoveries; quality in downturns; momentum in trending markets'],
  },
  {
    id: 'AM_T_006', type: 'AM', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'How do you construct a concentrated equity portfolio? What is your process for position sizing?',
    keyPoints: [
      'Start with bottom-up stock selection based on variant perception',
      'Position size reflects conviction × expected return / risk',
      'Concentration in highest-conviction ideas, diversify across uncorrelated factors',
      'Portfolio-level risk management: avoid crowded trades, sector concentration',
      'Kelly criterion concept — size to maximise geometric returns',
    ],
    modelAnswer: `Portfolio construction starts after stock selection — you've identified ten or fifteen ideas you like, and now you need to decide how much of each to own.

My framework for position sizing is: conviction multiplied by expected return-to-risk ratio. The highest-conviction positions with the clearest upside-to-downside profiles deserve the largest weights. A position where I have high confidence in a 30% upside and define a clear 10% downside would be sized 2-3 times larger than one where the thesis is more speculative.

In practice, I think about sizing in three tiers. Core positions — ideas with the strongest conviction and most asymmetric risk-reward — might be 8-12% of the portfolio. Meaningful positions with good conviction but more uncertainty would be 4-7%. Smaller, higher-risk or more speculative ideas would be 1-3%.

The key discipline is thinking about correlation. Owning five similar value names in European financials isn't diversification — it's concentration with extra steps. I want my ideas to be driven by different fundamental catalysts: one might be a regulatory re-rating, another an earnings revision, a third a sector rotation. If I'm wrong on the macro, I don't want to be wrong on all of them simultaneously.

I also think actively about what I'd do if a position goes against me. At what point is my thesis broken versus the market being early? Having a pre-defined stop-loss process prevents the common mistake of doubling down on a deteriorating thesis.`,
    tips: ['Interviewers love asking about position sizing — it reveals how you think about risk vs reward'],
  },
  {
    id: 'AM_T_007', type: 'AM', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 75,
    text: 'Walk me through how you would analyse a company\'s free cash flow quality.',
    keyPoints: [
      'FCF = operating cash flow − CapEx',
      'Compare FCF to EBITDA/net income — divergence signals quality issues',
      'Working capital: rising DSO/inventory can mask poor earnings quality',
      'CapEx: maintenance vs growth CapEx; capitalisation policies',
      'One-off items, non-cash charges, related party transactions',
    ],
    modelAnswer: `Free cash flow quality analysis is about understanding whether a company's reported earnings and cash flows are a reliable indicator of underlying performance — or whether they're being managed or distorted.

The starting point is the reconciliation between net income and operating cash flow, and then from operating cash flow to free cash flow after CapEx. If a company reports strong earnings but weak cash conversion, something is wrong.

Working capital is the first place to look. Rising days sales outstanding — receivables growing faster than revenue — can indicate a company is channel-stuffing or has customers deferring payment. Rising inventory relative to COGS might indicate product isn't selling as fast as reported. These working capital build-ups absorb cash and will eventually reverse.

CapEx analysis is equally important. Companies can boost near-term earnings by capitalising costs that should be expensed. Software development costs, subscriber acquisition costs, and certain R&D can be treated differently across companies. I want to understand maintenance CapEx — what it costs just to keep the business running — versus growth CapEx, which is investment in future earnings.

For a red flag audit: I look at non-cash revenue items, related-party transactions which can park losses off-balance-sheet, recurring "one-off" charges that inflate adjusted EBITDA, and the difference between book and tax income — a big divergence suggests aggressive accounting.

The gold standard is a company that generates FCF consistently above its net income, because it means working capital is a source of cash (negative working capital businesses like Amazon) and CapEx is productive.`,
    tips: ['Altman Z-Score and Beneish M-Score are quantitative forensic accounting tools worth knowing'],
  },
  {
    id: 'AM_T_008', type: 'AM', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What is the difference between alpha and beta, and how do you think about generating alpha?',
    keyPoints: [
      'Beta: return from market exposure (systematic, not skill-dependent)',
      'Alpha: return in excess of what beta exposure explains (skill-based)',
      'True alpha is rare and should be persistent across different markets',
      'Sources of alpha: information edge, analytical edge, behavioural edge',
      'Active share: measure of how different portfolio is from benchmark',
    ],
    modelAnswer: `Beta is the return you earn from simply being exposed to market movements — if the market is up 10% and your portfolio has a beta of 1.2, you'd expect to be up 12%. That's not skill, it's just leveraged market exposure. Anyone can buy an index fund and get beta.

Alpha is the residual return after accounting for all beta exposures. It's what you've earned above and beyond what your factor exposures would predict. True alpha is returns generated through skill — stock picking, timing, risk management — that can't be replicated by buying a cheap index fund or factor ETF.

The challenge is that alpha is genuinely difficult to generate consistently. Most active managers don't beat their benchmarks after fees over long periods, partly because the market is highly competitive and arbitrage removes most obvious mispricings quickly.

Where alpha can come from: an information edge — knowing something material before others, within legal bounds — is increasingly rare in public markets. An analytical edge is more durable: processing the same public information better, building more accurate models, or identifying non-obvious connections between data points. A behavioural edge is perhaps the most sustainable: taking the opposite side of emotional, irrational market behaviour — buying aggressively when everyone is panicking, selling when everyone is euphoric.

In practice, for a long-only manager, active share — how different your portfolio is from the benchmark — is a prerequisite for alpha generation. Closet indexing with high fees is the worst of all worlds.`,
    tips: ['Know the literature: Cremers & Petajisto (2009) on active share; Fama & French on factor models'],
  },

  // ── HF Technical (more) ─────────────────────────────────────────────────
  {
    id: 'HF_T_004', type: 'HF', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 75,
    text: 'What is merger arbitrage and how would you construct a merger arb position?',
    keyPoints: [
      'Merger arb: long target at discount to deal price, short acquirer if stock deal',
      'Spread compensates for deal risk (break risk, timing risk)',
      'Cash deals: simpler, just long target; annualised spread is return',
      'Stock deals: ratio-based hedge — short acquirer in proportion to exchange ratio',
      'Key risks: regulatory rejection, financing failure, target performance deterioration',
    ],
    modelAnswer: `Merger arbitrage is an event-driven strategy that captures the spread between a target company's current stock price and the announced deal price. When a deal is announced — say Company A acquires Company B at £40 per share — Company B's stock typically trades to £38 or £39 rather than immediately at £40. That discount compensates you for the risk that the deal breaks.

For a cash deal, the position is straightforward: buy Company B at £38, targeting £40 at close. Your annualised return depends on the spread and the expected time to close. If the deal closes in three months, a £2 spread on a £38 investment is about 2.1% absolute, or roughly 8.5% annualised.

For a stock deal with a fixed exchange ratio — say 1.5 shares of Company A for each Company B share — you go long Company B and short 1.5 times Company A's shares per Company B share you own. This hedges your exposure to Company A's stock price movements and isolates the deal spread.

The key risk is deal break. If the merger is terminated — due to regulatory rejection, financing failure, adverse target performance, or shareholder votes — the target stock typically falls back to its pre-announcement price, which could mean a 20-40% loss in a matter of days. Annualised, this is catastrophic.

So merger arb is really about estimating break probability. If the market is pricing in a 90% probability of completion and you think it's 97%, the spread is wider than warranted and you buy. If you think regulatory risk is higher than priced, you reduce the position.`,
    tips: ['Know the FTC/CMA deal review process and where current regulatory risk is highest (tech, pharma consolidation)'],
  },
  {
    id: 'HF_T_005', type: 'HF', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'Explain a pairs trade. When would you use it and what are the risks?',
    keyPoints: [
      'Pairs trade: long one stock, short a related stock to isolate relative performance',
      'Market-neutral: removes sector/market beta from the trade',
      'Based on a thesis that the spread between the two will converge',
      'Risk: spread diverges further before converging (timing risk)',
      'Selection: need fundamental reason for divergence, not just statistical mean reversion',
    ],
    modelAnswer: `A pairs trade involves going long one stock and short a closely related stock simultaneously, with the goal of profiting from relative performance rather than absolute market direction. Because you're both long and short, you've neutralised most market and sector beta — your P&L depends almost entirely on one stock outperforming the other.

A classic example: if you believe BP is structurally better positioned than Shell due to a superior refining margin outlook, but both have sold off together in a broad energy decline, you'd go long BP and short Shell. If you're right, BP outperforms Shell regardless of whether oil prices go up or down.

The mechanics: you size the positions to be roughly dollar-neutral (or beta-neutral, depending on the structure), so a 1% move in the sector doesn't hurt you in aggregate.

The thesis for a pairs trade needs to be fundamental, not just statistical. Mean reversion of a historical spread is too easy to exploit and quickly gets arbed away. What works is having a specific view: one company has better management, is taking market share, has a catalyst coming that the other doesn't, or is more exposed to a favourable regulatory change.

The main risk is that the spread moves against you before your thesis plays out. A pairs trade can be right on direction but wrong on timing — if the market exacerbates the divergence before it converges, you face mark-to-market losses and potentially stop-outs before being proved right. Position sizing and stop-losses are critical.`,
    tips: ['Know how to calculate the hedge ratio — dollars long vs dollars short, accounting for beta differences'],
  },

  // ── Commercial awareness ─────────────────────────────────────────────────
  {
    id: 'COM_003', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is happening in private credit markets and why has the asset class grown so dramatically?',
    keyPoints: [
      'Private credit: direct lending by non-bank lenders (credit funds, BDCs)',
      'Grown from ~$500bn AUM in 2015 to ~$1.7tn today',
      'Bank retreat from leveraged lending post-2008 regulation created gap',
      'Higher yields vs public credit; illiquidity premium',
      'Key risk: credit quality in downturn, lack of liquidity for investors',
    ],
    modelAnswer: `Private credit has been one of the most dramatic growth stories in finance over the past decade. Assets under management have grown from roughly $500 billion in 2015 to around $1.7 trillion today, and the asset class has moved from a niche strategy to a core allocation for institutional investors.

The fundamental driver was regulatory. After the 2008 financial crisis, Basel III capital requirements made leveraged lending significantly more capital-intensive for banks. They pulled back from providing first-lien and second-lien debt to leveraged buyouts, particularly mid-market companies. Non-bank credit funds stepped into the gap, offering flexible, customised financing that banks couldn't or wouldn't provide.

Private credit offers several features that borrowers and investors value. For borrowers: certainty of execution, no public disclosure requirements, flexible covenant structures, and the ability to get deals done without a syndication process. For PE sponsors, having a long-term relationship with a credit fund that can quickly commit to finance a deal is a real competitive advantage.

For investors — typically pension funds, insurance companies, and endowments — private credit offers an illiquidity premium of 1-3% above public credit spreads for the same credit quality, plus floating rate coupons (typically SOFR plus spread), which have been very attractive in the rising rate environment.

The risk is two-sided. In a credit downturn, private credit portfolios will experience defaults, but unlike public bonds there's no liquid market for recovery. Recovery values depend on restructuring outcomes. And for the borrowers, today's floating rate debt becomes expensive if refinancing conditions tighten further.`,
    tips: ['Know the largest private credit managers: Ares, Blue Owl, Apollo, HPS, Blackstone Credit'],
  },
  {
    id: 'COM_004', type: 'IB', category: 'Commercial', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What is your view on the AI investment theme? Where does the value accrue?',
    keyPoints: [
      'Infrastructure layer: hyperscalers (MSFT, AMZN, Google) and chip makers (NVDA) capturing first wave',
      'Model layer: OpenAI, Anthropic — unclear long-term moats',
      'Application layer: who actually monetises AI productivity gains',
      'Risk of commoditisation at model layer; infrastructure more defensible',
      'Real economy impact: productivity, labour displacement, energy demand',
    ],
    modelAnswer: `AI is genuinely transformative, but as an investor the question isn't whether AI matters — it's who captures the economic value, and when.

The infrastructure layer has been the first clear winner. Nvidia's GPU dominance for AI training has driven extraordinary returns — the company went from $300bn to nearly $3tn market cap in two years. Hyperscalers — Microsoft, Google, Amazon — are capturing revenue through cloud AI services and are investing hundreds of billions in data centres. This capex wave is real and defensible in the medium term because of the capital intensity and data moat advantages.

The model layer is more contested. OpenAI and Anthropic are leading, but model capabilities are converging across providers faster than expected. The risk of commoditisation is real — if GPT-5 and Claude 4 and Gemini are functionally similar, pricing power dissipates. Long-term moats at the model layer require either proprietary data (hard to accumulate at scale), distribution (Microsoft has this via Office integration), or a regulatory/certification moat.

The application layer is where I think the most interesting opportunities will emerge over the next five years. Companies that embed AI into workflows — legal tech, healthcare diagnostics, financial analysis, software development — can deliver measurable productivity improvements and build switching costs with clients.

The honest uncertainty is timeline. AI productivity benefits are real but lumpy — and the current capex cycle might be ahead of monetisation. That's the bear case for the infrastructure stocks: if AI revenue doesn't catch up to the CapEx being spent, multiples compress hard.`,
    tips: ['Read Sequoia\'s AI revenue analysis and Anthropic/OpenAI revenue run rates — interviewers want current numbers'],
  },

  // ── Consulting ─────────────────────────────────────────────────────────
  {
    id: 'CON_B_002', type: 'Consulting', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Crack a mini case: a UK retailer\'s profits have fallen 30% in 12 months. Identify the issue.',
    keyPoints: [
      'Structure: revenue vs cost problem first',
      'Revenue: volume or price? Which categories?',
      'Cost: fixed or variable? What changed?',
      'External: market, competition, macro? Internal: execution?',
      'Hypothesis before data: propose most likely cause, then test',
    ],
    modelAnswer: `I'd structure this as a profitability problem and work through it in two branches: revenue and cost.

On the revenue side, I'd ask: is the revenue decline driven by volume — fewer transactions — or price — lower average basket? If volume, is it fewer customers, or the same customers visiting less frequently? And are all categories affected or is it specific product lines? That tells me whether it's a company-wide problem or a category management issue.

If it's price, that might suggest competitive pressure — discounting to stay competitive — or mix shift toward lower-margin products, or trading down by consumers in a cost-of-living squeeze.

On the cost side, has anything changed structurally? Have input costs risen — wages, logistics, energy, product costs? Has the company expanded its fixed cost base — new stores, headcount — while revenue declined? That's a particularly destructive combination because your operating leverage works against you.

Before I dig into data, my initial hypothesis based on what I know about UK retail over the past 12-18 months would be: consumer spending pressure from inflation, combined with structural shift to online channels that this retailer may not have executed well on. I'd expect to see margin pressure on food if it's a grocer, or discretionary volume decline if it's general merchandise.

The next data I'd want: revenue by category, volume and price splits, gross margin by product line, and a cost waterfall showing what's changed year over year. That narrows the problem to where to focus.`,
    tips: ['Consulting interviewers want to see structured thinking fast — MECE frameworks applied quickly'],
  },

  // ── Fit questions ────────────────────────────────────────────────────────
  {
    id: 'IB_F_001', type: 'IB', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What do you know about our recent deal activity and why does it interest you?',
    keyPoints: [
      'Name a specific deal from the last 12 months',
      'Explain the strategic rationale, not just the facts',
      'Express genuine curiosity about the transaction type or sector',
      'Tie it to why you want to work at this specific bank',
    ],
    modelAnswer: `I've been following [Bank]'s recent advisory work closely. One transaction that particularly stood out was [specific deal — e.g. "your advisory role on the merger between X and Y in the infrastructure sector last year"].

What interested me about it was the complexity of the regulatory approval process — infrastructure deals in that sector face both competition authority scrutiny and sector-specific regulatory oversight, and the way the deal was structured to address those concerns showed real creativity in deal structuring.

I also followed the broader strategic rationale closely. [Target company] brings [specific capability — e.g. "regulated asset base and long-term contracted cash flows"] which complements [acquirer's] position in [sector]. The synergy argument rested on [specific operational or financial logic], and I thought the premium paid of approximately [X]x EBITDA was [your view — justified/stretched] given [reasoning].

More broadly, that transaction reflects the kind of work I want to develop expertise in — cross-border M&A with regulatory complexity in a sector that's structurally important. I think [Bank's] franchise in [sector] is genuinely differentiated, and learning from the deal team that executed that transaction is one of the reasons I'm particularly interested in this group.`,
    tips: ['Do not improvise this in the interview — research the bank\'s recent deals thoroughly beforehand'],
  },
  {
    id: 'IB_F_002', type: 'IB', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'How do you manage your time when you have multiple competing deadlines?',
    keyPoints: [
      'Prioritisation: impact vs urgency matrix',
      'Communication: flag conflicts early, don\'t absorb silently',
      'Delegate where possible; ask for scope/quality guidance',
      'Specific example of managing competing demands effectively',
    ],
    modelAnswer: `I think about time management as an active process, not a passive one. When multiple deadlines compete, my first step is to make the conflict visible — to whoever has assigned the work — rather than absorbing it silently and hoping I can somehow do everything. A five-minute conversation early saves a crisis later.

Then I prioritise by impact and movability. Some deadlines are hard — a client presentation at 9am can't slip. Others are soft — an internal analysis that needs to be done "by end of week" might have a day of flex. Identifying which is which, and communicating clearly about it, is the core skill.

During my debt advisory internship, I had a situation where I was producing two deliverables simultaneously: a comparable transactions analysis for one deal team and a drafting exercise for a pitch book for another. Both were due the same afternoon. I flagged it to both seniors at the start of the day, got explicit guidance on which was the higher priority and which had the most flexibility, and then structured my morning to complete the critical path work on the higher-priority task first. I finished both on time, but the explicit communication upfront was what made it manageable.

I also think it's important to know when to ask for quality guidance. If I have ten hours of work and six hours of time, it's better to ask "what parts of this matter most?" than to produce ten hours of work at 60% quality across the board. Knowing what good looks like and where to focus is a skill in itself.`,
    tips: [],
  },

  // ── Consulting — Case ─────────────────────────────────────────────────────
  {
    id: 'CON_C_001', type: 'Consulting', category: 'Case', difficulty: 'Hard',
    prepTime: 30, answerTime: 120,
    text: 'Our client is a UK supermarket chain that has lost 4 percentage points of market share over the last three years, primarily to Aldi and Lidl. How would you diagnose the problem and recommend a response?',
    keyPoints: [
      'Segments market share loss by customer segment and geography',
      'Identifies fixed vs variable cost split as primary diagnostic',
      'Considers private label vs branded product mix shift',
      'Evaluates price gap vs discounters and willingness-to-pay thresholds',
      'Proposes specific response: value range, loyalty programme, format diversification',
      'Quantifies trade-offs between margin protection and volume recovery',
    ],
    modelAnswer: `I would start by disaggregating the 4 percentage points of market share loss. Not all share loss is equal — are we losing in convenience, online, or the main weekly shop? Are the losses concentrated in specific regions where Aldi and Lidl have opened new stores, or is it a national trend? The UK grocery market is about £220 billion, and discounters now hold roughly 18% combined share, up from under 10% a decade ago, so this is structural, not cyclical.

Next I would diagnose the cost position. The discounters operate with roughly 1,200 SKUs versus a traditional supermarket's 30,000-plus. That gives them dramatically lower supply chain complexity, lower warehousing costs, and higher inventory turns. Our client cannot match that cost structure without fundamentally changing their model, so the question is where to compete and where to concede.

I would segment the response into three tiers. First, launch or strengthen a value own-brand range on the 200-300 staple products where customers are most price-sensitive — milk, bread, pasta, tinned goods. Tesco's "Aldi Price Match" campaign is the template here. Second, double down on what discounters cannot easily replicate: fresh counters, premium ranges, online delivery with one-hour slots, and loyalty personalisation through data from a Clubcard-style programme. Third, review the store estate — if certain large-format stores in areas with new discounter openings are structurally unprofitable, consider downsizing or converting to convenience formats.

The key trade-off is margin erosion from price matching versus the volume you retain. I would model the breakeven: if matching on 300 key lines reduces gross margin by 80 basis points but retains £2 billion of at-risk revenue, the net impact is still strongly positive. The worst outcome is doing nothing and losing both volume and pricing power as the discounters continue to normalise.`,
    tips: [
      'Structure matters more than the "right answer" — show your framework clearly before diving into detail',
      'Reference specific UK grocery data points (Kantar share data, margin benchmarks) to show commercial awareness',
    ],
  },
  {
    id: 'CON_C_002', type: 'Consulting', category: 'Case', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'A hospital network wants to reduce average patient wait times by 40% without increasing staff headcount. Structure your approach.',
    keyPoints: [
      'Maps the patient journey to identify where wait time accumulates',
      'Distinguishes between capacity constraints and process inefficiency',
      'Considers demand management: triage, scheduling, diversion protocols',
      'Addresses staffing models and shift patterns as a lever',
      'Proposes metrics and monitoring for sustained improvement',
      'Acknowledges clinical safety constraints on speed',
    ],
    modelAnswer: `First, I need to define what we mean by wait time and where it sits in the patient journey. In a UK NHS trust context, the relevant waits are typically: A&E door-to-triage, triage-to-assessment, assessment-to-treatment, and treatment-to-discharge-or-admission. A 40% reduction target without adding headcount means we must find efficiency gains, not just throw resources at the problem.

I would start with data analysis: what does the current distribution of wait times look like by hour of day, day of week, and patient acuity? In most hospital networks, the longest waits cluster between 4pm and midnight when acute admissions peak but staffing follows a daytime-weighted rota. If that pattern holds, the first lever is demand smoothing — can we shift scheduled procedures earlier in the day, redirect low-acuity patients to urgent care centres, or implement a streaming model at triage that routes minors separately from majors?

The second cluster of interventions is capacity and throughput. Bed occupancy above 92% is the point at which flow breaks down — if our client is consistently above that, the wait time problem is fundamentally a discharge problem, not an arrivals problem. I would look at delayed transfers of care, social care availability for safe discharge, and whether a discharge lounge can free inpatient beds earlier in the day.

Third, I would examine staffing reallocation and skill mix. Without adding headcount, can advanced nurse practitioners handle a proportion of the assessments currently routed to registrars? Can diagnostic turnaround times be compressed by co-locating point-of-care testing? Restructuring shift patterns to match demand curves — more evening and weekend staff, fewer mid-morning — is a headcount-neutral lever.

Finally, any improvement programme needs measurement infrastructure — a real-time dashboard tracking the four wait intervals I mentioned, with escalation triggers when any individual pathway exceeds the target.`,
    tips: [
      'Healthcare cases test whether you can structure under constraints — always acknowledge patient safety and clinical governance',
      'Quantify where possible: UK A&E four-hour target, bed occupancy benchmarks, staffing ratios',
    ],
  },
  {
    id: 'CON_C_003', type: 'Consulting', category: 'Case', difficulty: 'Hard',
    prepTime: 30, answerTime: 120,
    text: 'A European airline is deciding whether to launch a low-cost subsidiary to compete with Ryanair and easyJet. Walk me through how you would evaluate this decision.',
    keyPoints: [
      'Analyses cannibalisation risk from parent carrier',
      'Evaluates cost structure gap: aircraft utilisation, crew costs, distribution',
      'Considers brand architecture and customer segment overlap',
      'Reviews precedents: Eurowings, Level, Transavia — success and failure patterns',
      'Sizes the addressable market on target routes',
      'Identifies key decision criteria: NPV, strategic defensive value, execution risk',
    ],
    modelAnswer: `This is fundamentally a "build vs buy vs partner" question wrapped in a competitive strategy case. The key tension is whether a low-cost subsidiary protects the parent from Ryanair and easyJet or cannibalises its own revenue at lower yields.

I would evaluate four dimensions. First, the strategic rationale: is the parent losing routes to Ryanair and easyJet? If so, which routes and what is the revenue at risk? The subsidiary should target routes where the parent either does not compete today or is losing money competing at full-service cost structures. Leisure routes to Southern Europe and North Africa are the typical sweet spot.

Second, the cost structure delta. A successful low-cost subsidiary needs unit costs (CASK excluding fuel) at least 30-40% below the parent. That means single aircraft type (typically A320neo), higher seat density (186-190 vs 150-160), no lounge access, no included baggage, direct online distribution cutting out GDS fees, and crew bases in lower-cost locations. Lufthansa's Eurowings achieved roughly a 35% CASK gap; IAG's Level struggled to get below 25% and was absorbed back.

Third, cannibalisation modelling. What percentage of the subsidiary's passengers would otherwise have flown the parent carrier at a higher fare? Industry data suggests 20-40% cannibalisation in overlapping markets. The net revenue test must account for this.

Fourth, execution risk and precedent analysis. The track record is mixed — Transavia works because KLM gave it genuine autonomy and distinct bases. Germanwings failed when it was neither fully low-cost nor fully integrated. The key success factor is operational independence with a separate AOC, distinct crew contracts, and a separate brand identity that does not dilute the parent.

My recommendation framework would be: if net present value is positive after cannibalisation, the route opportunity exceeds £500 million in addressable revenue, and the parent commits to genuine operational separation, proceed. Otherwise, consider codeshare partnerships with existing LCCs.`,
    tips: [
      'Show you understand the economics of airline cost structures — CASK, load factors, yield management',
      'Name specific precedents to demonstrate commercial awareness',
    ],
  },
  {
    id: 'CON_C_004', type: 'Consulting', category: 'Case', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Our client is a private university considering launching a fully online MBA programme. What factors should drive the go or no-go decision?',
    keyPoints: [
      'Assesses market size and competitive landscape for online MBAs',
      'Evaluates cannibalisation of existing on-campus enrolment',
      'Considers technology investment and content development costs',
      'Addresses accreditation, regulatory, and quality assurance requirements',
      'Analyses pricing strategy relative to on-campus and competitor programmes',
      'Examines brand risk if quality perception declines',
    ],
    modelAnswer: `The decision hinges on three strategic questions: is the online MBA market attractive, can this university win in it, and what are the risks to the core business?

On market attractiveness, the global online MBA market is growing at roughly 15-20% annually, driven by working professionals seeking career-change qualifications and international students priced out of on-campus programmes. The competition is intense — established players like Warwick, Imperial, and IE Business School already offer strong online MBAs, and US platforms like Coursera offer branded degrees from top-tier schools at lower price points. So the question is whether this university has a differentiated proposition — AMBA or EQUIS accreditation, employer network, or brand cachet that justifies a premium.

On capability to win, the core challenge is that great on-campus teaching does not automatically translate to great online pedagogy. The investment required is substantial: a learning management system, video production facilities, dedicated online tutors, and 24/7 student support for international time zones. I would estimate £3-6 million in upfront development for a fully online MBA, with ongoing costs of £1-2 million per year. The unit economics only work at scale — typically 150-plus students per cohort to break even, at fees of £15,000-£25,000.

On risks to the core business, the two key concerns are cannibalisation and brand dilution. If the online MBA is priced at £18,000 versus £40,000 on-campus, some applicants will trade down. The cannibalisation rate depends on how distinct the target segments are — if the online programme targets mid-career professionals with 8-plus years of experience, overlap with the full-time on-campus cohort (typically 3-5 years experience) is minimal. Brand dilution is harder to quantify but real — if the online experience is perceived as lower quality, it could erode the value of all degrees from the institution.

I would recommend a phased approach: launch with a specialist MBA concentration in the university's strongest area, target working professionals exclusively, price at a premium to MOOCs but below on-campus fees, and evaluate after two cohorts before scaling to a full generalist MBA.`,
    tips: [
      'Education cases are increasingly common — understand the economics of student acquisition, retention, and lifetime value',
      'Always consider accreditation constraints: AMBA, EQUIS, and AACSB all have specific requirements for online delivery',
    ],
  },
  {
    id: 'CON_C_005', type: 'Consulting', category: 'Case', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'A PE-backed restaurant chain with 50 locations wants to reach 200 within three years. Is this feasible, and what would need to be true?',
    keyPoints: [
      'Assesses unit economics: average revenue per site, four-wall EBITDA margin, payback period',
      'Evaluates capital requirements and funding gap against PE fund timeline',
      'Considers management bandwidth and organisational scaling challenges',
      'Analyses site selection pipeline and real estate availability',
      'Identifies supply chain and central kitchen scaling requirements',
      'Tests brand elasticity: whether the concept travels to new geographies',
    ],
    modelAnswer: `Quadrupling from 50 to 200 sites in three years means opening roughly 50 new locations per year — roughly one per week. That is aggressive but not unprecedented in UK casual dining. The question is whether the unit economics, capital structure, and organisation can support that pace.

Start with unit economics. I would need to know the average new-site investment (fit-out, equipment, pre-opening costs) — in UK casual dining this is typically £400,000-£800,000 per location depending on format. If we assume £600,000 per site, 150 new openings require £90 million of capital. With a PE backer, the question is whether the fund has reserved follow-on capital or whether the chain needs to self-fund from operating cash flow. At 50 sites generating, say, £1.5 million revenue each with 15% four-wall EBITDA, the chain produces roughly £11 million of EBITDA — not enough to self-fund £30 million per year of new openings plus debt service.

Second, I would test whether the concept is geography-dependent. If the existing 50 sites are concentrated in London and the South East, expanding to the Midlands and North requires a different customer profile, lower average spend, and potentially a modified menu. Brands that rely on a specific demographic cluster often struggle when they expand beyond their core catchment.

Third, management bandwidth. Going from 50 to 200 sites requires a completely different organisational structure — regional managers, a dedicated property team, a centralised training academy, and likely a central production kitchen to maintain food consistency at scale. The PE sponsor should expect to invest £2-3 million in central overhead before the sites generate incremental EBITDA.

My feasibility test: the plan works if new-site payback is under 24 months, the concept has proven demand outside its current core geography (ideally with 5-10 test sites already trading), the PE fund has committed follow-on capital of at least £60-70 million, and the management team has prior experience scaling a multi-site operation. If any of those conditions is not met, I would recommend a slower trajectory of 25-30 sites per year.`,
    tips: [
      'Growth cases in PE contexts require you to think like an investor — focus on returns, capital deployment, and execution risk',
      'Always test whether unit economics hold at scale, not just in the current estate',
    ],
  },
  {
    id: 'CON_C_006', type: 'Consulting', category: 'Case', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Estimate the annual revenue of all coffee shops in central London. Walk me through your sizing.',
    keyPoints: [
      'Defines central London clearly (Zone 1 or similar boundary)',
      'Uses a sensible approach: supply-side (number of shops x revenue per shop) or demand-side (population x consumption)',
      'States and justifies key assumptions with reasoning',
      'Arrives at a plausible order of magnitude with sanity check',
      'Acknowledges major sources of uncertainty',
    ],
    modelAnswer: `I will use a supply-side approach. Let me define central London as roughly Zone 1 and inner Zone 2 — the area within about three miles of Charing Cross.

Starting with the number of coffee shops. Central London has approximately 600,000 workers commuting in daily, plus roughly 200,000 residents and a floating population of tourists and visitors that averages perhaps 150,000 on any given day. Based on walking around central London, I would estimate there is roughly one coffee shop per 200 daytime population — that gives me approximately 4,750 coffee shops. Let me round to 5,000 for simplicity, which feels consistent with my experience of seeing a Costa, Pret, or independent on virtually every block.

Revenue per shop. A typical high-street coffee shop in central London probably serves 250-400 customers per day. Let me use 300 as an average, accounting for the mix of very high-traffic Pret locations and quieter independents. Average transaction value in London is about £4.50 — a coffee plus perhaps a pastry. That gives daily revenue of roughly £1,350 per shop. Over 360 trading days (most central London coffee shops open every day), that is approximately £485,000 per year per shop.

Total market: 5,000 shops times £485,000 equals roughly £2.4 billion per year.

Sanity check: the UK coffee shop market is estimated at about £4.5 billion nationally. Central London having roughly half of that seems plausible given the concentration of workers, tourists, and the higher price point. If anything, my estimate might be slightly conservative given the density of premium coffee shops in areas like the City and the West End.`,
    tips: [
      'Market sizing is about structured thinking, not precision — state your assumptions clearly and move forward',
      'Always include a sanity check against a known data point',
    ],
  },
  {
    id: 'CON_C_007', type: 'Consulting', category: 'Case', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: "Our client's EBITDA margins have dropped from 18% to 12% over three years despite flat revenue. Diagnose the likely causes and recommend next steps.",
    keyPoints: [
      'Decomposes margin decline into gross margin vs SGA vs other operating costs',
      'Investigates revenue mix shift towards lower-margin products or channels',
      'Examines input cost inflation and pricing power',
      'Considers operational inefficiency: headcount growth, underutilised capacity',
      'Checks for one-off costs versus structural deterioration',
      'Proposes diagnostic workstreams with specific data requests',
    ],
    modelAnswer: `Six hundred basis points of margin erosion on flat revenue is significant — that implies costs have grown by roughly 7-8% in aggregate while the top line has not moved. I would structure the diagnosis in three layers.

First, decompose where the margin went. Is it gross margin compression (COGS rising as a percentage of revenue) or SGA and overhead creep? If gross margin has held steady at, say, 45%, then the entire 600bp of EBITDA erosion is in operating expenses — which points to headcount inflation, facility costs, or discretionary spend growing unchecked. If gross margin has dropped, that points to input cost inflation, pricing erosion, or a revenue mix shift towards lower-margin products.

Second, investigate mix effects. Flat revenue can mask significant underlying shifts. If the client has lost high-margin product lines and replaced them with lower-margin volume, the revenue line stays flat but margins deteriorate. I would request a revenue bridge by product, channel, and customer segment for each of the three years to identify where the mix has shifted.

Third, examine cost structure for structural versus cyclical factors. Has headcount grown? By how much relative to revenue? Are there new cost centres — a digital transformation programme, new offices, compliance functions — that have added fixed costs without yet generating revenue? Or is this input cost inflation (raw materials, energy, logistics) that the client has been unable to pass through in pricing?

My hypothesis, given flat revenue with margin decline, is that this is most likely a combination of loss of pricing power and operating cost creep from investments that have not yet delivered returns. I would test this by requesting the gross margin bridge first, then the SGA walk, and within the first week of the diagnostic I would know whether this is primarily a revenue quality problem or a cost discipline problem.`,
    tips: [
      'Profitability cases reward structured decomposition — always start by isolating where the margin went before jumping to causes',
      'Use specific financial language: basis points, cost bridges, gross vs operating margin',
    ],
  },
  {
    id: 'CON_C_008', type: 'Consulting', category: 'Case', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How many electric vehicle charging points will the UK need by 2030? Size the requirement and identify the key assumptions.',
    keyPoints: [
      'Estimates the UK EV fleet size by 2030 using adoption curve assumptions',
      'Distinguishes between home charging and public charging demand',
      'Calculates charging frequency and duration to derive utilisation',
      'Considers different charging types: rapid, fast, destination, and on-street',
      'Sanity-checks against current infrastructure and government targets',
    ],
    modelAnswer: `I will work from the demand side: how many EVs will be on UK roads by 2030, and how much public charging infrastructure do they need?

Start with fleet size. The UK has roughly 33 million registered cars. The government banned new petrol and diesel car sales from 2035, and EVs currently represent about 20% of new car sales. Assuming new car sales of 1.8 million per year with EV share rising from 20% to 60% by 2030, that is roughly 4-5 million cumulative EV sales over the next five years, plus the existing fleet of about 1 million. So by 2030 I would estimate 5-6 million EVs on UK roads. Let me use 5.5 million.

Now, charging demand. Roughly 60-65% of UK households have off-street parking and can install a home charger. Those drivers do 80-90% of their charging at home and rarely need public infrastructure. The remaining 35-40% — roughly 2 million EV owners — depend heavily on public charging.

For public charging, assume each dependent EV needs roughly two public charging sessions per week, averaging 30-45 minutes on a rapid charger. With each rapid charger available roughly 12 hours per day and a target utilisation of 40-50%, each rapid charger can serve about 8-10 sessions per day. Two million EVs needing two sessions per week is 4 million sessions per week, or roughly 570,000 per day. At 9 sessions per charger per day, that requires about 63,000 rapid chargers. Add slower destination and on-street chargers at roughly a 3:1 ratio, and the total public charging network needs approximately 250,000-300,000 charge points.

Sanity check: the UK currently has about 70,000 public charge points. The government's target is 300,000 by 2030. My estimate aligns closely with that target, which gives me confidence the assumptions are in the right range.`,
    tips: [
      'Market sizing questions reward clear segmentation — splitting home vs public charging is the critical structural choice here',
      'Always state your assumptions explicitly so the interviewer can challenge specific inputs rather than the whole framework',
    ],
  },
  {
    id: 'CON_C_009', type: 'Consulting', category: 'Case', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'A B2B SaaS company has 85% gross margins but is EBITDA-negative. Should the board prioritise growth or profitability? Structure your recommendation.',
    keyPoints: [
      'Assesses burn rate, runway, and funding environment to determine urgency',
      'Evaluates competitive dynamics: whether slowing growth cedes market share',
      'Analyses unit economics: LTV/CAC ratio, payback period, net revenue retention',
      'Applies the Rule of 40 framework to benchmark current performance',
      'Considers market timing: is the window for category leadership closing?',
      'Proposes a specific recommendation with conditions and triggers',
    ],
    modelAnswer: `This is the central strategic question in SaaS and the answer is almost never purely one or the other. I would structure the recommendation around four factors.

First, runway and funding environment. How many months of cash does the company have at current burn? If it is under 18 months and the fundraising environment is difficult — which it has been since 2022 — profitability becomes existential, not optional. A company that runs out of cash cannot grow. I would calculate the path to breakeven: how much would growth need to slow to reach EBITDA-neutral, and what is the revenue growth rate at that point?

Second, unit economics. An 85% gross margin is excellent, but the question is what is happening below that line. If LTV/CAC is above 3x and payback period is under 18 months, the company is acquiring customers profitably — the EBITDA loss is coming from R&D and G&A investments that should generate operating leverage as revenue scales. That is a growth case. If LTV/CAC is below 2x or churn is above 15% annually, the company has a product-market fit or retention problem that growth will not solve.

Third, competitive dynamics. In winner-take-most SaaS categories — CRM, HRIS, DevOps tooling — slowing growth to achieve profitability can permanently cede market share to a better-funded competitor. In more fragmented categories with lower switching costs, the competitive penalty for slower growth is lower.

Fourth, I would apply the Rule of 40 as a benchmark: revenue growth rate plus EBITDA margin should exceed 40%. A company growing at 50% with a negative 15% EBITDA margin scores 35 — close to the threshold. Cutting growth to 30% to reach breakeven scores 30, which is worse. The Rule of 40 often shows that moderate growth with moderate losses outperforms either extreme.

My recommendation framework: prioritise growth if LTV/CAC exceeds 3x, runway exceeds 24 months, and the competitive window is still open. Prioritise profitability if runway is under 18 months or unit economics are deteriorating. In most cases, the answer is "efficient growth" — maintain 30-40% top-line growth while narrowing losses, not a binary choice.`,
    tips: [
      'SaaS cases require fluency in subscription metrics — LTV, CAC, churn, NRR, Rule of 40',
      'Show you can think like a board member weighing strategic trade-offs, not just an analyst presenting data',
    ],
  },
  {
    id: 'CON_C_010', type: 'Consulting', category: 'Case', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'A UK retailer is considering closing 30 of its 200 stores. How would you determine which 30 to close?',
    keyPoints: [
      'Defines a multi-criteria evaluation framework, not just profitability',
      'Considers store-level P&L including allocated and avoidable costs',
      'Analyses cannibalisation: how much revenue transfers to nearby stores',
      'Evaluates lease terms, closure costs, and timing constraints',
      'Accounts for strategic factors: brand presence, growth corridors, demographics',
      'Proposes a phased approach with decision criteria',
    ],
    modelAnswer: `This is an optimisation problem, not a simple ranking exercise. Closing the 30 worst stores by standalone profitability would be naive — I need to account for cannibalisation, closure costs, strategic value, and network effects.

I would build a framework with four evaluation layers. First, store-level contribution margin. Strip out allocated corporate overhead and look at each store's four-wall contribution: revenue minus COGS, staff costs, rent, utilities, and local marketing. This gives me the true avoidable loss from each store. Some stores that look unprofitable on a fully loaded basis are actually contribution-positive — closing them would not save the allocated costs but would lose the contribution.

Second, cannibalisation modelling. For each candidate store, I would estimate what percentage of its revenue would transfer to nearby stores versus being lost entirely. In dense urban areas, 40-60% transfer is realistic. In isolated locations, transfer might be only 10-20%. A store losing £200,000 per year but transferring 50% of its £3 million revenue to a nearby profitable store is a very different proposition from one with zero transfer potential.

Third, lease and closure costs. A store with a lease break in six months is dramatically cheaper to close than one locked into a 15-year lease with 10 years remaining and no break clause. I would map each store's lease profile, dilapidations liability, and redundancy costs to calculate the true NPV of closure.

Fourth, strategic filters. Some stores may be contribution-negative but strategically important — a flagship in a high-growth commuter town, or the only store serving a demographic segment the chain wants to expand into. These should be flagged for turnaround rather than closure.

The output is a ranked list where the top 30 for closure have: negative four-wall contribution, high revenue transfer potential to nearby stores, favourable lease terms, and no strategic rationale for retention. I would recommend closing in three waves over 12-18 months to manage operational complexity and learn from the early closures.`,
    tips: [
      'Operations cases reward structured multi-criteria thinking — resist the temptation to rank by one variable',
      'Always consider the implementation: phasing, stakeholder management, and reversibility',
    ],
  },

  // ── Consulting — Fit ──────────────────────────────────────────────────────
  {
    id: 'CON_F_003', type: 'Consulting', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Why consulting over other graduate career paths? Be specific about what excites you about the day-to-day work.',
    keyPoints: [
      'Articulates specific aspects of consulting work, not generic prestige',
      'Distinguishes consulting from banking, tech, corporate strategy',
      'References direct exposure to consulting work or consultants',
      'Shows understanding of the actual day-to-day: client interaction, problem structuring, team sprints',
    ],
    modelAnswer: `Three things draw me to consulting specifically, and each comes from direct experience rather than the brochure.

First, the problem variety. During my internship in debt advisory, I worked on transactions across healthcare, industrials, and real estate in the space of eight weeks. I found that the intellectual challenge of rapidly learning a new sector and identifying the three or four things that actually matter was the part of the job I found most energising. Consulting formalises that — every engagement is a new problem in a new context, and the skill is structured thinking, not domain-specific knowledge.

Second, the team dynamic. I have talked to several consultants at your firm and what struck me was the description of working in small teams of three to five people where everyone has genuine ownership of a workstream. In banking, junior analysts often execute specific cells in a model without seeing the strategic picture. In consulting, even at the analyst level, you are expected to have a hypothesis, test it, and present findings to the client. That ownership is what I want in my early career.

Third, the client exposure. I am drawn to roles where the work is ultimately about persuading someone to act differently — to restructure an operation, enter a market, or change a pricing strategy. Consulting puts you in front of decision-makers early. That is fundamentally different from, say, asset management where the output is an investment decision, or banking where the output is a transaction. I want my work to change how organisations operate, and consulting is the most direct path to that.`,
    tips: [
      'Be specific about consulting versus other paths you considered — interviewers want to know you have thought about this seriously',
      'Reference real conversations with consultants at the firm if possible',
    ],
  },
  {
    id: 'CON_F_004', type: 'Consulting', category: 'Fit', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Which of our recent published insights or case studies caught your attention, and why?',
    keyPoints: [
      'Names a specific piece of work, not a vague reference',
      'Explains what was interesting about the methodology or conclusion',
      'Connects it to their own interests or experience',
      'Shows genuine intellectual curiosity, not box-ticking',
    ],
    modelAnswer: `I read your firm's recent report on the future of UK high street retail. What caught my attention was not the headline conclusion — most observers agree physical retail is contracting — but the framework you used to segment high streets by their underlying economic function. You distinguished between "destination" high streets that serve as social infrastructure, "convenience" high streets serving residential catchments, and "commuter" high streets that depend on office footfall. That taxonomy changes the analysis entirely, because the interventions for each type are completely different.

I found it particularly interesting because it challenged the prevailing narrative that all high streets need the same solution — mixed-use redevelopment. Your analysis showed that some high streets should actually double down on retail if the underlying demographics and transport links support it. That kind of contrarian-but-evidence-based thinking is exactly the type of work I want to do.

I also noticed that the methodology drew on footfall data, commercial rent indices, and demographic projections — combining quantitative evidence with qualitative fieldwork. That blend of rigour and real-world observation is what I find most compelling about consulting as a discipline.`,
    tips: [
      'Do your homework — read at least three recent publications from the firm before the interview',
      'Show you engaged critically with the content, not just that you read the title',
    ],
  },
  {
    id: 'CON_F_005', type: 'Consulting', category: 'Fit', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How would your closest colleagues describe your working style, including your weaknesses?',
    keyPoints: [
      'Gives a specific and believable description, not a rehearsed pitch',
      'Includes genuine weakness, not a disguised strength',
      'Shows self-awareness and evidence of working on weaknesses',
      'Balances honest assessment with confidence',
    ],
    modelAnswer: `I think my closest colleagues would say I am reliable and structured — the person you give a complex task to when it needs to be done properly and on time. During group projects and my internship, I have consistently been the person who builds the project plan, sets the intermediate deadlines, and makes sure the team stays on track. I am naturally organised and I tend to think in frameworks, which means I often end up structuring the team's approach even before anyone formally assigns that role.

On the weakness side, I think they would say that I can be too focused on getting the analysis right at the expense of speed. In my internship, my manager once told me I had spent an extra hour refining a comparable companies table that was already good enough for the purpose. I was optimising for precision when the team needed "directionally correct by 3pm." That tendency towards perfectionism is something I have actively worked on — I now ask upfront what level of precision is needed and for when, and I try to deliver an 80% answer quickly rather than a 100% answer late.

I think they would also say I am not naturally the loudest voice in a room. In large group settings I tend to listen first and contribute when I have something specific to add, rather than thinking out loud. I have learned to compensate by being more deliberate about speaking early in meetings to establish presence, even if my initial comment is a structuring question rather than a finished thought.`,
    tips: [
      'The weakness must be real and specific — "I work too hard" is not a weakness',
      'Show you are actively managing the weakness, not just aware of it',
    ],
  },
  {
    id: 'CON_F_006', type: 'Consulting', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Where do you see yourself in five years, and how does consulting fit into that trajectory?',
    keyPoints: [
      'Shows a credible and specific career vision, not vague ambition',
      'Explains why consulting is the right foundation for that trajectory',
      'Demonstrates commitment to the consulting path for the medium term',
      'Balances ambition with realism about the learning curve',
    ],
    modelAnswer: `In five years, I want to be the person in the room who can take an ambiguous strategic problem, structure it, and drive a team to a recommendation that a board or management team will act on. That is ultimately what a senior associate or engagement manager in consulting does, and it is the skill set I want to build.

In the near term — the first two to three years — I want to develop core consulting craft: hypothesis-driven problem solving, financial modelling, client communication, and the ability to work effectively across unfamiliar industries. I am particularly drawn to financial services and private equity strategy work, given my background, but I am deliberately keeping my options open because one of the things I value most about consulting is the exposure to sectors I would not otherwise encounter.

By year five, I would aim to be leading workstreams and managing junior team members, with a developing point of view on one or two sectors. Whether I stay in consulting long-term or move to an operating role — in private equity portfolio operations or corporate strategy — depends on what I discover about myself over those years. But I am confident that the analytical rigour, client exposure, and breadth of problem-solving that consulting provides is the strongest possible foundation for any of those paths.

I want to be honest: I am not someone who will say "I see myself as a partner" at this stage, because I have not yet experienced the work. What I can say is that I am committed to investing fully in the first three to five years and making that decision from a position of knowledge, not speculation.`,
    tips: [
      'Avoid generic answers about "becoming a partner" — interviewers prefer honest, specific ambitions over rehearsed loyalty pledges',
      'Show that you have thought about why consulting specifically, not just prestige or optionality',
    ],
  },

  // ── Consulting — Behavioural ──────────────────────────────────────────────
  {
    id: 'CON_B_005', type: 'Consulting', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you had to influence a group that initially disagreed with your recommendation.',
    keyPoints: [
      'Describes the specific recommendation and why the group resisted',
      'Shows active listening and understanding of opposing perspectives',
      'Explains the influence tactics used: data, framing, coalition building',
      'Demonstrates outcome and what changed as a result',
    ],
    modelAnswer: `During a group project in my final year, our team was tasked with producing an equity research report on a UK mid-cap. I recommended we cover a company in the renewable energy infrastructure space — Greencoat UK Wind — because I believed the combination of regulated cash flows and ESG tailwinds made for a compelling thesis. The rest of the team wanted to cover a high-profile tech name because they thought it would be more "interesting" to present.

Rather than pushing my preference directly, I first asked each person what criteria mattered most to them: analytical depth, differentiation from other groups, and quality of available data. Once we agreed on those criteria, I reframed my recommendation against them. I showed that Greencoat had a transparent, model-friendly financial structure with publicly available regulatory filings, that no other group was likely to cover it (differentiation), and that the investment thesis required genuine analytical work on discount rates and inflation linkage rather than just summarising consensus.

I also acknowledged the legitimate appeal of the tech option and offered a compromise: we would include a comparative valuation section that contextualised Greencoat against a tech name, giving the team the breadth they wanted within the structure I was proposing.

The group came round. We produced what our tutor described as the strongest report in the cohort, partly because the company choice forced us to do original analytical work rather than rehashing sell-side notes. The lesson for me was that influence is not about winning the argument — it is about understanding what the other side values and showing that your proposal meets their criteria.`,
    tips: [
      'Use the STAR framework but focus heavily on the "how" of influence, not just the outcome',
      'Show self-awareness about your influence style and what you learned',
    ],
  },
  {
    id: 'CON_B_006', type: 'Consulting', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Describe a situation where you had to deliver a conclusion based on incomplete data. How did you handle the uncertainty?',
    keyPoints: [
      'Describes the specific data gap and what was missing',
      'Explains how they assessed which data was critical vs nice-to-have',
      'Shows structured approach to making assumptions and stress-testing them',
      'Demonstrates clear communication of confidence level and caveats to stakeholders',
    ],
    modelAnswer: `During my internship at a debt advisory boutique, I was asked to prepare a market sounding memo for a mid-market company exploring a refinancing. The challenge was that we had the company's management accounts but not their audited financials — the audit was still in progress — and we needed to approach lenders within the week because the existing facility matured in three months.

I started by identifying which data points were critical for lender decision-making at the indicative stage versus what could wait for the formal process. Lenders at the sounding stage primarily care about EBITDA trajectory, leverage, and cash conversion — they do not need audited precision. So I triangulated the management accounts against the prior year's audited figures, the company's bank statements (which we had), and industry benchmarks for margin and working capital seasonality.

Where the data was genuinely uncertain — specifically, the normalisation of a one-off insurance settlement that inflated reported EBITDA by about £800,000 — I presented the financials both including and excluding that item, with a clear note explaining the adjustment and our rationale. I also flagged to my principal that the working capital position looked unusually favourable and might not survive audit scrutiny, so we should present a range rather than a point estimate.

The result was that we approached six lenders with a memo that was transparent about its limitations. Four engaged substantively, and two provided indicative terms within ten days. The lesson was that in advisory, waiting for perfect data often means missing the window. The skill is knowing what level of precision each audience requires and being transparent about your confidence intervals.`,
    tips: [
      'This question tests consulting readiness — the ability to act under ambiguity is core to the job',
      'Always explain your reasoning about which assumptions you made and why',
    ],
  },
  {
    id: 'CON_B_007', type: 'Consulting', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you received critical feedback mid-project and how you responded.',
    keyPoints: [
      'Describes the specific feedback received',
      'Shows initial emotional response was managed professionally',
      'Explains concrete changes made in response',
      'Demonstrates improved outcome as a result of acting on feedback',
    ],
    modelAnswer: `Midway through my summer internship, my manager pulled me aside after I had presented a preliminary comparable companies analysis to the wider team. She told me that while my data was accurate, my presentation style was "too academic" — I was walking through every assumption and methodology choice instead of leading with the conclusion and letting the data support it.

My first instinct was to feel defensive — I had put significant effort into getting the methodology right and thought thoroughness would be valued. But I recognised that the feedback was about communication effectiveness, not analytical quality. In banking, time is the scarcest resource, and a senior who has three minutes does not need a tutorial on how I selected the peer group.

I restructured my approach for the next presentation two days later. I opened with the key finding: "Based on the precedent transactions analysis, the implied valuation range is 7.5-9.2x EBITDA, with the median at 8.3x." I then had the detailed methodology as backup slides in case anyone wanted to probe. I also started paying attention to how the senior associates presented in meetings — they always led with the "so what" and kept the "how" in reserve.

My manager noticed the shift immediately and mentioned it positively in my end-of-internship review. It was a relatively small piece of feedback but it fundamentally changed how I structure any communication — conclusion first, evidence on request.`,
    tips: [
      'Show you can separate your ego from your work and act on feedback quickly',
      'The best answers show the feedback created a lasting change, not just a one-time adjustment',
    ],
  },
  {
    id: 'CON_B_008', type: 'Consulting', category: 'Behavioural', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Describe a time when you identified a problem no one else had noticed and took the initiative to solve it.',
    keyPoints: [
      'Explains how they noticed the problem — what observation or data triggered it',
      'Shows initiative: acted without being asked',
      'Describes the specific solution implemented',
      'Quantifies or describes the impact of solving the problem',
    ],
    modelAnswer: `During my role as treasurer of the university investment society, I noticed that our weekly stock pitch sessions had declining attendance — down from 40 people to about 15 over the course of a term. The committee attributed it to "people losing interest after freshers' week" and treated it as normal attrition. But I dug into the feedback forms we collected and found a pattern: attendees said the pitches were "too similar" and "always the same large-cap tech stocks."

I proposed a structural change: instead of open-topic pitches, each week would have a theme that forced presenters into unfamiliar territory. We ran sessions on "UK small-caps under £500 million market cap," "short thesis only," "emerging market consumer," and "distressed credit." I also introduced a brief Q&A scoring system where the audience rated pitches on thesis clarity, variant perception, and risk awareness, with a termly leaderboard.

I created the theme calendar, wrote presentation guidelines for each theme, and recruited a few strong presenters to anchor the first themed sessions so the quality standard was visible from the start.

Attendance recovered to 35 within three weeks and stabilised at 30 for the rest of the year. More importantly, the quality of pitches improved meaningfully — people were researching sectors they would not otherwise have looked at. Two members told me the themed format was what convinced them to apply for spring weeks. The lesson was that diagnosing the root cause — content monotony, not disinterest — was the key to designing the right intervention.`,
    tips: [
      'Initiative stories should show you diagnosed the root cause, not just the symptom',
      'Quantify the impact wherever possible — attendance numbers, revenue, time saved',
    ],
  },

  // ── Consulting — Technical (sizing and analytical) ────────────────────────
  {
    id: 'CON_T_002', type: 'Consulting', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'What are the key drivers of profitability for a SaaS business versus a traditional software licensing model?',
    keyPoints: [
      'Identifies revenue recognition differences: recurring vs upfront',
      'Explains unit economics: CAC, LTV, churn, expansion revenue',
      'Contrasts gross margin profiles and cost structures',
      'Discusses cash flow timing implications',
      'Considers scalability and operating leverage differences',
    ],
    modelAnswer: `The fundamental difference is the revenue model, and that difference cascades through every aspect of the P&L and cash flow.

In a traditional licensing model, revenue is recognised largely upfront — a customer pays a licence fee, often with an annual maintenance contract at 18-22% of the licence value. The business looks like a series of large, lumpy transactions. Profitability is driven by the size and frequency of new licence deals, and the cost structure is weighted towards a large sales force capable of closing enterprise deals. Gross margins on licence revenue are very high — often 85-95% — but the business is cyclical because it depends on new customer acquisition each quarter.

In SaaS, revenue is recognised ratably over the subscription period, which means the business must invest upfront in customer acquisition (sales, marketing, onboarding) and recoup that investment over the customer lifetime. The key unit economics are CAC (customer acquisition cost), LTV (lifetime value), and the ratio between them — a healthy SaaS business targets LTV/CAC above 3x. The critical metric that licensing businesses do not have is churn: if monthly churn is 2%, that is 22% annual revenue leakage, which destroys unit economics regardless of how efficiently you acquire customers.

The profitability profile is therefore fundamentally different. SaaS businesses typically lose money in the early years as they invest in growth, then generate increasing operating leverage as the recurring revenue base compounds and sales and marketing spend as a percentage of revenue declines. Gross margins on SaaS are typically 70-80% — lower than pure licensing because SaaS includes hosting, infrastructure, and customer support costs that the licensing customer bore themselves.

The key insight for a consulting context is that valuing SaaS businesses requires different metrics — ARR growth, net revenue retention, and rule of 40 (growth rate plus margin) — versus traditional software where you would look at licence bookings, maintenance attach rates, and free cash flow conversion.`,
    tips: [
      'This is a good question to demonstrate commercial awareness of modern business models',
      'Use specific metrics and benchmarks to show depth, not just conceptual understanding',
    ],
  },


  // ─── BATCH 1: IB TECHNICAL ────────────────────────────────────────────────
  {
    id: 'IB_T_035', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 120,
    text: 'Walk me through a merger model step by step.',
    keyPoints: [
      'Combine income statements and apply purchase accounting adjustments',
      'Estimate synergies (revenue and cost) net of integration costs',
      'Calculate the pro forma share count after any equity consideration',
      'Compute pro forma EPS and compare to acquirer standalone EPS',
      'Determine whether the deal is accretive or dilutive and sensitise on key assumptions',
      'Bridge from equity value to purchase price including control premium',
    ],
    modelAnswer: `A merger model starts with the purchase price. You determine the total consideration — cash, stock, or a mix — and calculate the implied equity value, then add net debt to get enterprise value. You then allocate that purchase price: first to the fair value of identifiable net assets, and the remainder becomes goodwill. Any write-up of target assets creates additional D&A, which flows through the combined income statement.

Next, you combine the two income statements. You take the acquirer's standalone revenue and expenses, add the target's, then layer in synergies. Cost synergies typically include headcount reductions, procurement savings, and facility consolidations; revenue synergies are harder to quantify and are often haircut. You also subtract one-off integration costs, which are real cash outflows even if they're excluded from adjusted figures.

On the financing side, if the acquirer uses debt, you add interest expense at the applicable rate. If it issues equity, you increase the share count by the number of new shares at the deal price. Both affect earnings.

Finally, you calculate pro forma EPS — combined net income divided by pro forma shares — and compare it to the acquirer's standalone EPS. If pro forma EPS is higher, the deal is accretive; if lower, it's dilutive. You'd then sensitise on synergy levels, financing mix, and the purchase price multiple to stress-test the accretion/dilution outcome.`,
    tips: ['Interviewers want to see you understand purchase accounting — specifically goodwill and D&A write-ups', 'Always mention the sensitivity table as the output, not just the base case answer'],
  },
  {
    id: 'IB_T_036', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: "If a company's EBITDA drops 20% in year 2 of an LBO, walk me through the impact on returns.",
    keyPoints: [
      'Coverage ratio deterioration — interest cover and DSCR breach thresholds',
      'Leverage multiple increases as EBITDA falls, potentially triggering covenant violations',
      'Equity cushion erodes; equity value may approach zero at extreme leverage',
      'IRR impact: lower exit EBITDA multiplied by exit multiple compresses equity proceeds',
      'Potential equity cure provisions and PIK toggle mechanics',
      'Lender remedies: waiver negotiation, accelerated amortisation, or refinancing',
    ],
    modelAnswer: `In a typical leveraged buyout, you might enter at 5–6x EBITDA leverage. If EBITDA drops 20% in year 2, net debt is essentially unchanged — you've only made modest amortisation payments — so leverage jumps materially. If you entered at 5x on £100m EBITDA with £500m of debt, a 20% drop to £80m EBITDA pushes leverage to 6.25x. That's likely to breach maintenance covenants, which are commonly set at 5.5–6x, depending on the credit agreement.

On cash coverage, interest cover deteriorates similarly. If interest on £500m at a 7% blended rate is £35m and EBITDA falls to £80m, your interest cover drops from roughly 2.9x to 2.3x — potentially breaching a 2.5x covenant. At that point, you'd be in technical default and need to seek a waiver or cure.

The equity sponsor has options. They can inject additional equity — an equity cure — to bring the ratio back inside covenant. Alternatively, the deal may include a PIK toggle allowing interest to be deferred rather than paid in cash. Both options dilute returns significantly.

For IRR: if you exit at 5x EBITDA in year 5 on £80m rather than the originally projected £120m, exit enterprise value drops from £600m to £400m. After repaying £450m of residual debt, equity proceeds might be near zero — wiping out the return entirely. This illustrates why downside protection in LBO structuring — including EBITDA floors and headroom in covenant levels — is critical.`,
    tips: ['Quote specific leverage multiples and coverage ratios — it demonstrates real fluency', 'Mention the equity cure mechanism; it shows awareness of credit agreement mechanics beyond the headline model'],
  },
  {
    id: 'IB_T_037', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What are the main anti-trust considerations in an M&A transaction?',
    keyPoints: [
      'UK: CMA jurisdiction — share of supply test or turnover thresholds',
      'EU: European Commission for deals meeting EU Merger Regulation thresholds',
      'Market definition: product market and geographic market analysis',
      'Substantive assessment: substantial lessening of competition (SLC) in UK',
      'Phase I vs Phase II investigations and timetable implications',
      'Remedies: structural (divestments) vs behavioural undertakings',
    ],
    modelAnswer: `Anti-trust review is one of the most significant risks in any large M&A transaction and can materially affect timing and deal certainty. In the UK, the Competition and Markets Authority — the CMA — has jurisdiction if a deal meets either the turnover threshold (target UK turnover exceeds £70m) or the share of supply test (combined entity would hold 25% or more of supply or acquisition of a particular good or service in the UK). Since Brexit, the CMA operates independently of the EU Commission, so cross-border deals often require parallel filings.

The substantive analysis centres on whether a deal would result in a substantial lessening of competition. That starts with defining the relevant market — both product and geographic — and then assessing the competitive effects. Horizontal mergers between direct competitors attract the most scrutiny; vertical deals are assessed for foreclosure risks.

In terms of process, the CMA conducts a Phase I review — typically 40 working days — and clears the deal, accepts undertakings, or opens a Phase II investigation, which can extend to 24 weeks and involves a more intensive panel review. Phase II decisions can include prohibition or mandatory divestments.

Remedies are either structural — divesting overlapping businesses — or behavioural, such as access commitments or supply agreements. Regulators strongly prefer structural remedies as they are more certain and easier to monitor. Advisers need to flag anti-trust risk early in deal origination, as a blocked deal or lengthy review can be fatal to deal economics.`,
    tips: ['Distinguish clearly between CMA and EU Commission post-Brexit — interviewers will probe this', 'Knowing the difference between Phase I and Phase II shows real process knowledge'],
  },
  {
    id: 'IB_T_038', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'A company has £200m revenue growing at 8% annually. What is revenue in year 5? Walk me through the mental maths.',
    keyPoints: [
      'Compound growth formula: £200m × 1.08^5',
      'Year-by-year approximation: 8% on a growing base',
      'Rule of 72: 72 ÷ 8 = 9 years to double; in 5 years roughly 47% cumulative growth',
      'Precise answer: £200m × 1.469 ≈ £294m',
      'Cross-check via rough doubling logic',
    ],
    modelAnswer: `The formula is £200m multiplied by 1.08 to the power of 5. Rather than computing that precisely in my head, I'd use two complementary approaches to triangulate quickly.

First, the rule of 72: at 8% growth, the revenue doubles roughly every 9 years. After 5 years — about 55% of the way to doubling — cumulative growth is not 55% linearly, but compounding means it's closer to 47%. So revenue is approximately £200m × 1.47, giving roughly £294m.

Second, I can build it year by year: year 1 is £216m, year 2 is £233m, year 3 is £252m, year 4 is £272m, year 5 is £294m. Each step is prior year multiplied by 1.08 — the numbers are a bit easier to track if you round as you go.

The precise answer is £200m × 1.469, which is £293.9m — so £294m is the right answer. In an interview or on a deal, I'd always cross-check with the rule of 72 and a rough compound mental maths pass to sense-check any spreadsheet figure.`,
    tips: ['Show your working clearly — interviewers value process, not just the answer', 'The rule of 72 is a powerful shortcut worth memorising for any compound growth question'],
  },
  {
    id: 'IB_T_039', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is the difference between a stock deal and a cash deal? When would you recommend each?',
    keyPoints: [
      'Cash deal: immediate certainty for seller, no dilution of acquirer EPS base',
      'Stock deal: seller shares post-merger risk and upside; acquirer preserves cash',
      'Tax: cash deals typically trigger immediate capital gains for sellers; stock deals can be tax-deferred',
      'Signalling: stock issuance may signal acquirer believes its shares are overvalued',
      'EPS dilution: stock deals increase share count, diluting standalone EPS',
      'UK Takeover Code: offer documents, timetable, and mandatory offer thresholds apply equally',
    ],
    modelAnswer: `In a cash deal, the acquirer pays a fixed sum to target shareholders. This gives the seller certainty — they know exactly what they receive regardless of how the combined entity performs. From the acquirer's perspective, cash deals are simpler to execute but require funding: either from balance sheet cash, new debt, or a share issuance ahead of the acquisition. There is no share count dilution in the acquisition itself, which is beneficial for EPS.

In a stock deal, the acquirer issues new shares to target shareholders as consideration. The target shareholders become co-owners of the combined entity, sharing both the upside if synergies materialise and the downside if they do not. This risk-sharing element can make stock deals attractive to acquirers who are uncertain about integration outcomes.

On tax, cash deals typically trigger an immediate capital gains tax liability for selling shareholders. Stock-for-stock deals can be structured as tax-deferred reorganisations, which makes them more attractive to sellers in some circumstances — though in the UK, HMRC rules on share-for-share exchanges must be carefully followed.

Signalling also matters. Academic literature suggests that acquirers tend to use stock when their shares are relatively expensive — the market often interprets a stock deal as a sign of overvaluation, and acquirer shares frequently underperform post-announcement in all-stock deals. I'd recommend cash when the acquirer has strong balance sheet capacity or cheap debt, and stock when the acquirer's currency is elevated and risk-sharing with target shareholders is desirable.`,
    tips: ['Mention the Myers-Majluf adverse selection argument around equity issuance if you want to impress', 'UK Takeover Code context: under Rule 9, crossing 30% triggers a mandatory cash offer'],
  },
  {
    id: 'IB_T_040', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How do you calculate the cost of debt for a private company with no traded bonds?',
    keyPoints: [
      'Synthetic credit rating based on interest coverage and leverage ratios',
      'Benchmark against public comparables with known credit spreads',
      'Use indicative bank lending terms — UK leveraged loan market (SONIA + spread)',
      'Reference UK gilt yield as risk-free rate plus relevant credit spread',
      'Apply tax shield: after-tax cost of debt = pre-tax rate × (1 − tax rate)',
      'Triangulate across multiple methods as cross-check',
    ],
    modelAnswer: `For a private company without traded debt, you can't directly observe a market yield, so you estimate it through several approaches. The most rigorous is to assign a synthetic credit rating based on financial ratios — primarily interest coverage and net leverage — and then map that to a credit spread from published rating agency tables or Bloomberg data. If coverage is around 3–4x, that might suggest a BB rating, and you'd add the relevant BB spread over gilts.

Alternatively, I'd look at comparable public companies in the same sector with known bond yields or credit spreads. If listed peers trade at SONIA plus 350bps in the leveraged loan market, that's a strong indication of where a similarly positioned private company would borrow. In the UK leveraged market, most senior debt is priced at SONIA plus a margin that varies with leverage — typically 350–500bps for BB-rated credits.

You can also use the company's actual bank borrowing costs if disclosed — the interest rate on existing facilities is the clearest observable data point. Management accounts or facility agreements in a buy-side context will show this.

Finally, once you've estimated the pre-tax cost of debt, you apply the corporate tax shield: after-tax cost of debt equals the pre-tax rate multiplied by one minus the tax rate. For a UK company, corporation tax is currently 25%, so a 7% pre-tax cost of debt gives a 5.25% after-tax cost. I'd always cross-check across methods rather than relying on a single estimate.`,
    tips: ['Demonstrate awareness of the UK leveraged loan market convention of SONIA-based pricing', 'Mentioning the tax shield without being prompted signals you understand WACC mechanics deeply'],
  },
  {
    id: 'IB_T_041', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through accretion/dilution analysis. When is an acquisition dilutive?',
    keyPoints: [
      'Pro forma EPS = combined net income divided by pro forma share count',
      'Accretive if pro forma EPS > acquirer standalone EPS; dilutive if lower',
      'Key driver: earnings yield of target vs cost of acquisition financing',
      'All-stock deal: dilutive if target P/E > acquirer P/E',
      'All-cash deal: dilutive if after-tax interest cost of funding > target earnings yield',
      'Synergies can flip a dilutive deal accretive — show the breakeven synergy level',
    ],
    modelAnswer: `Accretion/dilution analysis compares the acquirer's standalone EPS to pro forma EPS after the acquisition closes. The calculation is straightforward: take the combined net income — acquirer plus target plus synergies, less incremental financing costs and integration charges — and divide by the pro forma share count. If that number is above the acquirer's standalone EPS, the deal is accretive; if below, it's dilutive.

The intuition behind when dilution occurs depends on the financing method. In an all-stock deal, you're exchanging acquirer shares for target shares. That's dilutive if the target is on a higher P/E multiple than the acquirer — meaning the target's earnings yield is lower than the acquirer's. An acquirer trading at 15x P/E acquiring a target at 20x P/E in an all-stock deal will almost certainly be dilutive before synergies.

In an all-cash deal funded by debt, the test is whether the after-tax interest rate on the acquisition financing is higher or lower than the target's earnings yield. If you borrow at 6% after-tax and the target's earnings yield is 5%, the deal is dilutive. If the target's earnings yield is 8% and you borrow at 5%, it's accretive.

The practical implication is that you should always show a synergy breakeven: the level of cost savings required to flip the transaction from dilutive to accretive. That gives the board a tangible hurdle to assess the plausibility of the deal rationale.`,
    tips: ['The P/E crossover rule for stock deals is a clean concept that impresses if delivered clearly', 'Always end by mentioning the breakeven synergy analysis — it shows you think like an adviser'],
  },
  {
    id: 'IB_T_042', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is a leveraged recapitalisation and why would a company do one?',
    keyPoints: [
      'Mechanics: company takes on significant new debt and returns proceeds to shareholders via special dividend or buyback',
      'Tax efficiency: interest is deductible, increasing the value of the debt tax shield',
      'Shareholder returns: monetises equity value without a full sale event',
      'Anti-takeover defence: higher leverage makes the company less attractive to acquirers',
      'Risks: reduced financial flexibility, covenant constraints, downgrade risk',
      'PE context: used in dividend recapitalisations to crystallise early returns',
    ],
    modelAnswer: `A leveraged recapitalisation involves a company raising substantial new debt and distributing the proceeds to shareholders — typically via a special dividend or an accelerated share buyback. The capital structure shifts significantly towards debt, hence the name.

Companies pursue leveraged recaps for several strategic reasons. Most directly, they accelerate returns to shareholders without requiring a sale of the business. In a private equity context, a dividend recapitalisation allows sponsors to return capital to LPs part-way through the hold period — improving IRR without exiting — and is particularly attractive when credit markets are favourable and the company is generating strong cash flows.

There is also a tax efficiency rationale. Debt interest is tax deductible in the UK, so increasing leverage increases the present value of the interest tax shield. For a well-capitalised company that has historically been under-levered, a recap can be genuinely value-creating on a Modigliani-Miller basis.

Some companies also use leveraged recaps as an anti-takeover defence. A more levered balance sheet reduces excess cash and raises the risk profile of the business, making it a less attractive acquisition target.

The risks are significant: reduced financial flexibility in a downturn, covenant compliance pressure, potential credit rating downgrades, and constrained ability to invest in growth. The decision hinges on confidence in the stability of cash flows to service the debt.`,
    tips: ['Distinguish clearly between a dividend recap (used by PE sponsors) and a strategic recap (public company context)', 'Mentioning Modigliani-Miller tax shield shows technical depth'],
  },
  {
    id: 'IB_T_043', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'How would you value a company with negative EBITDA?',
    keyPoints: [
      'Revenue multiples: EV/Revenue using comparable high-growth peers',
      'DCF with explicit path to profitability and normalised terminal year cash flows',
      'Comparable transactions in sector — often revenue or GMV-based multiples',
      'VC method: target exit value discounted back at high required return (30–50%)',
      'Sum-of-the-parts if the business has distinct revenue streams at different maturities',
      'Consider cash burn rate and runway as a risk input to all methods',
    ],
    modelAnswer: `Valuing a company with negative EBITDA requires moving away from traditional earnings-based multiples and anchoring on metrics that are positive and meaningful for the stage of development.

The most common approach is revenue multiples. For high-growth technology or biotech companies, EV/Revenue — or EV/ARR for SaaS businesses — is the primary valuation metric. Comparable public companies and precedent transactions in the same sector provide the benchmark. The challenge is that revenue multiples vary enormously with growth rate and gross margin, so you need to compare genuinely similar businesses.

A DCF is still applicable but requires an explicit forecast period long enough to reach normalised profitability — potentially 10 to 15 years for an early-stage business. You model the path to breakeven, make assumptions about the terminal year EBITDA margin, and discount back at a higher rate reflecting the execution risk. The terminal value dominates in this type of model, so sensitivity analysis is essential.

For very early-stage companies, the venture capital method is more appropriate: estimate the exit enterprise value at a targeted year and discount back at the required return for the stage of investment, which might be 30–50% annually for seed or Series A investments.

Throughout, I'd track the cash burn rate and runway as a fundamental risk factor — a company with 6 months of cash left is qualitatively different to one with 3 years, regardless of the modelled enterprise value.`,
    tips: ['Show you understand the gross margin and growth rate interaction driving revenue multiples', 'Mentioning EV/ARR for SaaS signals genuine sector awareness'],
  },
  {
    id: 'IB_T_044', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is the difference between an asset sale and a share sale? What are the tax implications?',
    keyPoints: [
      'Asset sale: buyer acquires specific assets and liabilities; seller retains entity',
      'Share sale: buyer acquires the entire legal entity including all contingent liabilities',
      'Buyers typically prefer asset sales for tax step-up and liability ring-fencing',
      'Sellers typically prefer share sales for capital gains treatment and cleaner exit',
      'UK stamp duty: 0.5% on share purchases; SDLT on real property assets',
      'Capital allowances: asset sale allows buyer to claim fresh allowances on stepped-up values',
    ],
    modelAnswer: `In a share sale, the buyer acquires the entire legal entity — the company's shares — and therefore inherits all of its assets, liabilities, and contingent obligations including undisclosed tax exposures, litigation, and pension deficits. In an asset sale, the buyer selects specific assets and assumes only explicitly agreed liabilities, leaving the remainder with the seller's entity.

Buyers typically prefer asset sales for two reasons. First, they get a step-up in tax basis: the acquired assets are recorded at purchase price for capital allowance purposes, so the buyer can write off a larger proportion of the acquisition cost against future taxable profits. Second, there is cleaner liability protection — the buyer is not exposed to the seller's historical tax or legal issues.

Sellers, conversely, almost always prefer a share sale. In a share sale, the seller realises a capital gain on the disposal of shares, which — if structured correctly — can be sheltered by the Substantial Shareholding Exemption in the UK, potentially making the gain tax-free for corporate sellers. In an asset sale, the sale proceeds are received by the company, then distributed to shareholders, creating two layers of taxation.

In terms of stamp duty, share purchases attract 0.5% SDLT on the consideration, whereas asset purchases involving real property attract Stamp Duty Land Tax at higher rates depending on the property value.`,
    tips: ['The Substantial Shareholding Exemption is a key UK-specific point that differentiates strong candidates', 'Be clear that sellers prefer shares and buyers prefer assets — and explain the tax logic behind each'],
  },
  {
    id: 'IB_T_045', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'If the risk-free rate increases by 100bps, what happens to the DCF valuation and why?',
    keyPoints: [
      'Risk-free rate feeds directly into CAPM cost of equity: Ke = Rf + β × ERP',
      'WACC increases by approximately 100bps × equity weighting (often 60–70%)',
      'Higher discount rate reduces PV of all future cash flows',
      'Terminal value impact is amplified: TV = FCF / (WACC − g)',
      'Real-world context: UK gilt yields rising in 2022–23 caused significant de-rating',
      'Approximate impact: 100bps WACC increase can reduce DCF value by 10–20%',
    ],
    modelAnswer: `A 100 basis point increase in the risk-free rate flows directly into the cost of equity through CAPM: the cost of equity equals the risk-free rate plus beta multiplied by the equity risk premium. So if the risk-free rate rises by 100bps and everything else is constant, the cost of equity rises by approximately 100bps as well.

WACC — the blended discount rate — increases by less, because debt is also a component and the cost of debt is tax-deductible. If equity is 65% of the capital structure and equity cost rises by 100bps, WACC increases by roughly 65bps all else equal.

The impact on the DCF valuation is twofold. First, every year of projected free cash flows is discounted at a higher rate, so their present value falls. Second, and more significantly, the terminal value is disproportionately affected. The Gordon Growth formula is FCF divided by WACC minus g — so a 65bps increase in WACC compresses the terminal multiple significantly. Because the terminal value often represents 60–80% of total DCF value, this single effect can reduce overall valuation by 10–15%.

We saw this vividly in the UK in 2022–23 when the Bank of England raised the base rate aggressively and 10-year gilt yields moved from sub-1% to over 4%. Equity markets de-rated sharply — particularly long-duration growth stocks whose value is most concentrated in distant cash flows.`,
    tips: ['Quantify the impact — saying "valuation falls significantly" is weak; say "10–15% reduction"', 'The 2022–23 rate cycle is a strong real-world reference'],
  },
  {
    id: 'IB_T_046', type: 'IB', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Walk me through the key differences between a rights issue and a placing.',
    keyPoints: [
      'Rights issue: new shares offered to existing shareholders pro rata; pre-emption rights preserved',
      'Placing: shares offered to selected institutional investors; bypasses existing shareholders',
      'Rights issue: slower — requires prospectus, typically 3–4 weeks minimum',
      'Placing: much faster — can be executed overnight or within 24–48 hours',
      'Rights issue: typically at larger discount (20–40%); placing usually at 5–10% discount',
      'UK Listing Rules: placings above 10% require shareholder approval under pre-emption guidelines',
    ],
    modelAnswer: `A rights issue and a placing are both mechanisms for a listed company to raise new equity capital, but they differ significantly in structure, speed, and impact on existing shareholders.

In a rights issue, the company offers new shares to all existing shareholders in proportion to their current holdings — typically at a discount of 20 to 40% to the prevailing market price. Shareholders can either take up their rights, sell them in the market, or let them lapse. The key feature is that pre-emption rights are fully preserved. Rights issues are appropriate for larger raises — typically above £100m — but are slower to execute, requiring a prospectus, FCA approval, and a subscription period of around 3 to 4 weeks.

A placing, by contrast, involves the company selling new shares directly to a selected group of institutional investors, often overnight or within 24 to 48 hours. The discount is typically much smaller, around 5 to 10%, because there is no lengthy subscription period. However, existing shareholders are diluted unless they participate.

Under the UK pre-emption guidelines, listed companies can generally place up to 10% of their issued share capital on a non-pre-emptive basis per year without specific shareholder approval — with an additional 10% available for specified capital investment purposes. The appropriate choice depends on deal size, urgency, and market conditions.`,
    tips: ['UK Listing Rules and Pre-emption Group guidelines show genuine market awareness', 'Be precise about the typical discount levels — 20–40% for rights issues versus 5–10% for placings'],
  },
  {
    id: 'IB_T_047', type: 'IB', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What is a fairness opinion and when is it required?',
    keyPoints: [
      'A written opinion from an independent adviser that the financial terms of a transaction are fair',
      'Commissioned by the board to protect against shareholder litigation and fiduciary duty claims',
      'UK Takeover Code: Rule 3 requires the target board to obtain independent advice on any offer',
      'Rule 3 adviser must be independent of the offeror and acceptable to the Takeover Panel',
      'Methodologies: DCF, comparable companies, precedent transactions',
      'Fairness is to shareholders; the opinion does not assess strategic merit',
    ],
    modelAnswer: `A fairness opinion is a written letter from an independent financial adviser — typically an investment bank — stating that the financial terms of a proposed transaction are fair, from a financial point of view, to the shareholders. The key phrase is "from a financial point of view" — the opinion is strictly about whether the price is financially reasonable, not whether the deal is strategically wise.

Boards commission fairness opinions primarily to protect themselves against shareholder litigation. In approving a transaction, directors must act in the best interests of shareholders. A fairness opinion from a credible independent bank provides documented evidence that the board undertook a rigorous financial process before recommending a deal.

In the UK context, the Takeover Code imposes a more formal requirement. Rule 3 mandates that the target board obtain competent independent advice on any offer and communicate the substance of that advice to shareholders. The Rule 3 adviser must be independent of the offeror and approved by the Takeover Panel.

The methodologies underlying a fairness opinion mirror standard valuation practice: DCF analysis, comparable company multiples, and precedent transaction analysis. The conclusion draws on the range of values implied by each method and assesses where the offer price sits relative to that range.`,
    tips: ['Explicitly reference Rule 3 of the UK Takeover Code — it demonstrates genuine UK market knowledge', 'The distinction between fairness on financial terms versus strategic merit is important'],
  },
  {
    id: 'IB_T_048', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How do you adjust EBITDA for a private company acquisition? Give me five common adjustments.',
    keyPoints: [
      'Owner compensation normalisation: replace above-market founder salary with market-rate equivalent',
      'One-off and non-recurring items: remove legal settlements, restructuring charges, one-time fees',
      'Related party transactions: adjust revenues or costs transacted at non-arm\'s-length pricing',
      'Run-rate adjustments: annualise recent cost savings or revenue initiatives not yet fully reflected',
      'Lease and rent normalisation: ensure consistent IFRS 16 treatment',
      'PE buyers focus on these to arrive at a "clean" EBITDA reflecting true earnings power',
    ],
    modelAnswer: `When acquiring a private company, reported EBITDA rarely reflects true normalised earnings power. PE buyers and their advisers perform a detailed quality of earnings exercise. Here are the five most common adjustments.

First, owner compensation normalisation. Founder-owned businesses frequently pay above-market salaries, dividends disguised as compensation, or personal expenses through the business. You adjust reported EBITDA by replacing actual owner remuneration with what a professional CEO would cost in the market.

Second, non-recurring items. Litigation settlements, redundancy costs, one-off advisory fees, and COVID-related support payments are examples of costs that inflated expenses but won't recur. You add these back to arrive at underlying performance.

Third, related party transactions. If the company transacts with entities connected to the owner — buying stock from a family business at above-market prices, or leasing property from a director at above-market rents — those costs are adjusted to arm's-length equivalents.

Fourth, run-rate adjustments. If the company signed a major new customer in month 10 of the year, you annualise the partial-year revenue contribution. Similarly, if a cost reduction programme completed in Q3, you'd annualise those savings.

Fifth, lease normalisation. Under IFRS 16, operating lease costs are capitalised and replaced by depreciation and interest, affecting EBITDA. Ensuring consistent lease treatment is essential to make the EBITDA comparable to peers.`,
    tips: ['Framing this as a quality of earnings exercise impresses PE-focused interviewers', 'Mentioning IFRS 16 specifically shows you understand post-2019 accounting changes'],
  },
  {
    id: 'IB_T_049', type: 'IB', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What is the difference between a horizontal, vertical, and conglomerate merger? Give an example of each.',
    keyPoints: [
      'Horizontal: merger between direct competitors in the same industry',
      'Vertical: merger between companies at different stages of the same supply chain',
      'Conglomerate: merger between companies in entirely unrelated industries',
      'Horizontal synergies: cost savings from combining overlapping operations, pricing power',
      'Vertical synergies: supply chain control, margin capture, input cost reduction',
      'Conglomerate rationale: diversification — though often questioned by markets',
    ],
    modelAnswer: `The three merger types are defined by the relationship between the combining businesses in the value chain.

A horizontal merger combines two direct competitors operating at the same stage of the same industry. The primary rationale is scale and cost synergies — combining overlapping functions like sales forces, manufacturing facilities, and head office. A UK example would be the proposed merger between Sainsbury's and Asda in 2019, which the CMA blocked precisely because it was a horizontal combination that would have significantly reduced grocery competition.

A vertical merger combines companies at different stages of the same supply chain — either a company acquiring a supplier (backward integration) or a customer (forward integration). The rationale is to capture margin along the value chain, secure supply, and reduce input cost volatility. A classic example is Discovery's acquisition of Warner Bros bringing together content production and distribution.

A conglomerate merger involves companies in entirely unrelated businesses. The rationale is typically portfolio diversification, financial synergies through an internal capital market, or opportunistic acquisition. Berkshire Hathaway is the canonical example globally. UK conglomerates have largely fallen out of favour — markets tend to apply a "conglomerate discount" as investors prefer to diversify themselves. Most UK FTSE 100 conglomerates of the 1980s have since been broken up.`,
    tips: ['Use UK examples wherever possible — it signals market awareness', 'Mentioning the conglomerate discount shows you understand how markets assess these structures'],
  },

  // ─── BATCH 2: CONSULTING CASE ─────────────────────────────────────────────
  {
    id: 'CON_C_016', type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 120,
    text: 'Our client is a UK grocery chain losing share to Aldi and Lidl. How would you approach this?',
    keyPoints: [
      'Diagnoses price perception gap versus discounters on key value-signalling SKUs',
      'Evaluates private label architecture: tier depth, quality positioning, and investment required',
      'Assesses format diversification options: convenience, online, hybrid models',
      'Quantifies loyalty programme economics — incremental spend versus cost of rewards',
      'Identifies supply chain efficiency levers to fund price investment without margin destruction',
      'Prioritises responses by speed-to-impact and capital intensity',
    ],
    modelAnswer: `The Aldi and Lidl threat is structural, not cyclical — their combined UK share has risen from roughly 5% in 2012 to around 18% today. The client needs a response that is coherent across price, product, and format rather than tactical price matches on a handful of lines.

I would start with price perception. Research consistently shows that customers form a view of a supermarket's overall value on roughly 30 to 50 key items — milk, bread, bananas, eggs, chicken breast. If the client is materially more expensive than Aldi on those, no loyalty programme or premium range will offset the perception. I would conduct a price architecture audit and model the cost of closing it via a funded price investment programme.

The second lever is private label. Discounters' own-brand penetration runs at 80-plus percent. Expanding a competitively priced tier across the 300 highest-volume staple categories addresses the price perception problem while protecting gross margin better than branded price matching.

Third, format. Large-format stores near Aldi or Lidl face structurally challenged economics. Conversion of underperforming space to convenience format or click-and-collect hubs competes on dimensions discounters cannot match: immediacy and range depth.

Finally, loyalty economics. A Clubcard-style programme costs roughly 0.5 to 1.0% of revenue in rewards but generates data enabling personalised promotions worth 2 to 3 times that in incremental margin.`,
    tips: ['Differentiate your answer from a generic framework — show you understand the specific economics of UK grocery', 'Quote real market share data as grounding examples'],
  },
  {
    id: 'CON_C_017', type: 'Consulting', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'A hospital network wants to reduce patient wait times by 40%. Structure your approach.',
    keyPoints: [
      'Separates demand-side levers from supply-side levers',
      'Identifies where wait time accumulates across the patient pathway using data',
      'Analyses bottleneck by hour of day and patient acuity to target interventions',
      'Considers triage optimisation and streaming models for low-acuity patients',
      'Builds a capacity model to test whether 40% reduction is achievable within current resources',
      'Proposes phased implementation with milestones and tracking dashboard',
    ],
    modelAnswer: `A 40% reduction is specific and ambitious, so before recommending interventions I need to understand where that 40% sits in the patient pathway. Wait time typically spans arrival-to-triage, triage-to-assessment, assessment-to-treatment, and treatment-to-discharge. The interventions for each interval are completely different.

I would begin with data analysis: what is the current wait time distribution by pathway stage, time of day, day of week, and patient acuity? Most hospital networks see longest waits between late afternoon and midnight when acute presentations peak but rotas are weighted to daytime. Demand-side interventions — diverting low-acuity patients to urgent treatment centres — can reduce volume at peak hours without touching capacity.

On the supply side, I would model three levers. First, triage streaming: separating a fast-track minor injuries pathway from the majors flow immediately compresses average waits. Second, bed flow: if occupancy consistently exceeds 92%, discharge delays create back-pressure. Fixing discharge often delivers more wait time reduction than any A&E intervention. Third, skill mix: can advanced nurse practitioners handle assessments currently queued for registrars?

I would set a phased target: 20% reduction within three months from triage streaming and scheduling changes, and the remaining 20% from structural bed flow and staffing interventions over months three to nine.`,
    tips: ['Always acknowledge clinical safety constraints', 'A 40% target is unusually specific; probe whether it is regulatory or operational'],
  },
  {
    id: 'CON_C_018', type: 'Consulting', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Estimate the annual revenue of all coffee shops in central London.',
    keyPoints: [
      'Uses a supply-side approach: number of outlets multiplied by revenue per outlet',
      'Segments the market into chains and independents with different revenue profiles',
      'Estimates revenue per shop using average transaction value and throughput assumptions',
      'Applies sensible assumptions for trading hours, seat turnover, and occupancy rate',
      'Applies a seasonality adjustment and sense-checks against known benchmarks',
      'Arrives at a clearly communicated point estimate with explicit assumptions',
    ],
    modelAnswer: `I will approach this from the supply side — estimating the number of coffee shops and then building up a revenue per shop figure.

On outlet count: central London — zones one and two — is roughly 150 square kilometres of dense urban space. I would estimate roughly 4,000 to 5,000 coffee shops. As a cross-check: the UK has around 25,000 nationally, London accounts for roughly a third of revenue given density and footfall, and central London is perhaps half of greater London's total.

On revenue per outlet, I will segment into chains and independents. Chains represent roughly 40% of outlets but are higher volume. A central London chain site might serve 400 customers per day at £5.50 average spend, giving daily revenue of £2,200 and annual revenue of around £800,000. Independents are lower throughput: perhaps 150 to 200 covers per day at £6 average — roughly £375,000 per year.

Blending: 40% chains at £800,000 and 60% independents at £375,000 gives a weighted average of roughly £545,000 per outlet per year. Applied to 4,500 outlets, total annual revenue is approximately £2.4 to £2.5 billion. As a sanity check, the UK coffee shop market total is around £5 billion, and central London plausibly represents 45 to 50% — consistent with my estimate.`,
    tips: ['Make your segmentation explicit before calculating', 'Always articulate your cross-check at the end'],
  },
  {
    id: 'CON_C_019', type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'A private university is considering launching an online MBA. What factors should drive the decision?',
    keyPoints: [
      'Sizes the addressable MBA market and identifies which student segments can be won',
      'Quantifies cannibalisation risk on the existing full-time on-campus MBA cohort',
      'Evaluates brand risk: whether online delivery dilutes perceived degree value',
      'Models unit economics — break-even cohort size, content development cost, student acquisition cost',
      'Assesses competitive landscape: Warwick, Imperial, LBS online offerings and pricing',
      'Recommends a sequenced go/no-go framework with clear decision criteria',
    ],
    modelAnswer: `The MBA decision is more complex than a generic online degree question because the MBA market is heavily brand-driven and cannibalisation risk is acute. I would structure the analysis around three questions: is the market attractive, can we win, and what are the risks?

On market attractiveness, the global online MBA market is growing at roughly 12% annually. The UK domestic addressable market is perhaps 15,000 to 20,000 students per year, of whom roughly 30 to 40% would consider an online option. Warwick and Imperial have scaled programmes charging £20,000 to £30,000.

On cannibalisation, this is the critical variable. If the full-time MBA charges £40,000 and the online version is £22,000, domestic applicants may trade down. The extent depends on how distinctly the programmes are positioned — if the online MBA targets working professionals with five-plus years of experience and the campus MBA targets recent graduates, overlap is manageable.

On unit economics, content development costs run to £3 to 7 million upfront. At £22,000 per student with 50% gross margin, break-even requires roughly 600 students. Student acquisition costs need to be well below £5,000 per enrolment.

My recommendation: proceed only if the brand commands a premium price point above £25,000, the programmes are clearly differentiated, and upfront investment won't distort the core operating budget.`,
    tips: ['MBA cases are distinct — always address premium brand dynamics and employer recognition', 'Cite comparable programmes and price points'],
  },
  {
    id: 'CON_C_020', type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: "Our client's margins have dropped from 18% to 12% over three years despite flat revenue. Diagnose.",
    keyPoints: [
      'Builds a cost walk from 18% to 12%, isolating gross margin vs operating cost deterioration',
      'Investigates input cost inflation and pricing power erosion as root causes',
      'Analyses product and channel mix shift that may have diluted blended margin',
      'Examines operational inefficiency: headcount growth, fixed cost leverage, underutilised capacity',
      'Benchmarks against industry peers to distinguish company-specific vs sector-wide trends',
      'Proposes specific data requests to confirm or reject each hypothesis',
    ],
    modelAnswer: `Six hundred basis points of EBITDA margin erosion on flat revenue is a significant structural problem — it implies the cost base has grown by roughly 7 to 8% in aggregate while the top line has not moved.

My first question is whether this is a gross margin problem or an operating cost problem. If gross margin has been stable while SGA has expanded, the issue is cost discipline. If gross margin has compressed, I am looking at input cost inflation, revenue mix shift towards lower-margin products, or pricing power erosion.

I would request three data sets: a gross margin bridge by year, a revenue bridge by product line and channel, and a headcount and cost centre analysis. With those three, I can typically identify the primary driver within 48 hours.

On benchmarking, I would compare against two or three close peers. If peers have also lost 3 to 4 points, a significant portion is sector-wide — likely input cost inflation. If peers have been flat or improving, the issue is company-specific.

My initial hypothesis, given flat revenue with significant margin decline, is most likely a combination of input cost inflation and mix shift — the client has grown lower-margin revenue while the higher-margin legacy business has stagnated.`,
    tips: ['Always decompose margin decline before diagnosing', 'The benchmarking step is often overlooked but essential'],
  },
  {
    id: 'CON_C_021', type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 120,
    text: 'A European airline is deciding whether to launch a low-cost subsidiary. Evaluate.',
    keyPoints: [
      'Quantifies cannibalisation risk from parent carrier on overlapping routes',
      'Models the cost structure gap required: CASK delta, fleet type, crew contracts',
      'Evaluates brand architecture: degree of separation needed to protect parent brand',
      'Assesses fleet economics: aircraft type, utilisation targets, turnaround time',
      'Reviews precedents — Eurowings, Transavia, Level — for success and failure patterns',
      'Identifies route overlap and which markets the subsidiary would serve',
    ],
    modelAnswer: `This is a classic "attack or defend" strategic question. The parent airline faces erosion from Ryanair and easyJet on leisure routes; the question is whether a subsidiary is a better response than competing directly.

I would evaluate four dimensions. First, strategic rationale: which routes is the parent losing to LCCs, and what is the revenue at risk? If those routes represent 15 to 20% of network revenue, the defensive logic is strong.

Second, cost structure. A credible low-cost subsidiary needs unit costs at least 30 to 35% below the parent. That requires a single aircraft type, higher seat density, direct digital distribution, and separate crew contracts. Lufthansa's Eurowings achieved roughly a 33% CASK gap; IAG's Level struggled to reach 25% and was absorbed.

Third, cannibalisation. I would model the share of subsidiary passengers who would otherwise have flown the parent at a higher yield — typically 20 to 35% in overlapping markets.

Fourth, operational separation. The Transavia model works because KLM gave it genuine autonomy: separate AOC, distinct crew contracts, separate bases, and differentiated brand. The failure mode — seen with Germanwings — is a subsidiary that is neither fully low-cost nor fully integrated.

Proceed if the cost gap target is achievable, the route opportunity exceeds EUR400m, and the board commits to genuine operational independence.`,
    tips: ['Airline cases require knowledge of CASK, load factor, yield — demonstrate fluency', 'Naming actual precedents and their outcomes shows commercial awareness'],
  },
  {
    id: 'CON_C_022', type: 'Consulting', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How many electric vehicle charging points does the UK need by 2030? Size the market.',
    keyPoints: [
      'Estimates EV fleet size by 2030 using adoption curve and government targets',
      'Distinguishes home charging from public charging with different utilisation assumptions',
      'Models charging frequency: annual mileage divided by range, adjusted for behaviour',
      'Calculates required public charging points from peak demand and utilisation rate',
      'Applies infrastructure investment figure per charger to size the capital market',
      'Sense-checks against published government or industry targets',
    ],
    modelAnswer: `I will work from the EV fleet size outward to charging infrastructure requirements.

On fleet size: the UK currently has roughly 1.1 million battery EVs. The 2030 ban on new petrol and diesel sales means transition accelerates sharply. With new car sales of roughly 1.7 million per year and EVs growing from 20% of new sales in 2024 to 80% by 2029, I estimate 6 to 7 million EVs on UK roads by 2030.

On charging behaviour: roughly 80% of EV owners have access to home charging. That leaves 20%, or roughly 1.3 million vehicles, dependent primarily on public charging.

For public charging: assuming each public charger is used 8 to 10 times per day at 30 to 45 minutes per session, a 150kW rapid charger serves 16 to 20 vehicles per day. To serve 1.3 million public-dependent vehicles that charge publicly once every four days, I need roughly 325,000 daily sessions, requiring 20,000 to 25,000 rapid chargers at 80% utilisation. Adding slower destination chargers, total public network requirement is 70,000 to 100,000 units.

At £15,000 to £25,000 per public rapid charger, the capital investment market is roughly £1 to 2.5 billion for the rapid network alone, excluding grid upgrade costs of a further £2 to 3 billion.`,
    tips: ['Label each assumption clearly so the interviewer can follow and challenge', 'Reference the government target as a sense-check, not as the starting point'],
  },
  {
    id: 'CON_C_023', type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'A PE-backed restaurant chain wants to expand from 50 to 200 locations in 3 years. Is this feasible?',
    keyPoints: [
      'Validates unit economics at existing estate before extrapolating growth',
      'Assesses site selection pipeline: qualifying locations, landlord capacity, lead times',
      'Evaluates management bench depth for 150 new openings',
      'Models supply chain scalability: central kitchen, distribution, supplier contracts',
      'Calculates capital requirements against PE fund structure and debt facilities',
      'Stress-tests with downside scenario: execution delays, underperforming new sites',
    ],
    modelAnswer: `Tripling from 50 to 200 sites in three years implies opening 50 new locations per year — roughly one per week. That is extremely aggressive.

On unit economics: what are site-level EBITDA margins at the existing estate? Healthy fast-casual restaurants run at 18 to 22%. If the model is proven, the risk is execution, not concept.

On execution, four dimensions matter. First, site selection: have they identified 150 qualifying locations? Each needs lease negotiation, fit-out of 10 to 16 weeks, and staff recruitment. The chain needs 8 to 12 experienced property professionals.

Second, management depth. Each new site needs a trained manager. With 50 openings per year, that's 50 site managers annually — where is the pipeline? An accelerated management development programme needs to begin now.

Third, supply chain. Central kitchen capacity and key supplier contracts need to be renegotiated at two to three times current volumes. Lead times are typically six to twelve months.

Fourth, capital. At £300,000 to £500,000 per site, 150 new locations require £45 to 75 million.

My assessment: technically feasible if the property pipeline and management bench are built immediately, but execution risk is high. I recommend a staged plan — 40, 55, 55 — with a go/no-go review after year one.`,
    tips: ['Connect feasibility to the PE sponsor exit timeline and return expectations', 'Challenge the premise constructively — one opening per week is aggressive'],
  },
  {
    id: 'CON_C_024', type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Our client is a B2B SaaS company with 85% gross margins but negative EBITDA. Should they prioritise growth or profitability?',
    keyPoints: [
      'Analyses LTV/CAC ratio to determine whether growth investment is value-accretive',
      'Applies Rule of 40 to assess growth/margin mix',
      'Examines cohort retention data to validate sustainable recurring revenue',
      'Calculates burn runway and stress-tests against delayed funding scenarios',
      'Assesses competitive dynamics and window-closing risk',
      'Recommends specific position on the growth/profitability spectrum',
    ],
    modelAnswer: `The answer depends on three variables: the quality of growth being invested in, competitive dynamics, and the funding environment.

On growth quality, the primary test is the LTV/CAC ratio. If the client spends £1 to acquire a customer generating £3 to 4 in lifetime value at 85% gross margins, every pound of sales and marketing is value-accretive. If LTV/CAC is below 2.5, the client is buying revenue at an economic loss. I would also examine payback period — best-in-class B2B SaaS targets 12 to 18 months.

On cohort retention, net revenue retention above 110% means existing customers expand faster than churn. If NRR is below 100%, the leaky bucket means acquisition spend won't generate durable growth.

On Rule of 40: growth rate plus EBITDA margin should exceed 40%. If the client grows at 60% with -25% EBITDA margin, the score of 35 is borderline and growth should be priority. If growth is 20% with -25% margin, the path to profitability must accelerate.

On competitive dynamics: is market share won today defensible? In markets with strong switching costs, early share is disproportionately valuable.

My recommendation: if LTV/CAC exceeds 3x, NRR exceeds 105%, and the competitive landscape has a two to three year window, prioritise growth. If any condition fails, shift towards profitability.`,
    tips: ['SaaS cases require fluency with specific metrics — LTV, CAC, NRR, Rule of 40', 'The growth vs profitability framing is a false binary — position on a spectrum'],
  },
  {
    id: 'CON_C_025', type: 'Consulting', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'A UK retailer is considering closing 30 of its 200 stores. How would you determine which to close?',
    keyPoints: [
      'Applies a two-by-two framework: profitability versus strategic value',
      'Adjusts store P&Ls for cannibalisation and halo effects before ranking',
      'Reviews lease terms for contractual and financial feasibility per site',
      'Models revenue transfer rate: percentage shifting to nearby stores or online',
      'Quantifies workforce and redundancy implications and reputational risk',
      'Sequences closures to minimise disruption and maximise NPV of programme',
    ],
    modelAnswer: `A store closure programme of this scale — 15% of the estate — needs a rigorous analytical framework rather than intuition.

I would structure the analysis using a two-by-two matrix with profitability on one axis and strategic value on the other. Profitability is adjusted site-level EBITDA margin; strategic value captures geographic coverage, anchor status, and click-and-collect role. Low profitability and low strategic value are clear closure candidates.

A critical step is adjusting for cannibalisation and halo effects. A store making a £200,000 annual loss may generate £600,000 of online sales from its catchment — because customers use it for returns and browsing. Close it and you lose the online revenue too. I would model the revenue transfer rate for each candidate: typically 30 to 50% of in-store sales transfers to nearby stores or online upon closure.

Lease terms are the next filter. Some stores have break clauses or expiries within 12 to 18 months — these are the lowest-cost closures. Others may have five to eight years remaining, requiring surrender premiums.

Finally, workforce: 30 closures likely affects 1,500 to 3,000 employees. The client needs a clear redundancy, redeployment, and consultation plan before any announcement.`,
    tips: ['The cannibalisation adjustment is where most candidates lose marks', 'Structure the sequencing explicitly: which stores close first and why'],
  },


// ─── BATCH 4: AM BEHAVIOURAL + PE TECHNICAL ────────────────────────────────
  {
    id: 'AM_B_007', type: 'AM', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'Tell me about a time you held conviction in an investment thesis when others disagreed. How did you handle the pushback?',
    keyPoints: ['Clearly articulated the original thesis and supporting evidence', 'Demonstrated intellectual humility by stress-testing assumptions against counter-arguments', 'Showed ability to distinguish between noise and material risks to the thesis', 'Explained outcome and what it taught about conviction vs. stubbornness', 'Highlighted a structured framework for evaluating when to hold vs. cut a position'],
    modelAnswer: `I followed a UK mid-cap industrials company that had de-rated significantly after issuing a profit warning tied to a single contract cancellation. My research suggested the cancellation was idiosyncratic rather than indicative of broader demand weakness — the order book remained healthy, the balance sheet was underleveraged, and management had a credible self-help plan involving margin improvement through procurement savings. Several colleagues argued the stock was a value trap given the sector\'s cyclical exposure and that earnings estimates still had further to fall.

Rather than dismissing the pushback, I used it to sharpen my analysis. I built a detailed scenario model with bear, base, and bull cases and mapped each counter-argument to a specific assumption I could track in real time — for instance, I monitored weekly freight indices as a proxy for end-market demand. I also spoke with two former employees through an expert network call to validate the procurement savings opportunity. This allowed me to present a clear pre-mortem: I identified the specific conditions under which I would abandon the thesis, giving the team confidence the position had a disciplined risk framework around it.

Ultimately, the company delivered on its margin targets over the following two quarters and the share price re-rated by roughly 30%. The key lesson was that conviction must be evidence-based and continuously re-evaluated. Holding a position through volatility is only valuable if you have genuinely differentiated insight and a clear exit framework — otherwise, conviction becomes stubbornness.`,
    tips: ['Use a specific, real example rather than a hypothetical — interviewers probe for authenticity', 'Emphasise process over outcome; a well-reasoned thesis that lost money is better than a lucky win with no framework', 'Show you can separate ego from analysis by explaining how you incorporated dissenting views'],
  },
  {
    id: 'AM_B_008', type: 'AM', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Describe a time you collaborated with a team on a piece of investment research. What was your role and how did you ensure the quality of the final output?',
    keyPoints: ['Defined a clear division of labour aligned with individual strengths', 'Described specific contribution to the research process', 'Showed ability to synthesise inputs from multiple team members into a coherent narrative', 'Demonstrated constructive challenge of others\' work to raise overall quality', 'Highlighted effective communication practices such as regular check-ins or shared frameworks'],
    modelAnswer: `During a university equity research competition, our four-person team was tasked with producing a full investment report on a listed European consumer staples company within two weeks. I took the lead on financial modelling and valuation while coordinating the overall structure of the report. We divided the remaining work so that one member covered the competitive landscape, another focused on management quality and corporate governance, and the fourth handled macro and regulatory considerations.

To ensure consistency and quality, I set up a shared template at the outset that standardised our assumptions format and sourcing conventions, so every section would feed cleanly into the model. We held brief daily stand-ups where each person flagged any data gaps or analytical tensions — for example, our macro analyst flagged currency headwinds that I had underweighted in my revenue build, which led me to add a sensitivity analysis. I also reviewed each section before integration and pushed back where conclusions were asserted without sufficient evidence, which sometimes created healthy debate but improved the rigour of the final output.

The result was a cohesive, well-argued sell recommendation that placed second in the competition. More importantly, the process taught me that the best research emerges when team members feel ownership over their sections but are open to constructive challenge. I now apply the same principles — clear structure, shared assumptions, and regular cross-checks — whenever I collaborate on research.`,
    tips: ['Demonstrate that you can both lead and defer to others\' expertise depending on context', 'Give a concrete example showing how collaboration improved the end product versus working alone', 'Mention specific mechanisms you used to ensure quality, not just vague references to teamwork'],
  },
  {
    id: 'AM_B_009', type: 'AM', category: 'Behavioural', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'How would you manage your own psychology and communicate with stakeholders during a sustained portfolio drawdown? Walk me through a time you dealt with a significant setback in a high-pressure environment.',
    keyPoints: ['Acknowledged the emotional difficulty of drawdowns without being dismissive', 'Described a disciplined process for separating temporary mark-to-market losses from fundamental impairment', 'Showed transparent and proactive communication with stakeholders rather than avoidance', 'Demonstrated ability to re-underwrite positions systematically during stress', 'Drew a clear lesson about risk management, position sizing, or portfolio construction'],
    modelAnswer: `In my personal portfolio, I experienced a roughly 18% drawdown over two months when several high-conviction positions in UK small-cap equities sold off sharply during a period of rising gilt yields and deteriorating risk sentiment. My immediate instinct was to check whether the thesis for each position had fundamentally changed or whether I was experiencing a market-driven de-rating that would eventually reverse.

I forced myself to go through a structured re-underwriting exercise for each position. For every holding, I revisited my original investment memo, updated the model for any new data, and asked three questions: has the competitive position changed, has the balance sheet deteriorated, and is management still executing? In two cases I concluded that the margin of safety had been eroded — one company had taken on additional debt that made it more vulnerable to a prolonged downturn — and I exited those positions at a loss. For the remaining holdings, the fundamental picture was intact and I maintained my exposure, though I trimmed position sizes modestly to manage overall portfolio volatility.

Regarding communication, I had shared several of these ideas with peers who were tracking my performance. Rather than going quiet, I proactively shared my updated analysis and explained both the positions I had cut and the rationale for holding the rest. Being transparent about losses actually built credibility because it showed I had a process rather than just hope. The portfolio recovered most of the drawdown over the following quarter. The enduring lesson was about position sizing — I had allowed several correlated small-cap positions to grow too large relative to the portfolio, amplifying the drawdown. I now enforce stricter concentration limits and regularly stress-test for correlation risk.`,
    tips: ['Interviewers are testing emotional maturity — show you can be honest about losses without spiralling into self-doubt', 'Emphasise process: describe exactly how you re-evaluated positions rather than just saying you stayed calm', 'Connect the experience to a tangible improvement in your risk management framework going forward'],
  },
  {
    id: 'AM_B_010', type: 'AM', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'Tell me about an investment mistake you have made. What went wrong, and how has it changed your process?',
    keyPoints: ['Described a genuine mistake rather than a disguised success story', 'Identified the specific analytical or behavioural error that led to the loss', 'Distinguished between process error and outcome error', 'Showed concrete changes to investment process resulting from the mistake', 'Demonstrated self-awareness and intellectual honesty without excessive self-criticism'],
    modelAnswer: `About a year ago I initiated a position in a UK-listed speciality chemicals company that appeared deeply undervalued on an EV/EBITDA basis relative to peers. The thesis was straightforward: the company had best-in-class margins, a strong IP moat, and was trading at a discount I attributed to temporary investor neglect following an index rebalancing that removed it from a key mid-cap index. I sized the position aggressively because I felt the valuation gap was so obvious.

What I failed to appreciate was the quality of the balance sheet. The company had a complex debt structure with a covenant test approaching in six months, and the headroom was tighter than I had recognised. When quarterly results came in slightly below expectations, the share price fell, the debt-to-EBITDA ratio breached the covenant threshold, and the company was forced into an emergency equity raise at a significant discount. My position was diluted and I ultimately sold at a loss of around 25%.

The core mistake was not valuation — the company was genuinely cheap — but an incomplete assessment of the downside scenario. I had focused almost entirely on the upside optionality without properly stress-testing what would happen if earnings disappointed even modestly. Since then, I have added a mandatory balance sheet risk checklist to my investment process: I now model covenant headroom under bear-case earnings, check debt maturity profiles, and explicitly quantify the dilution risk from potential equity issuance before initiating any position. I also enforce a rule that I cannot size a position above 5% of the portfolio unless I have completed this balance sheet stress test. It was an expensive lesson but it fundamentally improved the robustness of my process.`,
    tips: ['Choose a real mistake with a genuine financial loss — interviewers see through sanitised examples immediately', 'Focus the narrative on the process failure, not bad luck or unforeseeable events', 'The most important part is what you changed afterwards — be specific about new rules or checks you introduced'],
  },
  {
    id: 'PE_T_009', type: 'PE', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 120,
    text: 'Walk me through how you would analyse the covenant package in an LBO debt structure. What are the key covenants you would focus on, and how do they interact with the equity sponsor\'s operational plan?',
    keyPoints: ['Distinguished between maintenance covenants and incurrence covenants and their practical implications', 'Identified key financial covenants: leverage ratio, interest coverage, fixed charge coverage, and capex limitations', 'Explained how covenant headroom is stress-tested against the downside operating case', 'Discussed the tension between sponsor flexibility and lender protection', 'Described how covenant-lite structures have shifted risk and what that means for underwriting', 'Linked covenant analysis to the broader capital structure and debt quantum decisions'],
    modelAnswer: `Covenant analysis sits at the intersection of credit risk and deal structuring, and it is essential for any PE professional because covenants define the boundaries within which you can execute your value creation plan. The starting point is understanding the two main categories: maintenance covenants, which must be satisfied at each test date regardless of any action by the borrower, and incurrence covenants, which only apply when the company takes a specific action such as raising additional debt or making a distribution. In the current market, many broadly syndicated leveraged loans are covenant-lite, meaning they rely primarily on incurrence tests, which gives the sponsor more operational flexibility but provides lenders with less early-warning protection.

The key financial covenants I would focus on are the net leverage ratio (typically Net Debt / EBITDA), the interest coverage ratio (EBITDA / net interest expense), and the fixed charge coverage ratio, which captures debt amortisation and sometimes capex in addition to interest. I would also scrutinise any restrictions on capital expenditure, permitted acquisitions, and the restricted payments basket, which governs the sponsor\'s ability to extract cash through dividends or management fees. For each covenant, I would model the headroom under the base case, the management case, and — critically — the downside case. A good rule of thumb is that you want at least 20-30% headroom under the downside scenario at every test date; if the business hits a rough patch, tripping a covenant can trigger a lender negotiation or even acceleration of the debt, which fundamentally changes the equity economics.

The interaction between covenants and the operational plan is where the analysis becomes truly valuable. For instance, if the value creation thesis depends on a bolt-on acquisition strategy, you need to ensure the permitted acquisitions basket and the incurrence leverage test provide sufficient room to fund those deals without requiring lender consent each time. Similarly, if the plan involves a temporary margin dip during a restructuring phase — say, investing in a new ERP system or consolidating manufacturing sites — the maintenance leverage covenant must be set wide enough to accommodate that EBITDA trough. I would also pay close attention to the EBITDA definition in the credit agreement, particularly add-backs for synergies, one-off costs, and run-rate adjustments, as an aggressive definition can flatter headroom in the early years but create a cliff risk when those add-backs expire. Ultimately, covenant analysis is about ensuring the debt package gives you enough rope to execute the plan without creating unnecessary fragility in a stress scenario.`,
    tips: ['Always connect covenant analysis back to the specific value creation plan — generic answers lack depth', 'Mention EBITDA definition and add-backs as this is a common area where interviewers probe for sophistication', 'Be prepared to discuss real-world examples of covenant-lite vs. covenant-heavy structures and their trade-offs'],
  },
  {
    id: 'PE_T_010', type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'Explain the mechanics of a dividend recapitalisation. Why would a PE sponsor pursue one, what are the risks, and how does it affect the LBO returns profile?',
    keyPoints: ['Defined dividend recapitalisation as raising new debt to fund a special dividend to equity holders', 'Explained the primary motivation: accelerating cash returns and boosting IRR without selling the asset', 'Described impact on the capital structure — increased leverage and reduced equity cushion', 'Identified risks including covenant breach, reduced financial flexibility, and reputational considerations', 'Showed understanding of the IRR vs. MOIC trade-off inherent in early cash extraction', 'Noted that lender appetite and credit market conditions are key enablers'],
    modelAnswer: `A dividend recapitalisation is a transaction in which a portfolio company raises additional debt — typically in the leveraged loan or high-yield bond market — and uses the proceeds to pay a special dividend to its equity holders, primarily the PE sponsor. The company\'s operations and asset base remain unchanged; only the capital structure is affected, with the debt quantum increasing and the effective equity contribution decreasing.

The primary motivation for a sponsor is to accelerate cash-on-cash returns and boost the IRR on the investment without requiring a full or partial exit. Since IRR is a time-weighted metric, receiving cash earlier in the holding period has a disproportionately positive effect. For example, if a sponsor invested £100m of equity and receives a £50m dividend recap in year two, they have effectively de-risked half their equity while still retaining full ownership of the upside. Even if the eventual exit multiple is unchanged, the IRR will be materially higher because a significant portion of the return was realised earlier. However, there is an important trade-off: the multiple of invested capital, or MOIC, on the total investment is unchanged by the timing of cash flows — the sponsor still needs the same exit value to generate the same total cash profit. In practice, a dividend recap often reduces the MOIC slightly because the additional interest expense on the new debt erodes the equity value at exit.

The risks are meaningful and should not be underestimated. First, the increased leverage reduces the company\'s financial flexibility and its ability to absorb downside shocks — covenant headroom tightens, and the fixed charge burden rises. Second, if the business subsequently underperforms, the sponsor faces a more fragile capital structure with less equity cushion, which can complicate refinancing or lead to a restructuring. Third, there is a reputational dimension: dividend recaps that precede financial distress attract negative attention from creditors, regulators, and the media, and can damage a sponsor\'s ability to raise future funds. From a practical standpoint, the feasibility of a dividend recap depends heavily on credit market conditions — in tight markets, lenders may be unwilling to extend additional leverage, or the pricing may be prohibitively expensive. Sponsors typically pursue dividend recaps when the company is performing well, credit markets are accommodative, and the sponsor has already achieved meaningful EBITDA growth that supports the incremental leverage.`,
    tips: ['Demonstrate you understand the IRR vs. MOIC distinction — this is a favourite interviewer follow-up', 'Mention the credit market dependency, as it shows you appreciate that these transactions are opportunistic', 'Be ready to discuss a real-world example of a dividend recap that went well or badly'],
  },
  {
    id: 'PE_T_011', type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 120,
    text: 'Walk me through PE fund economics. How do management fees and carried interest work, and explain the mechanics of a typical carry waterfall with a preferred return.',
    keyPoints: ['Defined management fee as typically 1.5-2% of committed capital during the investment period, then invested capital thereafter', 'Explained carried interest as the GP\'s share of profits, typically 20%, subject to hurdle and catch-up provisions', 'Described the preferred return (hurdle rate) as the minimum return LPs must receive before carry is paid, usually 8%', 'Walked through the waterfall: return of capital, preferred return, GP catch-up, then 80/20 profit split', 'Noted the distinction between deal-by-deal carry and whole-fund carry models', 'Mentioned the GP commitment, typically 1-5% of fund size, to align interests'],
    modelAnswer: `PE fund economics are structured around two primary revenue streams for the general partner: management fees and carried interest. Management fees compensate the GP for the ongoing cost of running the fund — salaries, office space, deal sourcing, and portfolio monitoring. The standard fee is 1.5% to 2.0% of committed capital during the investment period, which typically lasts five to six years. After the investment period ends, the fee base usually steps down and shifts to invested capital (i.e., capital actually deployed into deals) rather than committed capital. This step-down incentivises the GP to return capital and begin the next fund cycle. Over a ten-year fund life, cumulative management fees can consume 15-20% of committed capital, which is why LPs increasingly negotiate fee offsets — for example, requiring that portfolio company monitoring fees and transaction fees charged by the GP are offset against the management fee.

Carried interest is where the real economics lie. Carry represents the GP\'s share of the fund\'s investment profits, typically 20%, but it is only payable once the LPs have received their capital back plus a preferred return, commonly set at 8% per annum on an IRR basis. The preferred return — or hurdle rate — protects LPs by ensuring the GP only participates in profits once a meaningful return threshold has been cleared. Once the hurdle is met, most fund agreements include a GP catch-up provision, which allocates a disproportionate share of subsequent profits to the GP until they have received their full 20% of cumulative profits to that point. After the catch-up is complete, remaining profits are split 80/20 between LPs and the GP. For example, on a fund that returns £200m of profit after returning all capital, the LPs would first receive their 8% preferred return. Assuming that threshold is met, the GP would then catch up, and thereafter profits would be split 80/20.

There is an important distinction between deal-by-deal carry and whole-fund carry. In a deal-by-deal model, carry is calculated and distributed on each individual realisation, which allows the GP to receive carry earlier but creates the risk of overpayment if later deals underperform — this is typically managed through clawback provisions requiring the GP to return excess carry. In a whole-fund or European waterfall model, carry is only paid once the LPs have received back all contributed capital plus the preferred return across the entire fund, which is more LP-friendly but delays GP compensation. Most European funds use a whole-fund waterfall, while US funds historically favoured deal-by-deal, though there has been convergence. Finally, to align interests, GPs typically commit 1-5% of the fund size as their own capital, ensuring they share in both the upside and downside alongside LPs.`,
    tips: ['Memorise a simple numerical example of a carry waterfall — interviewers often ask you to walk through one with specific figures', 'Understand the difference between European and American waterfall structures, as this is a common follow-up', 'Be prepared to discuss fee pressure trends and how LPs negotiate terms in the current fundraising environment'],
  },
  {
    id: 'PE_T_012', type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 90,
    text: 'What are the main operational value creation levers a PE firm can pull post-acquisition? Give specific examples and explain how you would prioritise them.',
    keyPoints: ['Identified revenue growth levers: pricing optimisation, geographic expansion, cross-selling, and new product development', 'Described cost reduction levers: procurement savings, headcount rationalisation, facility consolidation, and overhead reduction', 'Explained working capital improvement: inventory management, receivables collection, and payables extension', 'Discussed strategic initiatives: bolt-on M&A, digital transformation, and management team upgrades', 'Articulated a prioritisation framework based on ease of implementation, time to impact, and magnitude of value creation', 'Distinguished between quick wins in the first 100 days and longer-term structural improvements'],
    modelAnswer: `Operational value creation has become the primary driver of PE returns as the industry has matured and leverage and multiple expansion have become less reliable sources of return. The main levers can be grouped into four categories: revenue enhancement, cost optimisation, working capital improvement, and strategic repositioning.

On the revenue side, the highest-impact levers are typically pricing optimisation and commercial excellence. Many PE-backed companies, particularly founder-led businesses, have never conducted a rigorous pricing analysis — a structured review often reveals that prices have not kept pace with input cost inflation or that the company is undercharging its highest-value customers. Beyond pricing, geographic expansion and bolt-on acquisitions can accelerate top-line growth, though these carry more execution risk and typically take longer to deliver results. On costs, procurement savings are usually the quickest win: consolidating supplier relationships, renegotiating contracts, and leveraging the sponsor\'s broader portfolio for group purchasing power can often deliver 5-15% savings on addressable spend within the first year. Headcount rationalisation and facility consolidation are higher-impact but more disruptive and should be approached carefully to avoid damaging the business\'s operational capacity. Working capital improvement — tightening receivables collection, optimising inventory levels through demand planning, and extending payables terms where possible — directly improves free cash flow and can meaningfully reduce net debt, which flows straight through to equity value.

In terms of prioritisation, I would use a simple framework plotting each initiative on two axes: ease of implementation and magnitude of value impact. Quick wins with high impact — such as pricing adjustments and procurement savings — should be executed in the first 100 days to build momentum, generate early cash flow, and demonstrate credible progress to lenders and the board. Medium-term initiatives like technology upgrades, sales force effectiveness programmes, and working capital improvements typically take 6-18 months and require dedicated project management. Longer-term structural moves — bolt-on acquisitions, market entry into new geographies, or major capex programmes — should be sequenced after the business has stabilised and the management team has been assessed and, if necessary, upgraded. The key principle is to avoid trying to do everything simultaneously; focus and sequencing are critical because management bandwidth is the binding constraint in most PE-backed businesses.`,
    tips: ['Ground your answer in specific, quantified examples rather than abstract categories — interviewers want to see commercial awareness', 'Show you understand that value creation plans must be tailored to the specific business and sector context', 'Mention the 100-day plan concept, as it demonstrates familiarity with how PE firms actually operate post-acquisition'],
  },
  {
    id: 'PE_T_013', type: 'PE', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Why would a PE firm sell a portfolio company to another PE firm in a secondary buyout? What are the motivations on both sides, and what are the key risks for the buyer?',
    keyPoints: ['Explained seller motivations: fund life constraints, LP pressure to return capital, and having exhausted their value creation plan', 'Described buyer motivations: differentiated operational thesis, ability to re-lever, bolt-on acquisition strategy, or sector specialisation', 'Identified the key risk of paying a full price for a business that has already been optimised by a sophisticated owner', 'Discussed the re-leveraging dynamic and whether incremental debt capacity exists', 'Noted the due diligence challenge of information asymmetry when buying from another sponsor', 'Mentioned LP sentiment and the concern about recycling capital between PE funds with overlapping LP bases'],
    modelAnswer: `Secondary buyouts — where one PE firm sells a portfolio company to another PE firm — now represent a significant proportion of PE exit activity, typically 25-40% of deal volume in any given year. Understanding the motivations on both sides is essential for anyone working in the industry.

On the sell side, the primary driver is usually fund lifecycle dynamics. Most PE funds have a contractual life of ten years with limited extension options, and GPs face increasing pressure to realise investments and return capital to LPs as the fund matures. If the optimal trade sale or IPO window is not available, a secondary buyout to another sponsor may be the most efficient path to crystallising returns. Additionally, the selling sponsor may have executed its original value creation plan — for example, completed a buy-and-build strategy or delivered the planned operational improvements — and may feel that the next phase of growth requires a different skill set or additional capital that another sponsor is better positioned to provide. There can also be situations where the GP wants to demonstrate realisations to support fundraising for the next vintage.

On the buy side, the thesis must be that there is a credible, differentiated value creation opportunity that the previous owner did not or could not pursue. This might involve a different operational playbook — for instance, a sponsor with deep sector expertise might see international expansion opportunities that the generalist seller did not prioritise. Alternatively, the buyer may plan to use the platform for a buy-and-build strategy, combining the target with a complementary portfolio company. The buyer may also benefit from a more favourable debt market environment, allowing them to re-lever the business at attractive terms and enhance equity returns through financial engineering.

The key risks for the buyer are significant. First, there is the valuation risk: you are buying from a sophisticated seller who has had years to optimise the business and who understands the asset intimately — the information asymmetry may work against you despite thorough due diligence. Second, the low-hanging fruit on operational improvements has likely been picked, meaning the remaining value creation levers are harder to execute and carry more risk. Third, if the business has already been leveraged once, there is a question of whether the capital structure can support additional debt without creating fragility. Finally, LP sentiment matters: some institutional investors are sceptical of secondary buyouts, particularly when they are LPs in both the selling and buying fund, as it can feel like they are effectively paying fees twice on the same asset. A credible buyer must demonstrate a genuinely differentiated thesis to overcome these concerns during fundraising and investment committee approval.`,
    tips: ['Show awareness of the fund lifecycle dynamics that drive seller behaviour — this demonstrates real understanding of how PE firms operate', 'Emphasise that the buyer must articulate a differentiated thesis; saying "we will just grow the business" is insufficient', 'Be prepared to discuss the LP perspective on secondary buyouts, as this shows sophisticated industry awareness'],
  },
  {
    id: 'PE_T_014', type: 'PE', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through the purchase price bridge from equity value to enterprise value. Why do we make each adjustment, and what are the common pitfalls?',
    keyPoints: ['Stated the core formula: Enterprise Value = Equity Value + Net Debt + Minority Interests + Preferred Equity - Associates', 'Explained why net debt is added: EV represents the value of the operating business available to all capital providers', 'Discussed the treatment of debt-like items: pension deficits, operating leases (pre-IFRS 16 considerations), and contingent liabilities', 'Described the treatment of cash and cash-like items: trapped cash, restricted cash, and excess working capital adjustments', 'Noted minority interest and associate adjustments and their consistency with consolidated EBITDA', 'Identified common pitfalls: double-counting lease obligations, misclassifying operating vs. non-operating items, and ignoring seasonal working capital effects'],
    modelAnswer: `The bridge from equity value to enterprise value is one of the most fundamental concepts in PE and M&A because it translates the price paid for the equity into the total value ascribed to the operating business. The core formula is: Enterprise Value equals Equity Value plus Net Debt plus Minority Interests plus Preferred Equity minus the value of Associates and non-consolidated investments. Each adjustment ensures that EV captures the value of the business available to all providers of capital — both debt and equity — and is therefore directly comparable to operating metrics like EBITDA that are calculated before financing costs.

Net debt — defined as total financial debt minus unrestricted cash — is added because when you acquire a company, you effectively assume its debt obligations (or refinance them) and gain access to its cash. The logic is that a buyer of the enterprise is buying the right to the entire operating cash flow stream, out of which both debt holders and equity holders are paid. Debt-like items that must be considered include unfunded pension deficits, which represent a future cash obligation of the business; finance lease obligations; and any contingent liabilities such as deferred consideration from previous acquisitions or outstanding litigation provisions that are probable and quantifiable. On the cash side, you must distinguish between freely available cash and restricted or trapped cash — for instance, cash held in jurisdictions with repatriation restrictions or cash required to fund minimum operating balances should not be deducted. In an LBO context, the working capital peg is also critical: the purchase agreement will typically specify a target level of net working capital, and any excess or deficit at completion results in a price adjustment.

Minority interests are added because the consolidated financial statements — and therefore the EBITDA figure you are using to derive valuation multiples — include 100% of the revenue and EBITDA from subsidiaries that are not wholly owned. If you use consolidated EBITDA in your valuation, you must include the minority interest\'s claim on that EBITDA in enterprise value to maintain consistency. Conversely, associates — companies in which the target holds a non-controlling stake and which are not consolidated — contribute to equity value through the investment line but are not reflected in consolidated EBITDA. Their value is therefore subtracted from enterprise value. The most common pitfalls I see are: failing to adjust for restricted cash, double-counting lease obligations under IFRS 16 where they are already capitalised on the balance sheet, and not normalising working capital for seasonality — if you measure net debt at a seasonal low point for working capital, you may understate the true cash requirement of the business.`,
    tips: ['Practise walking through this bridge quickly and cleanly — it is one of the most commonly asked technical questions in PE interviews', 'Be prepared for follow-ups on specific adjustments like pension deficits, operating leases, and trapped cash', 'Always emphasise the consistency principle: whatever is in your EBITDA must have a corresponding claim in your enterprise value'],
  },

    // ─── BATCH 5: CROSS-TRACK UNIVERSAL + IB COMMERCIAL ───────────────────────
  {
    id: 'IB_F_003', type: 'IB', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through your CV.',
    keyPoints: [
      'Structured narrative: education to experience to why IB',
      'Lead with analytical and quantitative credentials',
      'Highlight any deal exposure or financial modelling',
      'Show progression and deliberate career choices',
      'Close with a clear, compelling reason for this role/firm',
    ],
    modelAnswer: `I read Maths and Finance at university, where I developed a strong quantitative foundation — I was particularly drawn to valuation and corporate finance modules, which confirmed my interest in transaction work.

From there, I joined a debt advisory boutique where I worked on leveraged finance mandates for mid-market companies. I was directly involved in building financial models, preparing information memoranda, and liaising with lenders — that gave me a real understanding of capital structure and credit analysis, and exposure to how deals are actually executed.

Alongside that, I've taken every opportunity to build technical skills independently — working through modelling materials and following live M&A transactions in detail. I covered the Barratt-Redrow merger closely, which deepened my understanding of merger modelling and synergy analysis.

I want to move into investment banking because I want to work on more complex, cross-border transactions across a broader range of sectors, and to develop the breadth of skills that only a top-tier IB platform provides. I've chosen this firm specifically because of its strength in my target sector and the quality of the analyst training programme.`,
    tips: ['Keep it under 90 seconds — practise out loud', 'Every sentence should advance the narrative toward why IB, why this firm'],
  },
  {
    id: 'PE_F_001', type: 'PE', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through your CV.',
    keyPoints: [
      'Frame IB or advisory experience as foundation for investment judgement',
      'Highlight operational or strategic thinking, not just execution',
      'Show you can assess businesses, not just model them',
      'Demonstrate pattern recognition across sectors or deal types',
      'Close with a clear thesis for why PE and why this fund',
    ],
    modelAnswer: `I studied Maths and Finance, which gave me the quantitative rigour I rely on daily. I then moved into financial advisory, working on leveraged finance and restructuring mandates — that experience was formative because it forced me to understand how businesses perform under pressure, not just in a base case model.

What I found most compelling was the investment judgement side: assessing whether a business had genuinely defensible cash flows, or whether a management team's projections were credible. I realised I wanted to be on the side of the table making those judgements rather than purely facilitating transactions.

I've also spent time independently developing my investment thinking — I follow a portfolio of UK mid-market businesses, track their operational KPIs, and have written up several investment theses as a personal exercise.

I'm targeting private equity because I want to take a longer-term view on business quality, work closely with management teams, and see the full arc from investment thesis to value creation to exit. I'm particularly interested in this fund because of your focus on operational value creation rather than financial engineering.`,
    tips: ['PE interviewers want to hear you think like an investor, not a banker', 'Have a specific portfolio company or deal thesis ready as a follow-up'],
  },
  {
    id: 'AM_F_001', type: 'AM', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through your CV.',
    keyPoints: [
      'Lead with intellectual curiosity and passion for markets',
      'Highlight research, analysis, or portfolio-building experience',
      'Show comfort with both quantitative and qualitative reasoning',
      'Demonstrate genuine engagement with financial markets over time',
      'Close with a specific reason for this firm and asset class',
    ],
    modelAnswer: `I studied Maths and Finance, which gave me strong analytical foundations, but what really drove my interest in asset management was the combination of intellectual breadth and the need for genuine conviction.

During my studies I ran a personal portfolio — primarily UK equities — where I built bottom-up research on six to eight companies at a time. I'd construct a DCF, stress-test assumptions against sector peers, and size positions based on conviction. That process taught me more about real investing than any textbook.

I've also worked in a finance context where I developed skills in financial modelling and company analysis. But I found I was most energised when forming views on businesses and industries — asking not just what the numbers say today, but what they'll look like in three to five years.

I'm drawn to asset management because I want to develop deep research expertise across a sector over many years, rather than moving from deal to deal. I'm particularly interested in this firm because of your fundamental, long-term approach and your track record in UK and European equities.`,
    tips: ['Have a genuine stock pitch ready — you will almost certainly be asked for one', 'Show that your market interest predates your application'],
  },
  {
    id: 'HF_F_005', type: 'HF', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through your CV.',
    keyPoints: [
      'Demonstrate independent, contrarian thinking from the outset',
      'Show quantitative capability alongside qualitative judgement',
      'Highlight any experience forming and defending investment views',
      'Evidence of intellectual honesty — knowing when you were wrong',
      'Close with a specific articulation of what edge you would bring',
    ],
    modelAnswer: `I read Maths and Finance, and the part of my degree I found most intellectually demanding — and most useful — was probability and statistical inference. Understanding when data is actually telling you something versus when you're pattern-matching noise is a skill I've tried to build deliberately.

Outside coursework, I've maintained a personal investment journal for several years, tracking both ideas and the reasoning behind each. I review my mistakes systematically — I want to understand whether a bad outcome came from bad process or bad luck, because only the former is worth correcting.

In my professional experience, I worked on transactions involving detailed company analysis, but I was always most interested in moments where conventional wisdom seemed clearly wrong — where the market was pricing something in a way I could construct a specific argument against.

I want to work at a hedge fund because I want my edge to be tested constantly and transparently. In a long-only fund, mediocre ideas get carried by the market; in a long/short environment, your thinking has to be genuinely differentiated.`,
    tips: ['Hedge fund interviewers probe for intellectual honesty — discuss trades that went wrong', 'Know the fund strategy precisely and tailor your narrative'],
  },
  {
    id: 'CON_F_007', type: 'Consulting', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through your CV.',
    keyPoints: [
      'Lead with structured problem-solving and intellectual curiosity',
      'Highlight leadership, impact, and working across teams',
      'Show breadth of thinking across sectors or disciplines',
      'Demonstrate communication skills and ability to synthesise complexity',
      'Close with a specific reason for consulting and this firm',
    ],
    modelAnswer: `I studied Maths and Finance, which trained me to think rigorously about complex problems and to be comfortable with ambiguity — both directly relevant to consulting.

During my studies and extracurriculars I sought out roles where I had to lead teams and deliver under pressure. I captained a competitive society and managed a cross-functional project team, which taught me that the hardest part of solving problems is rarely the analysis itself — it's aligning people around a solution and driving implementation.

In my professional experience, I've worked in an advisory context where I had to distil complex financial information into clear recommendations for clients. I found I genuinely enjoyed that communication challenge — taking something technically demanding and making it actionable for a decision-maker.

What draws me to consulting is the combination of intellectual breadth — working across sectors and problem types — with real-world impact. I'm particularly drawn to this firm because of your reputation for rigorous analytical training and your client relationships in financial services.`,
    tips: ['Consulting interviewers want structured communication — use signposting', 'Be ready to discuss a specific example of leading through ambiguity'],
  },
  {
    id: 'IB_CM_005', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What happened in markets this week that is relevant to this role?',
    keyPoints: [
      'Identify a specific, recent market event — not a generic theme',
      'Explain why it is relevant to M&A, capital markets, or advisory',
      'Show genuine understanding of the deal or macro mechanism at play',
      'Link it to a broader trend',
      'Demonstrate you read quality sources regularly',
    ],
    modelAnswer: `The most notable development this week from an IB perspective has been the continued repricing of UK investment-grade credit following the Bank of England's updated guidance on the rate path. Spreads have tightened in defensive sectors, which has meaningful implications for bond issuance — specifically, a window opening for corporates to refinance ahead of future volatility.

On the M&A side, the announcement of a significant strategic acquisition in the UK utilities space caught my attention. The rationale appears to be regulatory arbitrage and asset base consolidation ahead of upcoming price reviews — a theme I've been tracking in regulated infrastructure.

What I find interesting is the interplay between the two: lower credit spreads reduce financing costs for acquirers using debt, which tends to compress the buyer-seller valuation gap and can accelerate deal activity. We saw a similar dynamic in 2021.

I track these developments daily through the FT, Bloomberg, and Lex — I find Lex particularly useful for forming quick but rigorous views on deal logic.`,
    tips: ['Prepare a specific event before each interview — this question exposes who reads the news', 'Show you understand the mechanism, not just the headline'],
  },
  {
    id: 'AM_F_002', type: 'AM', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What happened in markets this week that is relevant to this role?',
    keyPoints: [
      'Focus on equity markets, macro data, or sector rotation — not just deal news',
      'Show investment implications, not just factual reporting',
      'Demonstrate a view — do not just describe what happened',
      'Link to a specific sector, stock, or factor you follow',
      'Evidence consistent consumption of quality financial media',
    ],
    modelAnswer: `The most relevant development this week from an asset management perspective was the stronger-than-expected UK wage growth data, which complicated the narrative around Bank of England rate cuts. Markets had been pricing in three cuts this year; that data pushed the implied path toward two, causing rotation out of rate-sensitive sectors and into financials.

What I found interesting was how quickly the market repriced relative to the data surprise — it suggests positioning in rate-sensitive sectors had become crowded, and the move was amplified by that.

From an investment perspective, I think the reaction in housebuilders was potentially overdone. Several UK builders have strong balance sheets and forward order books providing meaningful earnings visibility. That kind of indiscriminate sell-off is where I look for opportunities.

I follow markets through the FT, the Economist, and company earnings releases directly, which gives a more grounded view than relying purely on macro commentary.`,
    tips: ['Asset management interviewers want investment implications, not news summary', 'Have a genuine sector view ready to expand on'],
  },
  {
    id: 'IB_B_009', type: 'IB', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a significant failure and what you learned from it.',
    keyPoints: [
      'Honest admission of a genuine failure — not a disguised strength',
      'Clearly articulate the stakes and why it mattered',
      'Show root cause analysis — why did it happen?',
      'Demonstrate a concrete, specific learning',
      'Evidence that your behaviour genuinely changed as a result',
    ],
    modelAnswer: `Early in my advisory role, I was responsible for preparing a credit analysis pack for a lender presentation. I was confident in my model and didn't leave enough time for a thorough review. On the day, a senior colleague spotted a material error in my debt schedule — I had double-counted an amortisation payment, which understated leverage by nearly half a turn.

The root cause wasn't carelessness — I genuinely thought I'd been thorough. The issue was that I had been working in the model so long that I'd lost the ability to see it fresh. I was checking my own work with the same assumptions I'd used to build it.

What I changed immediately was my review process. I now always build a separate, simplified sense-check alongside any complex model — a back-of-the-envelope version with different inputs — so I can catch structural errors. I also started leaving a gap between finishing and reviewing.

That failure has made me a more reliable analyst. I no longer confuse confidence with quality, and I'm much quicker to ask a colleague for a fresh pair of eyes.`,
    tips: ['Interviewers see through "I worked too hard" non-answers — pick something real', 'The learning is as important as the failure — be specific about what changed'],
  },
  {
    id: 'IB_F_004', type: 'IB', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Where do you see yourself in five years?',
    keyPoints: [
      'Show commitment to the IB analyst/associate track',
      'Express desire to develop genuine sector expertise',
      'Mention aspiration to take on deal leadership responsibility',
      'Demonstrate ambition without appearing impatient or unrealistic',
      'Optionally reference longer-term aspirations without undermining IB commitment',
    ],
    modelAnswer: `In five years, I see myself as an associate or early VP at a leading investment bank, having developed deep expertise in one or two sectors — most likely infrastructure or financial institutions, given my interests.

I'm genuinely excited about the analyst years as a foundation. I want to develop technical rigour — the ability to model anything quickly and accurately — but also the softer skills from client exposure: understanding what a CFO cares about, how to read a room in a management presentation, and building trusted relationships.

Beyond that, I hope to be someone junior analysts want to work for — someone who gives clear direction, maintains high standards, but also invests in developing people.

Longer term, I'm open-minded — some people I admire have moved into principal investing or senior industry roles — but right now, I am fully focused on becoming an exceptional banker, and that feels like more than enough ambition for five years.`,
    tips: ['Don\'t mention PE as a goal in year one', 'Be specific about sector interests — generic answers are forgettable'],
  },
  {
    id: 'CON_F_008', type: 'Consulting', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Where do you see yourself in five years?',
    keyPoints: [
      'Show commitment to consulting through to project leader level',
      'Express desire to develop specific expertise or sector focus',
      'Demonstrate interest in mentoring and building client relationships',
      'Be ambitious but realistic about the progression timeline',
      'Frame consulting as a genuine long-term career',
    ],
    modelAnswer: `In five years, I see myself at project leader or early principal level, having built meaningful expertise in one or two practice areas — most likely financial services or infrastructure.

My immediate focus is on the early years: developing the core consulting toolkit — structured problem-solving, client communication, hypothesis-led analysis — and becoming someone that partners want on their engagements.

I'm also genuinely excited about the mentoring dimension of senior roles. I want to be the person that junior consultants remember as having shaped how they approach their work.

From a client perspective, I hope to have developed relationships where I'm seen as a trusted adviser rather than just a project resource. That transition — from delivering analysis to being sought out for judgement — is what I find most compelling about a long-term consulting career.`,
    tips: ['Avoid saying you plan to go into industry in five years', 'Mentioning mentorship shows you understand what senior consulting involves'],
  },
  {
    id: 'CON_B_009', type: 'Consulting', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What would you do if you discovered a colleague was cutting corners on a client deliverable?',
    keyPoints: [
      'Address the issue directly with the colleague first',
      'Understand the root cause before drawing conclusions',
      'Assess the actual impact on client and project quality',
      'Exercise sound escalation judgement',
      'Maintain professional relationships throughout',
    ],
    modelAnswer: `My first instinct would be to speak to the colleague directly and privately, rather than escalating immediately. There's usually a reason someone cuts corners — time pressure, unclear briefing, personal stress — and understanding that context matters.

I'd approach without accusation: something like, "I noticed the market sizing section uses some assumptions I wasn't sure about — can you walk me through your thinking?" That opens dialogue rather than creating defensiveness.

If it becomes clear that the work is genuinely below standard, I'd be direct: I'd say I don't think we can send it in its current form, and offer to help fix it. Consulting's reputation is built entirely on the quality of its output.

If the colleague refused to engage and the deliverable was about to go out, I would escalate to the project manager — not to get someone in trouble, but because the client relationship is more important than avoiding an awkward moment.`,
    tips: ['Interviewers want nuance — not "report them immediately" but also not "ignore it"', 'Show that escalation judgement is calibrated to severity of impact'],
  },
  {
    id: 'IB_CM_006', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is happening in European healthcare M&A?',
    keyPoints: [
      'Pharma consolidation driven by patent cliffs and pipeline gaps',
      'Medtech deals driven by technology integration and scale',
      'PE healthcare exits as hold periods extend and IPO market recovers',
      'NHS and European regulatory context affecting deal structuring',
      'Pricing pressure and reimbursement dynamics as a deal driver',
    ],
    modelAnswer: `European healthcare M&A has been one of the more active sectors over the past 18 months, driven by several converging forces.

On the pharma side, the dominant theme is pipeline replenishment. Several large-cap companies face patent cliffs in the late 2020s — blockbuster drugs losing exclusivity worth billions in annual revenues — forcing acquisition of biotech and speciality pharma businesses. Valuations remain elevated because buyers are paying for future cashflows that don't exist yet.

In medtech, the theme is technology convergence: surgical robotics, AI-assisted diagnostics, and connected devices are attracting both strategic and financial buyers. Large players like Philips and Siemens Healthineers use M&A to stay current with innovation.

From a PE perspective, a backlog of healthcare assets bought pre-2022 are approaching exit, and sponsors are watching the IPO window. Secondary buyouts have stepped in where public markets remain unreceptive.

Regulatory complexity is worth flagging — particularly in the UK, where NHS procurement dynamics and MHRA post-Brexit requirements add layers to deal structuring that don't exist in other sectors.`,
    tips: ['Reference specific deal types or company names to show you follow the sector', 'The patent cliff narrative is one of the most useful structural themes to command'],
  },
  {
    id: 'IB_CM_007', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How do rising interest rates affect M&A activity? Give specific examples.',
    keyPoints: [
      'Higher rates increase cost of debt, compressing LBO returns and limiting leverage',
      'Higher discount rates reduce DCF valuations, widening buyer-seller gap',
      'Sector-specific effects: rate-sensitive sectors hit hardest',
      'All-cash and strategic acquirers less affected than financial buyers',
      'Concrete examples: 2022-2024 volume decline, PE deal slowdown',
    ],
    modelAnswer: `Rising interest rates affect M&A through several distinct channels, varying significantly by buyer type and sector.

For financial buyers — PE in particular — higher rates are directly damaging. When SONIA-linked financing costs rose from near-zero to over 5% between 2022 and 2024, all-in leveraged loan costs jumped dramatically. A deal generating 25% IRR at 4% financing costs might only generate 15% at 7%. This is why global LBO volumes fell roughly 35-40% in 2022-2023.

The second mechanism is valuation: higher discount rates compress DCF values. If a target's management is anchored to 2021 valuations and a buyer is discounting at a much higher rate, you get a structural buyer-seller gap. That defined 2023 M&A dynamics in Europe.

For strategic buyers using own balance sheets, the impact is more muted — though their own cost of equity and debt costs also rise.

The sectors hit hardest are those with long-duration cash flows: real estate, infrastructure, and regulated utilities. Conversely, businesses with short payback periods and strong cash conversion are more resilient.`,
    tips: ['Cite the 2022-2024 period as a live case study', 'Mention both the financing cost and valuation gap mechanisms'],
  },
  {
    id: 'IB_CM_008', type: 'IB', category: 'Commercial', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Compare an IPO versus a trade sale for a £500m revenue tech company. What would you recommend?',
    keyPoints: [
      'IPO: price discovery, liquidity, currency for M&A, partial exit',
      'Trade sale: strategic premium, speed, certainty, full exit',
      'Market conditions: IPO window is cyclical and volatile',
      'Company-specific factors: growth profile, profitability, investor readiness',
      'Clear recommendation with reasoning',
    ],
    modelAnswer: `This is fundamentally about what the shareholders are trying to achieve and what the market allows.

An IPO offers price discovery, the creation of a listed currency for acquisitions, and a partial exit. However, it requires 12-18 months of preparation and exposes the company to market volatility. Public market investors don't pay for synergies.

A trade sale offers certainty and speed. A strategic acquirer will pay a 20-30% control premium because they capture synergies: cost savings, revenue cross-sell, technology integration. For a £500m revenue tech business, proprietary data or distribution capability may be valued at a level no public investor would pay.

For this company specifically, my recommendation depends on profitability and market conditions. If it's EBITDA-positive with recurring revenue, an IPO could achieve an excellent outcome. If it's pre-profit with lumpy revenue, a trade sale to a strategic buyer is likely better risk-adjusted.

Given current conditions — where UK IPO activity remains below historical averages — I would lean toward a dual-track process: prepare for both simultaneously to create competitive tension, and let the market determine which path produces better value.`,
    tips: ['Always give a recommendation — "it depends" without a conclusion is weak', 'The dual-track answer shows sophistication'],
  },
  {
    id: 'IB_CM_009', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What recent regulatory change has had the biggest impact on UK capital markets?',
    keyPoints: [
      'Listing Rules reform: removal of dual-class share restrictions, reduced free float',
      'Edinburgh Reforms: post-Brexit financial services liberalisation',
      'FCA prospectus regime overhaul: reducing issuance friction',
      'Solvency II reform: unlocking insurance capital for long-term assets',
      'Demonstrates understanding of policy rationale and actual market impact',
    ],
    modelAnswer: `The most consequential recent regulatory change has been the reform of the UK Listing Rules, which came into force in 2024 — the most significant overhaul in decades, motivated by the loss of high-growth companies to US exchanges.

The FCA removed the 25% free float requirement, recognising it deterred large founder-led businesses. The premium versus standard segment distinction was abolished and replaced with a single ISML category. Critically, dual-class share structures are now allowed without time limits, matching what the US and Singapore have offered for years — directly addressing why founders preferred NASDAQ.

The early evidence suggests the reform is shifting sentiment — there is a stronger pipeline of UK listings being discussed, and international companies are reportedly reconsidering London. However, structural challenges remain: UK pension fund allocation to domestic equities has fallen sharply over two decades, and no regulatory change alone can reverse that.

That context — regulatory ambition running ahead of capital base reality — is something any capital markets banker in London needs to understand.`,
    tips: ['Go deep on the Listing Rules reform rather than listing several changes shallowly', 'Mention ARM specifically — it is the most salient example'],
  },
  {
    id: 'IB_CM_010', type: 'IB', category: 'Commercial', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Pick a sector and tell me why M&A activity will increase or decrease over the next 12 months.',
    keyPoints: [
      'Clear sector selection with stated rationale',
      'Specific structural drivers — not generic macro commentary',
      'Named potential acquirers or targets',
      'Address deal financing conditions and valuation dynamics',
      'Commit to a directional view with conviction',
    ],
    modelAnswer: `I'd pick UK financial services — specifically non-bank financials covering wealth management, insurance, and payments — and argue that M&A activity will increase meaningfully.

The structural driver is scale economics. In wealth management, fee compression from platform technology and passive investing has made sub-scale operators increasingly unviable. Firms managing under £5bn are struggling with technology, compliance, and client acquisition simultaneously. That creates motivated sellers, and well-capitalised strategic acquirers — Rathbones, Evelyn Partners, abrdn — are actively consolidating. The Rathbones-Investec Wealth & Investment merger is a template.

In insurance, Solvency II reforms are releasing capital that insurers had held against long-duration liabilities. Some will fund organic growth, but consolidation is more efficient — particularly in the Lloyd's market.

On financing: valuations have recovered from 2022 lows but haven't returned to pre-rate-rise peaks. That creates a window where buyers acquire at reasonable multiples before rate cuts re-inflate valuations.

My core argument is that technology-driven cost pressure, regulatory capital liberation, and a valuation window are all aligning simultaneously — near-ideal conditions for accelerated consolidation.`,
    tips: ['Pick a sector you genuinely know — authenticity is detectable', 'The best answers name specific companies'],
  },
  {
    id: 'IB_CM_011', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is the impact of ESG considerations on deal flow and valuations?',
    keyPoints: [
      'Green premium: ESG-compliant assets attract broader capital and lower cost of debt',
      'Stranded asset risk: carbon-intensive businesses face valuation haircuts',
      'Disclosure requirements (TCFD, CSRD) adding diligence complexity and cost',
      'Sector-specific impacts: energy transition, real estate, supply chain',
      'Balanced view: ESG can be value driver or constraint depending on asset type',
    ],
    modelAnswer: `ESG has moved from reputational consideration to a structural component of deal economics, though the impact varies by sector and buyer type.

On valuations, the clearest effect is bifurcation between ESG-compliant and non-compliant assets. Renewable energy infrastructure and green-certified real estate attract a broader pool of capital — compressing yield requirements and supporting higher multiples.

The more significant impact is stranded asset risk. Carbon-intensive businesses face a shrinking buyer universe. Strategic acquirers face regulatory and reputational pressure; many PE funds are constrained by LP ESG policies. The result is forced valuation discounts that are becoming material.

From a deal process perspective, ESG due diligence has become standard and is increasingly reflected in warranty and indemnity insurance and SPA representations. The EU's CSRD is adding significant disclosure obligations.

My view is that the most sophisticated acquirers treat ESG not as a constraint but as a lens for identifying durable businesses — those with lower regulatory risk, stronger licence to operate, and better retention over the long term.`,
    tips: ['Avoid being either dismissively sceptical or uncritically enthusiastic about ESG', 'The CSRD and TCFD are worth knowing by name'],
  },

// ── Hedge Fund — Behavioural ────────────────────────────────────────────
  {
    id: 'HF_B_001', type: 'HF', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time your investment thesis was completely wrong. What did you learn and what would you do differently?',
    keyPoints: [
      'Names a specific investment with ticker, thesis, and time frame',
      'Honestly explains what went wrong in the analytical process',
      'Distinguishes between a bad process and bad luck',
      'Articulates a concrete change made to their framework going forward',
    ],
    modelAnswer: `In my second year I built a long thesis on a UK speciality chemicals company — Elementis. My thesis was that the company was undervalued at 6x EBITDA, trading at a discount to European speciality chemicals peers at 9-11x, with a catalyst in the form of a new management team that had announced a restructuring plan including the disposal of a low-margin Chromium division.

I was completely wrong. The Chromium disposal dragged on for over a year due to environmental liabilities that made buyers walk away. Meanwhile, the core Personal Care division — which I had modelled as resilient — lost two major customers to cheaper Asian suppliers. Revenue fell 15% in the division I had assumed was stable, and the share price dropped 35% from my entry point.

The analytical gap was that I had anchored on the valuation discount without adequately stress-testing the downside to the base business. I treated the peer multiple gap as a margin of safety when it was actually reflecting legitimate concerns about business quality. I also underestimated the execution risk on the divestiture — I had taken management's timeline at face value without independently diligencing the environmental liabilities.

What I changed: I now run a "thesis kill" exercise before entering any position — I list the three things that would have to go wrong to lose 30% or more, and I assign a probability to each. If the combined probability exceeds 25%, I either reduce the position size or walk away. That discipline would have flagged Elementis immediately.`,
    tips: [
      'Honesty is essential — interviewers can tell when you are disguising a win as a loss',
      'Focus on what you changed in your process, not just what went wrong in the trade',
    ],
  },
  {
    id: 'HF_B_002', type: 'HF', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How do you handle a position that is down 20% with no fundamental change in your thesis? Walk me through your decision process.',
    keyPoints: [
      'Distinguishes between price action and fundamental deterioration',
      'Describes a systematic re-underwriting process',
      'Addresses position sizing and risk management considerations',
      'Shows emotional discipline and intellectual honesty',
    ],
    modelAnswer: `The first thing I do is re-underwrite the thesis from scratch. The question says "no fundamental change" but I want to verify that independently, not assume it. A 20% drawdown often reflects information the market has that I do not — or a re-rating of risks I may have underweighted. So I go back to the original thesis, re-read my investment note, and systematically check every key assumption.

If the fundamentals genuinely have not changed — the same revenue trajectory, same margin profile, same catalyst timeline — then a 20% decline means the risk-reward has improved. The expected return is now higher at a lower entry price. In that scenario, the rational response is to add to the position, not cut it.

However, I apply two constraints. First, I never let any single position exceed a predetermined maximum weight regardless of conviction — typically 5-7% of the book. If adding at the lower price would breach that limit, I hold but do not add. Second, I set a hard stop-loss at a level that implies my thesis is broken, not just that the market disagrees with me. For an equity, that might be 35-40% from the original entry. If the position hits that level, I exit and reassess with fresh eyes.

The emotional discipline is critical. The worst outcome is averaging down into a position where the thesis has subtly deteriorated but you have not admitted it to yourself. That is why re-underwriting must be genuinely independent — I try to imagine I have no position and ask whether I would initiate one at today's price.`,
    tips: [
      'Show you have a systematic process, not just gut instinct',
      'Interviewers want to see risk management discipline alongside conviction',
    ],
  },
  {
    id: 'HF_B_003', type: 'HF', category: 'Behavioural', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Describe a situation where you disagreed with the consensus view and were ultimately right. How did you build conviction?',
    keyPoints: [
      'Names a specific consensus view and the variant perception',
      'Explains the analytical work that built conviction',
      'Describes how they maintained conviction under social pressure',
      'Shows intellectual humility about the role of timing and luck',
    ],
    modelAnswer: `In early 2023, the consensus on UK housebuilders was overwhelmingly negative. Mortgage rates had doubled, transaction volumes were falling, and sell-side analysts were cutting price targets. The market was pricing in a 20-30% decline in UK house prices, and the sector was trading at 0.6-0.7x tangible book value.

My variant perception was that the UK had a structural housing undersupply of approximately 100,000 homes per year, and that this floor on demand would prevent the severe correction the market was pricing. I built a bottom-up model of completions, starts, and planning approvals going back 20 years and showed that even in the 2008 crash — a far worse credit event — house prices only fell 19% peak-to-trough nationally, and recovered within five years. The market was pricing in a worse outcome than 2008 with far less credit stress.

Building conviction required three things. First, primary research: I spoke to estate agents in five different regions to cross-check whether the volume data matched what they were seeing on the ground. Second, I stress-tested my model with a bear case that assumed mortgage rates stayed above 5% for three years — even then, the valuations implied attractive returns. Third, I looked at insider buying: directors of several major housebuilders were buying shares in meaningful size, which suggested they saw value the market was missing.

The housebuilders re-rated approximately 40% over the following twelve months. But I want to be honest — the timing could easily have gone against me. Being right on the thesis does not mean the process was perfect; I underestimated how long sentiment would take to turn, and I would have been underwater for several months if I had not sized the position conservatively.`,
    tips: [
      'Contrarian stories must show genuine analytical work, not just luck or stubbornness',
      'Showing intellectual humility about timing and uncertainty is more impressive than claiming you were certain all along',
    ],
  },
  {
    id: 'HF_B_004', type: 'HF', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you had to make a quick investment decision with incomplete information. What was your framework?',
    keyPoints: [
      'Describes a specific time-pressured situation',
      'Explains which information was critical vs which could wait',
      'Shows a structured rapid-assessment framework',
      'Demonstrates awareness of the cost of delay vs the cost of error',
    ],
    modelAnswer: `During a university stock-picking competition, one of our portfolio companies — an UK mid-cap industrial — issued a surprise profit warning on a Monday morning before the market opened. Revenue guidance was cut by 8% due to delayed contracts in their Middle East division. We had 30 minutes before the market opened to decide whether to sell immediately, hold, or add.

My framework in that moment had three steps. First, assess whether the issue was structural or transactional. Contract delays are typically timing issues, not demand destruction — the question was whether the contracts were postponed or cancelled. The company's statement said "deferred to H2" not "cancelled," which suggested timing. Second, estimate the impact on valuation. An 8% revenue cut on a division representing 30% of group revenue implied roughly a 2-3% group EBITDA impact — meaningful but not catastrophic for a stock already trading at 8x forward earnings. Third, assess whether the market reaction would overshoot. In my experience, profit warnings on small-caps typically trigger 15-25% declines on the day, often overshooting the fundamental impact.

I recommended holding through the initial sell-off and adding if the price dropped below our downside valuation. The stock fell 22% on the day. We added at the low, and the position recovered over the following quarter as the delayed contracts materialised in H2 as management had indicated.

The key lesson was that having a pre-existing framework for profit warnings — structural vs transactional, magnitude vs valuation, expected market overshoot — meant we could act quickly without panicking. The 30 minutes was enough because the analytical scaffolding was already in place.`,
    tips: [
      'Speed of decision-making under pressure is a core hedge fund skill — show you can prioritise information',
      'Always distinguish between the quality of the process and the quality of the outcome',
    ],
  },

  // ── Hedge Fund — Fit ────────────────────────────────────────────────────
  {
    id: 'HF_F_001', type: 'HF', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Why hedge funds rather than long-only asset management? What specifically appeals to you about the L/S model?',
    keyPoints: [
      'Articulates the intellectual appeal of shorting and hedging',
      'Shows understanding of how L/S differs from long-only in practice',
      'Demonstrates genuine interest in risk management and alpha generation',
      'References specific aspects of hedge fund investing, not just returns',
    ],
    modelAnswer: `The core appeal for me is intellectual honesty. In a long-only fund, the structural incentive is to find reasons to own things. Even the best long-only managers are constrained — they can underweight a sector but they cannot express a genuine negative view with conviction. That creates a subtle bias towards optimism that I find intellectually limiting.

In a long/short fund, every position is a deliberate bet — long because you believe the market is undervaluing something, short because you believe it is overvaluing something else. That forces a different kind of rigour. A short thesis requires you to identify not just what is wrong with a company, but why the market is wrong and what will cause the mispricing to correct. That is a harder and more interesting analytical challenge than simply finding good companies to own.

I am also drawn to the risk management dimension. A well-run L/S book is not just about picking stocks — it is about constructing a portfolio where the longs and shorts complement each other, where factor exposures are understood and managed, and where drawdowns are contained. The portfolio construction layer adds an intellectual challenge that does not exist in the same way in long-only.

Finally, the feedback loop is faster and more honest. If I am wrong on a short, the market tells me immediately and painfully. That accelerated learning cycle is how I want to develop as an investor in my early career.`,
    tips: [
      'Show you understand the practical differences, not just the theoretical ones',
      'Avoid criticising long-only — frame it as a preference, not a judgement',
    ],
  },
  {
    id: 'HF_F_002', type: 'HF', category: 'Fit', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through your investment process from idea generation to position sizing. How would you run your own book?',
    keyPoints: [
      'Describes a systematic idea generation pipeline',
      'Explains due diligence and thesis development methodology',
      'Addresses position sizing and risk management framework',
      'Shows awareness of portfolio construction beyond individual stock picks',
      'Demonstrates a repeatable, disciplined process',
    ],
    modelAnswer: `My process has four stages: sourcing, thesis development, sizing, and monitoring.

For sourcing, I maintain three idea pipelines. First, systematic screens — I run monthly screens on UK and European equities filtering for specific financial characteristics: EV/EBIT below sector median with improving ROIC, or declining short interest on companies with improving fundamentals. Second, event-driven triggers — I track corporate actions, management changes, spin-offs, and regulatory shifts that create mispriced situations. Third, thematic research — I identify two or three structural themes per quarter and map the investable universe within each. Currently I am focused on European defence spending and UK infrastructure investment.

For thesis development, I build a one-page investment thesis before doing any detailed modelling. It states: what is the variant perception, what is the catalyst, what is the downside, and what is the expected return over what time frame. If I cannot articulate those four elements clearly, the idea is not ready. Only then do I build a detailed model — typically a three-year DCF with scenario analysis — and cross-check against comparable valuations and precedent transactions.

For sizing, I use a conviction-weighted framework. High-conviction ideas with clear catalysts and limited downside get 4-5% of the book. Medium-conviction ideas get 2-3%. Low-conviction or exploratory positions get 1% or less. I cap sector exposure at 20% and single-name exposure at 7%.

For monitoring, every position has a pre-defined review trigger — either a price target, a time limit, or a fundamental milestone. If the trigger hits, I re-underwrite the position rather than defaulting to hold.`,
    tips: [
      'Having a process is more important than having the "right" process — interviewers want to see discipline and repeatability',
      'Be specific about your screens, thresholds, and rules — vague answers suggest you are improvising',
    ],
  },
  {
    id: 'HF_F_003', type: 'HF', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'How do you stay informed about markets? Walk me through your daily routine before the market opens.',
    keyPoints: [
      'Shows a structured information diet, not random browsing',
      'Mentions specific sources and explains why each is valuable',
      'Demonstrates understanding of what information is actionable',
      'Shows discipline and consistency in the routine',
    ],
    modelAnswer: `I wake at 6:15 and start with macro context before moving to company-specific news. The first thing I check is overnight moves in US futures, Asian markets, and the dollar — that tells me the mood before I look at why. Then I read the FT front page and Lex column, Bloomberg's Markets Live blog, and skim the RNS feed on Investegate for any UK company announcements relevant to my watchlist.

By 6:45 I am reading broker research. I subscribe to three sell-side analysts whose work I find genuinely useful — not for their price targets, which I ignore, but for their data gathering and channel checks. I also read one or two pieces from independent research providers like Variant Perception or Absolute Strategy Research for macro and cross-asset perspectives.

Between 7:00 and 7:30 I review my portfolio — checking overnight news on each position, looking at pre-market pricing, and identifying any positions where the thesis requires updating. If there is a trading statement or earnings release from a holding, I read it in full before the market opens.

The discipline I find most valuable is maintaining a daily one-paragraph journal entry. Before the market opens I write down: what is the most important thing happening today, what do I expect, and what would surprise me. Reviewing these entries weekly reveals my own biases — where I was consistently surprised in one direction, there is usually an analytical gap I need to address.`,
    tips: [
      'Specificity matters — naming exact sources and routines shows you actually do this, not just claim to',
      'The journal habit is a genuine differentiator — it shows reflective practice',
    ],
  },
  {
    id: 'HF_F_004', type: 'HF', category: 'Fit', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What type of hedge fund strategy are you most drawn to and why? How does that align with how you think about risk?',
    keyPoints: [
      'Names a specific strategy with genuine understanding of how it works',
      'Explains the appeal in terms of their own analytical strengths',
      'Demonstrates understanding of the risk profile of that strategy',
      'Shows awareness of how the strategy performs in different market regimes',
    ],
    modelAnswer: `I am most drawn to fundamental long/short equity with a sector focus. Specifically, I would want to focus on European industrials and business services — sectors where I believe deep fundamental research can generate genuine informational edge.

The appeal comes from three characteristics. First, the companies in these sectors are analytically tractable — they have observable end-markets, quantifiable competitive advantages, and financial structures that lend themselves to detailed modelling. Unlike consumer discretionary or technology, where sentiment and narrative can dominate for extended periods, industrials tend to revert to fundamental value on a 12-18 month horizon. That suits my analytical style, which is patient and data-driven.

Second, the sell-side coverage of mid-cap European industrials is thin. A £2-5 billion market cap Swedish or German industrial might have three or four analysts covering it, compared to fifteen for a large-cap tech name. That coverage gap creates opportunities for anyone willing to do primary research — attending industry conferences, speaking to customers and competitors, and reading regulatory filings that the market ignores.

On risk, fundamental L/S equity is exposed to factor risks — value vs growth, small vs large, sector rotation — that can overwhelm stock-specific alpha in risk-off environments. I am aware that 2022 showed how quickly sector dispersion can compress. My approach to managing that risk would be tight gross exposure limits, explicit factor hedging through indices or ETFs, and a target net exposure that adjusts based on my macro view — typically 20-40% net long in normal conditions, moving closer to flat in high-uncertainty regimes.`,
    tips: [
      'Show genuine understanding of the strategy you choose — interviewers will probe the mechanics',
      'Connecting the strategy to your own strengths is more compelling than claiming it is "the best" strategy',
    ],
  },

  // ── Asset Management — Behavioural ──────────────────────────────────────
  {
    id: 'AM_B_001', type: 'AM', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a stock you recommended that significantly underperformed. What went wrong and what did you learn?',
    keyPoints: [
      'Names a specific stock with ticker and original thesis',
      'Identifies the precise analytical gap or blind spot',
      'Distinguishes between process failure and outcome failure',
      'Articulates a concrete change to their investment process',
      'Shows honest self-assessment without deflecting to external factors',
    ],
    modelAnswer: `I recommended Pearson in early 2022 at around 750p. My thesis was that the company's digital transformation was undervalued — management had repositioned from print textbooks to digital courseware and enterprise learning platforms, and I believed recurring digital revenue would re-rate the stock towards software multiples of 15-18x EBITDA versus the 10x it was trading at.

The stock underperformed materially, dropping to around 650p over the following nine months. What went wrong was not the direction of the thesis but the pace and the competitive dynamics I underestimated. The enterprise learning market turned out to be far more competitive than I modelled — Pearson was competing not just with other publishers but with pure-play edtech companies like Coursera and Udemy that had lower cost structures and faster product iteration cycles. Customer acquisition costs were higher than management had disclosed, and the churn rate on enterprise contracts was running at 18% versus the 10% I had assumed.

The analytical gap was insufficient competitive due diligence. I had taken management's narrative about their digital positioning at face value without independently surveying customers or analysing competitor win rates. I also anchored too heavily on the multiple re-rating thesis without stress-testing whether the digital margins would actually converge with pure-play software companies.

What I changed: I now include a "competitive moat stress test" in every thesis — specifically, I identify the two closest competitors and model a scenario where they take 10-15% of my target company's addressable market. If the investment case breaks under that assumption, the moat is not wide enough.`,
    tips: [
      'Naming the specific stock and the specific analytical error shows genuine reflection, not rehearsed humility',
      'The process change must be concrete and applicable going forward',
    ],
  },
  {
    id: 'AM_B_002', type: 'AM', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Describe a time you changed your investment view based on new information that contradicted your original thesis.',
    keyPoints: [
      'Names the original thesis and the contradicting information',
      'Shows intellectual flexibility and willingness to change',
      'Explains the decision process for updating the view',
      'Demonstrates that changing your mind was an active analytical choice, not panic',
    ],
    modelAnswer: `I held a constructive view on UK commercial property REITs in mid-2022, based on the thesis that post-pandemic office demand would recover as companies mandated return-to-office policies. I was particularly positive on a London-focused REIT with high-quality assets in the City and West End.

The contradicting information came from two sources simultaneously. First, the company's Q3 letting update showed that while occupancy was recovering, the rental reversions on new leases were 12% below the prior rent on the same space — meaning tenants were coming back but at lower rents. Second, I attended a property industry conference where several large corporate occupiers described a permanent shift to 60-70% utilisation models, meaning they would renew leases but for 30% less floor space.

I had originally modelled flat-to-positive rental growth. The new data suggested that even in a "recovery" scenario, rental income per square foot might recover but total rental income would decline as tenants downsized. The volume of space demanded was structurally lower, not just temporarily depressed.

I revised my model to incorporate a 20% reduction in average lease sizes on renewals and a 12% negative rental reversion assumption. Under those assumptions, the REIT's NAV would decline 15-20% over three years rather than growing as the market expected. I moved from a positive to a negative view and would have recommended underweighting the sector.

The lesson was that qualitative signals from industry events can update a thesis faster than waiting for the next set of financial results. Primary research is an early warning system.`,
    tips: [
      'Changing your mind based on evidence is a strength, not a weakness — frame it that way',
      'Show the analytical work that drove the change, not just "I saw something and panicked"',
    ],
  },
  {
    id: 'AM_B_003', type: 'AM', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How do you manage the emotional side of investing when markets are falling sharply? Give me a specific example.',
    keyPoints: [
      'Acknowledges that emotional responses are normal and must be managed',
      'Describes a specific market downturn and their response',
      'Shows a systematic approach to decision-making under stress',
      'Demonstrates that discipline and process override emotion',
    ],
    modelAnswer: `During the September 2022 gilt crisis, when the mini-budget triggered a near-collapse in UK government bonds and pension funds were forced to liquidate, I was managing a simulated portfolio as part of a university fund. The FTSE 250 fell 7% in two days and several of our holdings were down 15-20% with no company-specific news — pure contagion from the rates shock.

The emotional impulse was to de-risk immediately. Several team members argued we should move to 50% cash. I felt the same anxiety but recognised that liquidating quality assets at distressed prices based on macro panic was exactly the behaviour that destroys long-term returns.

My approach was to separate the portfolio into three categories: positions where the gilt crisis materially impaired the thesis (property companies with floating-rate debt, for example), positions where it was pure sentiment contagion (quality industrials with fixed-rate debt and international revenue), and positions where the sell-off actually improved the risk-reward (defensive businesses trading at multi-year low valuations).

We sold two property holdings where rising rates genuinely damaged the investment case. We held everything in the second category. And we used the freed-up cash to add to three positions in the third category at prices we had previously identified as "wish list" entry points.

The key discipline was having the pre-existing "wish list" — a document listing companies we wanted to own and the prices at which we would buy them. Having that framework meant we could act decisively during the crisis instead of being paralysed by the noise.`,
    tips: [
      'Showing you have a framework for crisis decision-making is more impressive than claiming you are never emotional',
      'The best answers show preparation: wish lists, pre-defined triggers, and systematic review processes',
    ],
  },
  {
    id: 'AM_B_004', type: 'AM', category: 'Behavioural', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Tell me about a time you presented a contrarian investment view to senior colleagues. How did you handle pushback?',
    keyPoints: [
      'Describes a genuinely contrarian view, not a mild disagreement',
      'Shows how they prepared the case with evidence and analysis',
      'Demonstrates respectful but firm conviction when challenged',
      'Explains the outcome and what they learned about persuasion',
    ],
    modelAnswer: `During a stock pitch session at my university investment society, I presented a long thesis on British American Tobacco at a time when the prevailing view among my peers — and most ESG-conscious investors — was that tobacco was uninvestable. The pushback was immediate and emotional: several senior committee members argued that investing in tobacco was unethical and that the sector was in terminal decline.

I had anticipated the objections and structured my pitch to address them directly. On the ethical question, I acknowledged the legitimate concerns but noted that our fund's mandate was to generate returns, not to express moral preferences — and that many of the largest pension funds and endowments globally held tobacco stocks for exactly this reason. I framed the ESG exclusion as a source of mispricing: the more investors who refuse to own the sector, the cheaper the remaining assets become for those who will.

On the fundamental case, I presented data showing that global cigarette volume declines of 2-3% per year were more than offset by pricing power of 5-7% in emerging markets, giving BAT mid-single-digit organic revenue growth with 40% operating margins. The company was trading at 7x forward earnings with a 9% dividend yield — a level that priced in far more decline than the data supported.

The committee voted 6-4 to include the position. Over the following year, BAT returned approximately 25% including dividends. The experience taught me that contrarian views require twice the preparation of consensus views — you need to pre-empt objections, not just answer them, and you need to separate the emotional framing from the analytical case.`,
    tips: [
      'Contrarian pitches require exceptional preparation — show you anticipated every objection',
      'Handling pushback with data and composure demonstrates exactly what portfolio managers want in an analyst',
    ],
  },
  {
    id: 'AM_B_005', type: 'AM', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Describe your process for monitoring an existing position. What signals would trigger you to sell?',
    keyPoints: [
      'Shows a systematic and repeatable monitoring framework',
      'Distinguishes between different types of sell triggers',
      'Demonstrates understanding of position management vs initial thesis',
      'Shows discipline about when to hold and when to act',
    ],
    modelAnswer: `My monitoring framework has three layers: routine tracking, thesis validation checkpoints, and hard sell triggers.

For routine tracking, I maintain a one-page summary for each position with the key metrics that drive the thesis. For a consumer staples company, that might be like-for-like revenue growth, gross margin, and market share data from Nielsen. I update these monthly from public data and quarterly from earnings releases. The goal is to detect drift from the thesis early, before it shows up in the headline numbers.

For thesis validation, I set specific milestones at the time of purchase. For example: "If management delivers 50bps of margin expansion in H1 and confirms the full-year guidance, the thesis is on track." These checkpoints are binary — either the condition is met or it is not — which forces honest assessment rather than rationalising mixed results.

For sell triggers, I have three categories. First, thesis broken: a fundamental change that permanently impairs the investment case — loss of a major customer, regulatory change, or technology disruption. This triggers an immediate sale regardless of price. Second, valuation target reached: the stock has re-rated to fair value and the expected return over the next 12 months is below my hurdle rate of 12%. This triggers a gradual reduction. Third, opportunity cost: I have found a better risk-reward idea in the same sector and the marginal capital is better deployed elsewhere.

The discipline I find most important is distinguishing between noise and signal. A single weak quarter is usually noise. Two consecutive quarters of declining leading indicators is signal. The monthly tracking is specifically designed to detect that pattern before the market prices it in.`,
    tips: [
      'A clear sell discipline is as important as a clear buy discipline — many candidates only think about the entry',
      'Pre-defined checkpoints show rigour and reduce the risk of anchoring to a stale thesis',
    ],
  },
  {
    id: 'AM_B_006', type: 'AM', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What investment book, letter, or research piece has most influenced how you think about markets, and why?',
    keyPoints: [
      'Names a specific work and demonstrates genuine engagement with the ideas',
      'Explains which concept or framework changed their thinking',
      'Shows how they apply the ideas in their own analysis',
      'Reveals intellectual curiosity and depth of reading',
    ],
    modelAnswer: `Howard Marks' "The Most Important Thing" changed how I think about risk. Before reading it, I thought of risk primarily in terms of volatility — standard deviation, beta, Value at Risk. Marks reframes risk as the probability of permanent capital loss, which is a fundamentally different concept. A stock can be highly volatile but low-risk if the underlying business is sound and the entry price provides a margin of safety. Conversely, a low-volatility bond can be extremely risky if the issuer's creditworthiness is deteriorating.

The concept that influenced me most is his idea of "second-level thinking." First-level thinking says: "This is a good company, let's buy the stock." Second-level thinking says: "This is a good company, but everyone knows it's a good company, so the stock is overpriced relative to the quality of the business." That distinction between the quality of the asset and the quality of the investment at a given price is, I think, the single most important concept in investing.

I apply this practically by always asking: "What does the current price imply about future growth and margins, and do I think reality will be better or worse than what's priced?" If the market is already pricing in a good outcome, even a good company can be a bad investment. That framework has saved me from several value traps where the business looked cheap on trailing metrics but the market was correctly pricing in deterioration.`,
    tips: [
      'Genuine engagement with the ideas is more impressive than naming the "right" book',
      'Connecting the book to your own analytical practice shows you have internalised the concepts, not just read them',
    ],
  },

// ── IB Technical (batch 4) ──────────────────────────────────────────────
  {
    id: 'IB_T_050', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through how you would value a company with negative EBITDA but strong revenue growth.',
    keyPoints: [
      'DCF still works but requires modelling a path to profitability',
      'Revenue multiples as primary comparable metric',
      'Unit economics analysis — contribution margin, CAC payback, LTV/CAC',
      'Scenario analysis for burn rate and funding requirements',
      'Venture-style methods: comparable transactions, recent funding rounds',
    ],
    modelAnswer: `Traditional valuation based on earnings multiples breaks down when EBITDA is negative, so you need alternative approaches. The most common in banking is an EV/Revenue multiple using a carefully selected peer set of companies at a similar growth stage and in the same sector.

However, revenue multiples in isolation are dangerous because they say nothing about the path to profitability. You need to supplement with two things. First, a DCF that explicitly models the transition from losses to positive cash flow. You forecast revenue growth, the trajectory of gross margins as scale improves, operating leverage on the cost base, and the year in which the company turns EBITDA-positive. You then discount those future cash flows back at a WACC that reflects the higher risk profile — typically using a higher equity risk premium or an additional size/stage premium.

Second, you analyse unit economics. What is the contribution margin per customer or per unit sold? What is the customer acquisition cost, and what is the implied payback period? What is the lifetime value relative to acquisition cost? These metrics tell you whether the company's growth is economically viable or whether it is simply buying revenue at a loss.

In a banking context, you would also look at comparable transactions — particularly recent M&A or growth equity rounds in the sector — to triangulate the implied revenue multiple the market is paying. If three comparable SaaS businesses have been acquired at 8-12x forward revenue, that brackets your range.

The key risk is that negative-EBITDA companies are highly sensitive to assumptions about the terminal margin. A 5 percentage point change in the assumed steady-state EBITDA margin can shift the DCF output by 40-50%. That is why you present the valuation as a range with clearly labelled scenarios, not a point estimate.`,
    tips: ['Always acknowledge the limitation of revenue multiples and explain what you layer on top', 'Mentioning unit economics shows commercial awareness beyond pure financial modelling'],
  },
  {
    id: 'IB_T_051', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is a leveraged recapitalisation and when would a company do one?',
    keyPoints: [
      'Company borrows debt and uses proceeds to pay a special dividend or buy back shares',
      'Increases leverage to optimise capital structure',
      'Use cases: return cash to shareholders, deter hostile bids, PE portfolio company value extraction',
      'Risks: reduced financial flexibility, covenant constraints, credit rating downgrade',
      'Tax efficiency: interest is tax-deductible, dividends are not',
    ],
    modelAnswer: `A leveraged recapitalisation is when a company takes on significant new debt and uses the proceeds to make a large distribution to equity holders — either through a special dividend or a share buyback. The company's capital structure shifts materially towards debt and away from equity.

There are several motivations. First, capital structure optimisation. If a company is under-levered relative to its cash flow generation, it may be leaving value on the table. Debt is typically cheaper than equity on an after-tax basis because interest is tax-deductible, so increasing leverage up to a prudent level can reduce the weighted average cost of capital and increase equity value.

Second, shareholder returns. A company with a large cash balance or strong free cash flow generation may decide that the most efficient way to return capital is a debt-funded special dividend rather than a gradual buyback programme. This is particularly common in PE-backed businesses, where the sponsor wants to extract a return on invested capital before exit — effectively a dividend recapitalisation.

Third, anti-takeover defence. By increasing leverage, the company reduces its attractiveness as an acquisition target because the acquirer would be buying into a more levered balance sheet with less capacity for additional acquisition debt.

The risks are meaningful. Higher leverage reduces financial flexibility — the company has less room to absorb earnings volatility. Maintenance covenants in the new debt may restrict future strategic actions. And credit rating agencies will typically downgrade the company, increasing future borrowing costs.`,
    tips: ['Connect the mechanics to the strategic motivation — interviewers want to know you understand why, not just what', 'Mentioning the tax shield is essential — it is the core economic rationale'],
  },
  {
    id: 'IB_T_052', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'How would you think about the appropriate discount rate for a cross-border acquisition target in an emerging market?',
    keyPoints: [
      'Country risk premium on top of standard CAPM',
      'Currency risk: local vs hard-currency cash flows',
      'Political and regulatory risk assessment',
      'Approach: local WACC in local currency vs USD WACC with country risk premium',
      'Consistency: discount rate currency must match cash flow currency',
    ],
    modelAnswer: `The starting point is standard CAPM, but you need to layer on additional risk premia that reflect the specific risks of the emerging market.

The first adjustment is a country risk premium. You can estimate this using sovereign bond spreads — the difference between the yield on the country's USD-denominated government debt and US Treasuries of the same maturity. Alternatively, you can use a country risk score from Damodaran or a ratings-based approach. This premium compensates for political instability, weaker rule of law, expropriation risk, and other institutional risks that do not exist in developed markets.

The second consideration is currency. You must be consistent: if you forecast cash flows in the local currency, your discount rate should be a local-currency WACC. If you forecast in USD or GBP, the discount rate should be in that currency with a country risk premium. Mixing currencies — local cash flows discounted at a hard-currency rate — is a common error that produces misleading valuations.

In practice, I would build the cost of equity as: risk-free rate in the relevant currency, plus beta times the equity risk premium for a developed market, plus a country risk premium. For the risk-free rate, if I am discounting local-currency cash flows, I use the local government bond yield; if hard-currency cash flows, I use US Treasuries or UK gilts plus a spread.

The cost of debt also requires adjustment. Local borrowing costs in emerging markets are typically higher, reflecting both the country risk and the inflation differential. If the target borrows locally, I use local lending rates; if in USD, I use the sovereign spread plus a corporate credit spread.

A practical cross-check is to run the valuation both ways — local currency with local WACC, and hard currency with adjusted WACC — and ensure they converge when you translate at the spot rate. Any divergence usually means an assumption is inconsistent.`,
    tips: ['The currency consistency point is critical — many candidates get this wrong', 'Mentioning Damodaran country risk premium data shows you have done real research'],
  },
  {
    id: 'IB_T_053', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Walk me through the key differences between a stock deal and a cash deal from the acquirer perspective.',
    keyPoints: [
      'Cash deal: immediate EPS accretion/dilution depends on financing cost vs target earnings yield',
      'Stock deal: dilution from issuing new shares, accretion depends on relative P/E multiples',
      'Cash preserves upside for existing shareholders if deal succeeds',
      'Stock shares risk with target shareholders — signals uncertainty or overvaluation',
      'Tax implications for target shareholders differ (cash is immediately taxable, stock can be tax-deferred)',
    ],
    modelAnswer: `In a cash deal, the acquirer pays cash — funded from the balance sheet, new debt, or a combination. The impact on the acquirer depends on the cost of that cash. If the company uses existing cash, the opportunity cost is the return it was earning on that cash. If it borrows, the cost is the after-tax interest rate on the acquisition debt. The deal is accretive if the target's earnings yield — its net income divided by the purchase price — exceeds the after-tax cost of financing. Cash deals are clean: existing shareholders keep 100% of the upside if the acquisition creates value.

In a stock deal, the acquirer issues new shares to the target's shareholders. This is dilutive to existing shareholders because the share count increases. Whether the deal is accretive or dilutive to EPS depends on the relative P/E multiples. If the acquirer trades at a higher P/E than the target, the deal is likely accretive because you are issuing fewer shares (each worth more) to buy the target's earnings. If the acquirer's P/E is lower, the deal is likely dilutive.

From a signalling perspective, cash sends a stronger signal. It says: we believe this acquisition will create value and we are willing to take all the risk. Stock is often interpreted as the acquirer believing its own shares are overvalued — it is using expensive currency to buy real assets. That is why you often see acquirers use stock in bull markets when their shares trade at high multiples.

For the target's shareholders, cash is immediately taxable as a capital gain. Stock can be structured as a tax-deferred reorganisation, which means target shareholders roll their investment into the combined entity without triggering an immediate tax event. This can be a significant factor in negotiation.

In practice, most large transactions use a mix — cash and stock — to balance these considerations.`,
    tips: ['The relative P/E accretion/dilution test is a favourite interview question — make sure the mechanics are crisp', 'Mentioning the signalling implication elevates the answer beyond pure mechanics'],
  },
  {
    id: 'IB_T_054', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Explain the concept of a football field valuation chart and what each bar represents.',
    keyPoints: [
      'Horizontal bars showing valuation ranges from different methodologies',
      'DCF range: sensitivity to WACC, terminal growth, exit multiple',
      'Trading comps: range of multiples from peer set applied to target metrics',
      'Precedent transactions: historical deal multiples',
      '52-week high/low: market-based reference',
      'Purpose: triangulate a defensible valuation range',
    ],
    modelAnswer: `A football field chart is the standard output of a valuation analysis in investment banking. It displays horizontal bars, each representing the implied valuation range from a different methodology, stacked vertically so you can visually compare where the ranges overlap.

The typical methodologies shown are as follows. First, a DCF analysis, where the range comes from sensitising the discount rate and the terminal value assumption — either the terminal growth rate in a perpetuity model or the exit multiple in a terminal multiple approach. The low end might use a higher WACC and lower growth, the high end a lower WACC and higher growth.

Second, comparable company trading analysis. You select a peer group of publicly traded companies, calculate their valuation multiples — typically EV/EBITDA, EV/Revenue, or P/E — and apply the range of those multiples to the target's corresponding financial metric. The dispersion in peer multiples creates the bar's width.

Third, precedent transactions. You look at historical M&A deals in the same sector and extract the implied transaction multiples. These typically include a control premium over trading multiples, so precedent transaction bars usually sit above the trading comps bar.

Fourth, a 52-week trading range — the target's own share price history, which provides a market-based floor and ceiling.

The value of the chart is triangulation. No single methodology is definitive, but if three out of four approaches suggest a range of 8-10x EBITDA and one outlier suggests 12x, you have a defensible basis for your valuation conclusion. As a banker, you use the chart to anchor negotiations — pointing to the overlap zone as the fair value range.`,
    tips: ['Being able to explain what drives the width of each bar shows you understand the assumptions, not just the output', 'In pitches, the chart is often the single most important slide — know it cold'],
  },
  {
    id: 'IB_T_055', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'How does a change in working capital affect free cash flow, and why do acquirers focus on normalised working capital?',
    keyPoints: [
      'Working capital changes bridge EBITDA to cash flow',
      'Increasing working capital is a cash outflow; decreasing is an inflow',
      'Seasonal or one-off working capital swings distort underlying cash generation',
      'Normalised working capital: average level needed to run the business day-to-day',
      'Completion accounts: working capital adjustment mechanism in M&A',
    ],
    modelAnswer: `Working capital — the difference between current assets (receivables, inventory) and current liabilities (payables, accrued expenses) — represents the cash tied up in the day-to-day operations of the business. Changes in working capital directly affect free cash flow because they represent real cash movements that are not captured in the income statement.

If a company's receivables grow — because it is extending longer payment terms to customers or revenue is growing — that is cash the company has earned on paper but has not yet collected. It reduces free cash flow relative to reported EBITDA. Conversely, if the company extends its own payment terms to suppliers, payables increase, which is effectively a source of cash — the company is using supplier credit as working capital financing.

In an M&A context, acquirers focus on normalised working capital because actual working capital at any point in time may be distorted by seasonal patterns, one-off events, or deliberate management actions. A retailer at year-end has high inventory and high payables; six months later both are much lower. A company preparing for sale might aggressively collect receivables or delay supplier payments to inflate the cash position at completion.

The solution is a completion accounts mechanism. The buyer and seller agree on a target level of normalised working capital — typically based on a trailing average. At closing, actual working capital is measured. If it is below the target, the purchase price is adjusted downward to compensate the buyer for the shortfall. If above, the price adjusts upward. This ensures the buyer receives a business with a fair level of operating liquidity.

Getting the normalised working capital right is one of the most contentious aspects of deal negotiation — both sides have strong incentives to argue for a definition that favours them.`,
    tips: ['The completion accounts working capital mechanism is a favourite topic in lateral and associate interviews', 'Always distinguish between cash movements and accounting profit when discussing working capital'],
  },
  {
    id: 'IB_T_056', type: 'IB', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What is goodwill and how does it arise in an acquisition?',
    keyPoints: [
      'Goodwill = purchase price minus fair value of identifiable net assets',
      'Arises because acquirers pay a premium above book value',
      'Reflects intangibles: brand, customer relationships, synergies, going-concern value',
      'Goodwill is not amortised under IFRS/US GAAP but tested annually for impairment',
      'Impairment charge flows through the income statement as a non-cash expense',
    ],
    modelAnswer: `Goodwill is the difference between the price paid for a business and the fair value of its identifiable net assets — that is, the tangible assets plus identifiable intangible assets like customer contracts, brand value, and technology, minus liabilities.

It arises because acquirers almost always pay more than the book value of net assets. There are several reasons for this. First, the acquirer is paying for the value of the business as a going concern — a functioning operation with customer relationships, a trained workforce, and market position — not just a collection of assets on a balance sheet. Second, the acquirer is typically paying a control premium: the right to control the strategy and cash flows of the business is worth more than a minority stake. Third, the purchase price may embed expected synergies that the acquirer believes it can realise.

Under both IFRS and US GAAP, goodwill sits on the acquirer's balance sheet as a non-current asset. It is not amortised — unlike other intangible assets — but is instead tested annually for impairment. If the carrying value of the business unit to which goodwill is allocated falls below its recoverable amount, the goodwill is written down. This impairment charge flows through the income statement and reduces reported earnings, though it is a non-cash item.

In practice, large goodwill impairments signal that an acquisition has underperformed expectations. They are common after overpayment in deal booms — you saw significant write-downs across media and telecoms companies in the years after the 2000 TMT bubble.`,
    tips: ['Goodwill impairment is non-cash — make sure you note that when discussing its income statement impact', 'Knowing the difference between IFRS and US GAAP treatment (no amortisation under either) shows technical precision'],
  },
  {
    id: 'IB_T_057', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is a fairness opinion and why does a board of directors need one?',
    keyPoints: [
      'Independent assessment from a financial advisor that a transaction price is fair',
      'Protects the board from shareholder litigation',
      'Typically uses DCF, trading comps, and precedent transactions',
      'Does not guarantee the price is optimal — only that it falls within a fair range',
      'Conflicts: advisor may also be working on the deal as M&A advisor',
    ],
    modelAnswer: `A fairness opinion is a letter from a financial advisor — typically an investment bank or independent valuation firm — stating that, in their professional opinion, the price in a proposed transaction is fair to the shareholders from a financial point of view.

The primary purpose is legal protection for the board of directors. When a board approves a sale, merger, or other transaction that affects shareholder value, they have a fiduciary duty to act in shareholders' best interests. If shareholders later claim the board sold the company too cheaply, the fairness opinion provides evidence that the board obtained independent expert analysis before making the decision. It does not guarantee the price was the best possible outcome — it says the price falls within a range that a reasonable financial analysis would support.

The analysis behind a fairness opinion typically includes the same methodologies as a standard valuation: a DCF analysis, comparable company trading multiples, precedent transactions, and sometimes a leveraged buyout analysis to estimate what a financial buyer might pay. The advisor presents a range for each methodology and concludes whether the transaction price falls within or outside that range.

The conflict-of-interest issue is real. In many transactions, the advisor issuing the fairness opinion is also the M&A advisor to the company — and earns a success fee contingent on the deal closing. Critics argue this creates an incentive to issue a positive opinion regardless. Best practice is to engage an independent advisor — one with no other role in the transaction — to provide the fairness opinion separately.`,
    tips: ['Mention the fiduciary duty angle — it shows you understand the governance context, not just the financial analysis', 'The Revlon duties framework is worth knowing for Delaware-incorporated companies'],
  },
  {
    id: 'IB_T_058', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What are the main sources and uses of funds in an LBO, and how do you construct the table?',
    keyPoints: [
      'Sources: senior debt, mezzanine/subordinated debt, equity from sponsor, rollover equity',
      'Uses: equity purchase price, transaction fees, refinancing existing debt, cash to balance sheet',
      'Sources must equal uses — this is the balancing constraint',
      'Debt quantum driven by leverage multiples and coverage ratios',
      'Equity is the residual: total uses minus total debt capacity',
    ],
    modelAnswer: `The sources and uses table is the foundation of any LBO model. It answers two questions: how much does the deal cost, and where does the money come from?

On the uses side, you start with the equity purchase price — enterprise value minus existing net debt that stays in the business plus any net debt that is being refinanced. You add transaction fees: advisory fees to investment banks (typically 1-2% of enterprise value), legal fees, accounting fees, and financing fees on the new debt. If the target has existing debt that needs to be repaid at closing, that goes into uses as well. Finally, you may need to fund a minimum cash balance on the balance sheet.

On the sources side, you have several layers. Senior secured debt is the largest and cheapest tranche — this is typically a term loan from banks, sized at 3-4x EBITDA for a mid-market deal. Below that, you may have second lien or mezzanine debt at a higher rate, adding another 1-2x EBITDA. Then there is the sponsor equity — the cash invested by the PE fund. In some cases, management rolls over a portion of their existing equity into the new structure, which appears as both a source and a use (it nets out but is shown gross for transparency).

The fundamental constraint is that sources must equal uses. In practice, you size the debt tranches first — based on leverage multiples the lending market will support and coverage ratios the business can sustain — and the equity becomes the residual. If total uses are £500m and the debt market supports £350m of leverage, the sponsor needs to write a £150m equity cheque.

The equity cheque divided by the entry enterprise value gives you the equity contribution percentage — typically 30-50% in a standard LBO. The lower the equity contribution, the higher the leveraged returns if the deal works, but also the higher the risk.`,
    tips: ['Always mention that equity is the residual — it shows you understand the mechanics, not just the label', 'Knowing typical leverage multiples for mid-market vs large-cap LBOs demonstrates market awareness'],
  },
  {
    id: 'IB_T_059', type: 'IB', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'How would you advise a client on choosing between an IPO, a trade sale, and a PE sale as exit routes?',
    keyPoints: [
      'IPO: access to public markets, partial exit, ongoing disclosure obligations',
      'Trade sale: full exit, potential strategic premium, synergy-based valuation',
      'PE sale: secondary buyout, typically leverage-driven, full exit for existing sponsor',
      'Client-specific factors: size, sector, market conditions, control preferences',
      'Dual-track process: run IPO and M&A in parallel to maximise competitive tension',
    ],
    modelAnswer: `The choice between exit routes depends on four factors: the valuation each route can achieve, the certainty of execution, the time to completion, and the seller's ongoing objectives.

An IPO offers access to public market valuations, which in certain sectors — particularly technology and healthcare — can exceed private market multiples. However, an IPO is typically a partial exit: the selling shareholder lists the company but retains a significant stake subject to a lock-up period of 6-12 months. Execution risk is higher — the IPO window can close due to market volatility, and the pricing is ultimately determined by investor demand in the bookbuild. Post-IPO, the company faces ongoing disclosure requirements, quarterly reporting pressure, and the costs of public company governance.

A trade sale to a strategic acquirer typically achieves the highest absolute price because the buyer can pay for synergies. If a competitor can extract £30m of annual cost synergies, they can afford to pay 3-4 turns more than a financial buyer. The exit is complete: 100% of shares are sold, and the seller walks away with cash. Execution is relatively certain once terms are agreed, though regulatory risk can delay or block the transaction.

A PE sale — a secondary buyout — offers certainty and speed. PE buyers are sophisticated and can move quickly. However, their valuation is leverage-constrained: the price is ultimately determined by how much debt the business can support and the equity return the PE fund requires. Secondary buyouts typically trade at a modest premium to the first PE entry but below what a strategic buyer would pay.

My advice to a client would be to run a dual-track process: prepare for an IPO and an M&A process simultaneously. The competitive tension between the two routes maximises the seller's negotiating position. You only commit to one route when you have clarity on pricing from both.`,
    tips: ['Dual-track is the sophisticated answer — it shows you think about process strategy, not just valuation', 'Mentioning the lock-up period and partial exit constraint on IPOs shows practical awareness'],
  },
  {
    id: 'IB_T_060', type: 'IB', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What is the difference between enterprise value and equity value, and why do we use both?',
    keyPoints: [
      'Enterprise value = equity value + net debt (+ minority interests + preferred)',
      'Enterprise value is capital-structure neutral — comparable across companies',
      'Equity value is what equity holders own after satisfying all other claims',
      'EV multiples (EV/EBITDA) for comparing operating performance',
      'Equity multiples (P/E) for comparing returns to equity holders',
    ],
    modelAnswer: `Equity value is the value of a company that belongs to its shareholders — in a public company, it is the market capitalisation. Enterprise value is the total value of the business to all capital providers — equity holders, debt holders, and any other claimants.

The bridge from equity value to enterprise value is: add total debt, add minority interests, add preferred stock, subtract cash and cash equivalents. You are essentially asking: if I wanted to buy this entire business free and clear of all financial claims, what would it cost me? I would pay the equity holders the market capitalisation, assume the debt (or repay it), pay out minority interests, redeem preferred stock, and I would receive the cash on the balance sheet as part of the business.

We use both because they answer different questions. Enterprise value is capital-structure neutral — it strips out the effects of how the company is financed. This makes it appropriate for comparing companies with different leverage levels. If Company A has no debt and Company B is highly leveraged, their equity values might look very different, but their enterprise values — reflecting the underlying operating business — are directly comparable. That is why EV-based multiples like EV/EBITDA are the standard in investment banking.

Equity value and equity multiples like P/E are appropriate when you specifically care about the return to equity holders after debt service. A P/E of 15x tells you what the market is willing to pay for each pound of earnings after interest and tax — which is the residual that belongs to shareholders.

The most common error is matching enterprise value metrics with equity value multiples. You must never divide enterprise value by net income, or equity value by EBITDA, because the numerator and denominator would be inconsistent in their treatment of debt.`,
    tips: ['The consistency principle — EV with pre-debt metrics, equity value with post-debt metrics — is the single most important technical concept to nail', 'Knowing the full bridge (minorities, preferred) distinguishes a strong answer from an average one'],
  },
  {
    id: 'IB_T_061', type: 'IB', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is a break-up valuation and when would you use it?',
    keyPoints: [
      'Sum-of-the-parts valuation: value each division separately',
      'Uses different peer sets and multiples for each division',
      'Applicable to conglomerates or diversified businesses',
      'Conglomerate discount: market often values diversified companies below SOTP',
      'Activist investors use break-up analysis to argue for divestiture or spin-off',
    ],
    modelAnswer: `A break-up valuation — also called a sum-of-the-parts or SOTP analysis — values each business unit or division of a diversified company separately, using the most appropriate valuation methodology and peer set for each segment, and then sums the parts to get a total enterprise value.

The logic is that a conglomerate's divisions often operate in very different industries with different growth rates, margins, and risk profiles. Valuing the whole company on a single blended multiple misses this. For example, a company with both a high-growth technology division and a mature industrial division would be undervalued if you applied the industrial multiple to the entire business, and overvalued if you applied the technology multiple.

In a SOTP analysis, you would value the technology division at 15-20x EBITDA using tech peers, the industrial division at 8-10x using industrial peers, and then subtract net debt and corporate overhead costs to arrive at the implied equity value. You compare this to the company's actual market capitalisation.

If the SOTP value significantly exceeds the market cap, the company is said to trade at a conglomerate discount. This discount reflects the market's view that the management team is destroying value through complexity, capital misallocation, or dissynergies. Activist investors frequently use this analysis to argue that the company should sell or spin off divisions to unlock the trapped value.

In banking, SOTP is a standard valuation methodology for any company with more than one reportable segment. It is also used in restructuring contexts — when a distressed company is assessing which divisions to sell to raise cash and which to retain as the core going-concern business.`,
    tips: ['Mentioning the conglomerate discount and activist use case shows commercial awareness beyond the mechanics', 'Always note that you need to subtract unallocated corporate costs — candidates frequently forget this'],
  },

  // ── PE Technical (batch 4) ──────────────────────────────────────────────
  {
    id: 'PE_T_015', type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is a bolt-on acquisition in PE and how does it create value differently from a platform deal?',
    keyPoints: [
      'Platform: standalone investment, typically the initial acquisition in a sector',
      'Bolt-on: smaller add-on acquired by the platform to create value',
      'Multiple arbitrage: buy bolt-on at 5-6x, platform trades at 8-10x',
      'Operational synergies: shared overhead, procurement, distribution',
      'Bolt-ons can be done without additional equity from the sponsor',
    ],
    modelAnswer: `A platform acquisition is the initial investment a PE fund makes in a sector — typically a mid-market company with strong management, good market position, and a defensible business model. The platform serves as the foundation for a buy-and-build strategy.

A bolt-on acquisition is a smaller company acquired by the platform to add capability, geographic coverage, customer relationships, or scale. Bolt-ons are typically smaller — often 1-5x smaller than the platform — and are acquired at lower multiples because they are less institutional, less scaled, and often privately owned with no auction process.

The value creation mechanics are distinct from a standalone deal. First, multiple arbitrage: if the platform was acquired at 8x EBITDA and the bolt-on is purchased at 5x EBITDA, the bolt-on's earnings are immediately re-rated to the platform's multiple in the eyes of the market and eventual exit buyer. On £5m of bolt-on EBITDA, that is £15m of value created purely from the multiple uplift.

Second, operational synergies. The bolt-on's back-office functions — finance, HR, IT — can be consolidated into the platform. Procurement can be centralised to extract volume discounts. Revenue synergies may exist if the bolt-on serves a complementary geography or customer segment.

Third, bolt-ons can often be funded using the platform's existing debt capacity or cash flow, meaning the PE sponsor does not need to inject additional equity. If the bolt-on is equity-free, the sponsor's return on the incremental investment is effectively infinite.

The risk is integration execution. If the platform's management team is spending all its time integrating bolt-ons rather than running the core business, operational performance can deteriorate. Successful buy-and-build strategies require a dedicated M&A and integration function within the platform.`,
    tips: ['Multiple arbitrage is the key concept — make sure you can quantify it with a simple example', 'Mentioning the integration risk shows maturity and awareness of what goes wrong in practice'],
  },
  {
    id: 'PE_T_016', type: 'PE', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through the key risks in an LBO and how you would mitigate each one.',
    keyPoints: [
      'Leverage risk: covenant breach, refinancing risk, interest rate exposure',
      'Operational risk: EBITDA underperformance vs the investment case',
      'Exit risk: inability to exit at the target multiple or timeline',
      'Management risk: key person dependency, misaligned incentives',
      'Market risk: sector downturn, recession, regulatory change',
    ],
    modelAnswer: `The primary risks in an LBO fall into five categories, and for each there are specific mitigation strategies.

First, leverage risk. The defining feature of an LBO is high debt, which creates fragility. If EBITDA declines, leverage ratios spike and the company may breach covenants. Mitigation: structure the debt with covenant-lite terms where possible, negotiate ample headroom on maintenance covenants, use a mix of fixed and floating rate debt to manage interest rate exposure, and ensure the amortisation schedule is manageable relative to free cash flow. In recent years, sponsors have also negotiated equity cure provisions that allow them to inject capital to prevent technical default.

Second, operational risk. The investment case typically assumes EBITDA growth through revenue expansion, margin improvement, or cost reduction. If the business underperforms — because of competitive pressure, customer loss, or execution failure — the returns deteriorate rapidly because of the leverage amplification. Mitigation: conduct rigorous commercial due diligence, stress-test the model with downside scenarios, and ensure the value creation plan has multiple levers rather than relying on a single assumption.

Third, exit risk. PE funds have a finite life — typically 10 years — and need to realise investments within 3-7 years. If the exit market is closed (as in 2009 or late 2022), the sponsor may be forced to hold longer or accept a lower multiple. Mitigation: invest in businesses that are attractive to multiple buyer types — strategic acquirers, other PE funds, and public markets — so you have exit optionality regardless of market conditions.

Fourth, management risk. LBOs are operationally intensive — the management team must execute the value creation plan. Key person dependency or misaligned incentives can derail the investment. Mitigation: invest alongside strong management teams, structure equity incentive plans that align management's wealth with fund returns, and build bench strength below the C-suite.

Fifth, market and regulatory risk. A sector-wide downturn or adverse regulatory change can impair the entire thesis regardless of company-specific execution. Mitigation: diversify the portfolio across sectors, avoid over-concentration, and conduct thorough regulatory diligence as part of the investment process.`,
    tips: ['Structuring the answer by risk category with specific mitigations shows analytical rigour', 'Interviewers particularly value awareness of covenant mechanics and debt structure — not just the equity story'],
  },
  {
    id: 'PE_T_017', type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How do PE firms think about management incentive structures, and what are the typical mechanics?',
    keyPoints: [
      'Sweet equity: management invests at a lower valuation than the sponsor',
      'Ratchet: management equity percentage increases if returns exceed hurdles',
      'Vesting: typically time-based and performance-based conditions',
      'Leaver provisions: good leaver vs bad leaver treatment',
      'Alignment: management must have meaningful personal capital at risk',
    ],
    modelAnswer: `Management incentive structures in PE are designed to align the management team's financial interests with the fund's returns. The core principle is that management should participate disproportionately in the upside if they deliver exceptional performance, but must also have meaningful personal capital at risk so the alignment is genuine.

The typical structure has three components. First, management invests their own money — usually a meaningful portion of their personal wealth — to acquire equity in the NewCo. This is often structured as sweet equity, where management invests at a lower valuation per share than the PE sponsor. For example, if the sponsor invests at £1 per share, management might invest at £0.10 per share. This gives management a larger equity percentage for a smaller cash outlay, but also means their shares are subordinated — the sponsor's equity sits above them in the capital structure and gets repaid first.

Second, a ratchet mechanism. Management's equity percentage ratchets upward if the fund achieves returns above agreed thresholds — typically 2x MOIC or 20% IRR. At a base return, management might own 10% of equity; above 3x MOIC, that might ratchet to 20%. This creates a powerful incentive to deliver returns well above the minimum case.

Third, vesting and leaver provisions. Equity typically vests over 3-5 years, with acceleration on a change of control (exit). Leaver provisions distinguish between good leavers (departure due to illness, retirement, or redundancy) and bad leavers (resignation or termination for cause). Good leavers keep their vested equity at fair value; bad leavers may forfeit unvested shares and have vested shares bought back at the lower of cost and fair value.

The key tension is between generosity and dilution. More generous incentive plans motivate management but dilute the sponsor's returns. The best PE firms find the right balance — enough to genuinely motivate, not so much that the fund's economics are impaired.`,
    tips: ['Understanding sweet equity and ratchet mechanics is essential for PE interviews — these are frequently tested', 'The good leaver / bad leaver distinction shows you understand the practical governance side of PE'],
  },
  {
    id: 'PE_T_018', type: 'PE', category: 'Technical', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Explain the difference between gross and net returns in PE. Why does the distinction matter?',
    keyPoints: [
      'Gross returns: returns before management fees and carried interest',
      'Net returns: returns after fees — what LPs actually receive',
      'Management fee: typically 2% of committed capital (investment period) then 2% of invested capital',
      'Carried interest: typically 20% of profits above a hurdle rate (usually 8%)',
      'Fee drag: significant impact especially on smaller or lower-returning funds',
    ],
    modelAnswer: `Gross returns measure the performance of the underlying investments before any fees or carried interest are deducted. Net returns measure what the limited partners — the investors in the fund — actually receive after paying the fund manager.

The typical PE fee structure has two components. First, a management fee — usually 2% per annum of committed capital during the investment period (typically years 1-5) and 2% of invested capital or net asset value during the harvesting period (years 6-10). This fee is charged regardless of performance and covers the fund's operating costs — salaries, rent, travel, and deal expenses.

Second, carried interest — the performance fee. The standard is 20% of profits above a preferred return hurdle, typically 8% per annum. The preferred return ensures that LPs receive a minimum return on their capital before the GP participates in profits. Once the preferred return is met, the GP receives a catch-up — typically 100% of incremental profits until they have received 20% of total profits — and then profit is split 80/20 thereafter.

The distinction matters enormously for LPs evaluating fund performance. A fund that reports a 25% gross IRR might deliver only 18-19% net IRR after fees. On a 2x gross MOIC over five years, the net MOIC might be 1.7-1.8x. The fee drag is proportionally larger on smaller funds (where management fees are a higher percentage of returns) and on lower-returning funds (where the absolute fee amount is similar but the return pool is smaller).

When comparing fund performance, LPs should always compare net returns — gross returns tell you about the investment team's stock-picking ability but not about the economic value delivered to investors after the cost of accessing that skill.`,
    tips: ['Being able to calculate the fee impact on a simple example demonstrates numerical fluency', 'Mentioning the preferred return and catch-up mechanism shows you understand the waterfall, not just the headline percentages'],
  },
  {
    id: 'PE_T_019', type: 'PE', category: 'Technical', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What characteristics make a business attractive for a leveraged buyout?',
    keyPoints: [
      'Stable, predictable cash flows to service debt',
      'Defensible market position with barriers to entry',
      'Opportunities for operational improvement or growth',
      'Strong management team or ability to recruit one',
      'Low capex requirements relative to cash generation',
      'Clear exit path within the fund life',
    ],
    modelAnswer: `The ideal LBO candidate has five core characteristics, all of which ultimately trace back to one requirement: the ability to service significant debt while still growing equity value.

First, stable and predictable cash flows. Because the capital structure is heavily leveraged, the business must generate reliable free cash flow to meet interest payments and mandatory debt amortisation. Businesses with recurring revenue — subscription models, long-term contracts, mission-critical services — are ideal. Cyclical businesses with volatile earnings are more dangerous in an LBO because a downturn can trigger covenant breaches.

Second, a defensible market position. The company should have barriers to entry — whether through brand, regulatory licences, switching costs, network effects, or proprietary technology — that protect its cash flows from competitive erosion over the hold period. PE firms typically hold for 3-7 years; the business needs to be resilient over that horizon.

Third, operational improvement potential. The value creation plan needs levers beyond simple financial engineering. These might include cost reduction, pricing optimisation, geographic expansion, product line extensions, or bolt-on acquisitions. The best LBO candidates are well-run but sub-optimised — there is value to unlock without having to fix a broken business.

Fourth, low capital expenditure requirements. Asset-light businesses convert a higher proportion of EBITDA into free cash flow, which accelerates debt paydown and equity creation. Capital-intensive businesses — heavy manufacturing, infrastructure — can work in LBOs but require larger equity cheques and deliver lower equity returns.

Fifth, a clear exit path. The PE fund needs to sell the business within the fund's life. The ideal target is attractive to multiple buyer types and operates in a sector with active M&A and a functioning IPO market.`,
    tips: ['Leading with cash flow stability shows you understand the structural logic of an LBO', 'Mentioning the exit path shows you think about the full investment lifecycle, not just the entry'],
  },
  {
    id: 'PE_T_020', type: 'PE', category: 'Technical', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'What is a continuation fund and how does it work? Why have they become more common?',
    keyPoints: [
      'GP transfers assets from an existing fund to a new vehicle managed by the same GP',
      'Existing LPs can cash out or roll over',
      'New LPs invest fresh capital',
      'Addresses the problem of PE fund life constraints',
      'Pricing: independent valuation or competitive secondary process',
      'Conflicts of interest: GP is on both sides of the transaction',
    ],
    modelAnswer: `A continuation fund — sometimes called a GP-led secondary — is a transaction where a PE fund's general partner transfers one or more portfolio companies from an existing fund into a new vehicle, also managed by the same GP. Existing limited partners in the old fund are given the choice: cash out at the transaction price, or roll their interest into the new vehicle. New limited partners invest fresh capital alongside the rollovers.

The mechanics work as follows. The GP identifies portfolio companies that it believes have significant remaining value creation potential but the existing fund is approaching the end of its life — typically year 8-10. Rather than sell the asset in a time-pressured exit that might not maximise value, the GP sets up a new vehicle with a fresh hold period — usually 3-5 years. An independent advisor runs a process to determine fair value, and new LPs underwrite the investment at that price.

Continuation funds have become more common for several reasons. The exit environment has been challenging since 2022 — high interest rates, buyer-seller valuation gaps, and IPO market weakness have made traditional exits difficult. Continuation funds allow GPs to hold quality assets longer without forcing an exit in a weak market. They also allow GPs to reset the carry clock — crystallising carry on the existing fund and earning new carry on the continuation vehicle, which creates an obvious economic incentive.

The conflict of interest is the central concern. The GP is effectively on both sides of the transaction — selling from the old fund and buying for the new fund. The risk is that the GP transfers assets at inflated valuations to generate carry on the old fund. Mitigation includes independent valuation, LP advisory committee involvement, and competitive secondary processes that provide market-based pricing.`,
    tips: ['The conflict of interest angle is what separates a good answer from a great one — interviewers want to see you think critically', 'Continuation funds are a hot topic in PE — showing awareness of current market developments demonstrates genuine interest in the industry'],
  },

  // ── IB Commercial ───────────────────────────────────────────────────────
  {
    id: 'IB_C_001', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'How has the rise of private credit affected the traditional leveraged finance market, and what does that mean for investment banks?',
    keyPoints: [
      'Private credit has grown from $500bn to $1.5tn+ AUM since 2020',
      'Direct lenders now compete directly with leveraged loan syndication desks',
      'Private credit offers speed, certainty, and flexibility vs syndicated market volatility',
      'Investment banks losing market share in leveraged lending',
      'Some banks pivoting to advisory and distribution rather than balance sheet lending',
    ],
    modelAnswer: `Private credit has been one of the most significant structural shifts in leveraged finance over the past five years. Assets under management in the private credit space have roughly tripled since 2018, exceeding $1.5 trillion globally. Direct lenders — firms like Ares, Owl Rock, HPS, and the credit arms of large PE firms — now regularly provide the full debt stack for leveraged buyouts up to $2-3 billion in enterprise value, which was historically the exclusive domain of investment bank-led syndications.

The appeal to borrowers is straightforward. Private credit offers certainty of execution — no syndication risk, no market flex, no hung deal risk. The lender underwrites the full quantum and holds it on balance sheet. Speed is another advantage: a direct lender can commit to a deal in weeks rather than the months required for a syndication process. And the terms can be more bespoke — PIK toggles, flexible covenant packages, and creative amortisation structures that a broadly syndicated market would not accept.

For investment banks, this is a significant competitive challenge. The leveraged finance business historically generated revenue in three ways: commitment fees on underwriting, syndication fees on distribution, and net interest income on any retained positions. Private credit is disintermediating all three. When a PE firm goes directly to a private credit fund, the bank's role is eliminated entirely.

Banks are responding in several ways. Some are launching their own direct lending platforms — Goldman Sachs, JPMorgan, and others have raised private credit funds. Others are focusing on the largest deals, where the quantum exceeds what any single direct lender can provide and syndication is still necessary. And some are pivoting towards advisory — helping borrowers navigate the choice between public and private markets, earning fees for structuring and arranging rather than for balance sheet commitment.

The implication for junior bankers is that understanding both markets — public and private credit — is increasingly essential. The boundaries between the two are blurring, and the best advisors can structure solutions across both.`,
    tips: ['Knowing specific private credit firms by name demonstrates genuine market awareness', 'The nuance that banks are also launching private credit arms shows you understand the competitive response, not just the threat'],
  },
  {
    id: 'IB_C_002', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What is the current state of the IPO market and what conditions need to be in place for a strong IPO window?',
    keyPoints: [
      'IPO volumes declined sharply in 2022-2023 and have partially recovered',
      'Conditions for recovery: market stability, investor risk appetite, realistic valuations',
      'Sector trends: AI/tech companies leading the recovery',
      'Role of anchor investors and cornerstone tranches',
      'Impact of interest rates on growth company valuations and IPO appetite',
    ],
    modelAnswer: `The IPO market experienced a severe downturn in 2022 and 2023. Global IPO proceeds fell roughly 60% from the 2021 peak, driven by rising interest rates, equity market volatility, and a recalibration of growth company valuations. The SPAC market, which had generated enormous issuance in 2020-2021, effectively collapsed as post-merger performance disappointed and regulatory scrutiny increased.

The recovery through 2024-2025 has been selective rather than broad-based. Technology companies with proven profitability and AI exposure have been able to access the market successfully. But the window has remained narrow — companies need to demonstrate clear paths to profitability, reasonable valuations relative to public comps, and strong sponsor support to secure anchor orders in the bookbuild.

Several conditions need to align for a strong IPO window. First, equity market stability — not necessarily all-time highs, but low volatility and positive momentum that gives institutional investors confidence to allocate to new issues. Second, interest rate visibility — uncertainty about the rate path makes it difficult to price growth companies because the discount rate directly affects the present value of future cash flows. Third, realistic valuation expectations from sellers — the biggest killer of IPOs is the gap between what private owners expect and what public market investors will pay. 2021 vintage pricing is not coming back, and issuers who accept this reality can still access the market.

For investment banks, the IPO pipeline represents significant potential revenue — both in underwriting fees (typically 3-7% of proceeds) and in follow-on advisory relationships. Banks are actively advising pre-IPO companies on governance, financial reporting, and equity story development, positioning themselves for mandates when the window opens more broadly.`,
    tips: ['Knowing current IPO market conditions demonstrates you read deal news regularly', 'Mentioning the SPAC collapse as context shows broader market understanding'],
  },
  {
    id: 'IB_C_003', type: 'IB', category: 'Commercial', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Why do companies go through restructuring, and what role does an investment bank play in the process?',
    keyPoints: [
      'Triggers: overleveraged balance sheet, liquidity crisis, operational underperformance',
      'Bank role: advise on options, negotiate with creditors, execute transactions',
      'Company-side vs creditor-side advisory',
      'Key workstreams: liquidity analysis, business plan review, capital structure solutions',
      'Restructuring as a growth area in downturns',
    ],
    modelAnswer: `Companies enter restructuring when they can no longer meet their financial obligations — either because debt service exceeds cash generation, a liquidity event threatens the ability to pay near-term liabilities, or the business has deteriorated to the point where the existing capital structure is unsustainable.

The triggers vary. Some restructurings are driven by overleveraged balance sheets — often the legacy of aggressive LBOs or debt-funded acquisitions during benign credit markets. Others result from operational failure — loss of key customers, competitive disruption, or management missteps. External shocks — recessions, commodity price collapses, or regulatory changes — can also push otherwise viable businesses into distress.

Investment banks play advisory roles on both sides. On the company side, the bank advises the board and management on their options: can the business be stabilised with operational changes alone, or does the capital structure need to be addressed? The bank runs a cash flow and liquidity analysis to determine the urgency, develops a revised business plan, and then negotiates with creditors on behalf of the company — potentially seeking covenant amendments, debt-for-equity swaps, maturity extensions, or new money injections.

On the creditor side, a different bank advises the lender group or an ad hoc committee of bondholders. Their job is to protect creditor value — scrutinising the company's business plan, challenging assumptions, and ensuring that any restructuring solution gives creditors a fair outcome relative to their contractual rights.

The range of solutions includes out-of-court workouts, scheme of arrangement under UK law, Chapter 11 in the US, or formal administration and asset sales. The bank's value is in understanding all these tools and selecting the most appropriate one for the specific situation.`,
    tips: ['Understanding both company-side and creditor-side roles shows you know the advisory landscape', 'Restructuring is countercyclical — it is a strong career path during downturns, which is worth noting'],
  },
  {
    id: 'IB_C_004', type: 'IB', category: 'Commercial', difficulty: 'Hard',
    prepTime: 30, answerTime: 90,
    text: 'How is AI changing the investment banking industry, and where do you see the biggest impact over the next five years?',
    keyPoints: [
      'Deal execution: automated CIMs, faster financial modelling, document review',
      'Client advisory: market screening, target identification, pattern recognition',
      'Impact on junior roles: augmentation vs replacement debate',
      'Risks: hallucination in financial analysis, confidentiality concerns',
      'Strategic advisory remains human: relationship, judgement, negotiation',
    ],
    modelAnswer: `AI is affecting investment banking across three dimensions: deal execution efficiency, analytical capability, and client service — but with very different timelines and magnitudes of impact.

In deal execution, the near-term impact is already visible. Large language models can draft sections of confidential information memoranda, generate management presentation frameworks, and summarise due diligence documents in a fraction of the time it takes an analyst. Financial modelling is being augmented by AI tools that can build template models from term sheets and automatically cross-check for errors. Document review in due diligence — particularly for large M&A transactions with thousands of contracts — is being transformed by AI-powered extraction and analysis tools.

In analytical capability, AI is enhancing target screening and market mapping. Banks can now process vastly more data on potential acquisition targets — financial performance, news sentiment, patent filings, ESG metrics — and surface opportunities that would take a human team weeks to identify. Pattern recognition across historical deal data helps inform pricing and structuring recommendations.

The impact on junior roles is nuanced. The grunt work of formatting pitchbooks, building routine models, and compiling market data will increasingly be automated. But the training that comes from doing this work — learning the mechanics of deals through repetition — has traditionally been how juniors develop expertise. Banks will need to rethink the analyst development model.

Where AI will not replace humans is in the core advisory function. A CEO deciding whether to sell their company, a board evaluating a hostile bid, or a PE firm negotiating deal terms — these are fundamentally human interactions that require relationship, judgement, empathy, and persuasion. The value of a senior banker is their ability to navigate complexity, manage stakeholders, and exercise commercial judgement. That is not automatable in any meaningful timeframe.

The confidentiality risk is real. Bank-specific data used to train or fine-tune models must be ring-fenced to prevent information leakage between client engagements. This is an active area of investment for all major banks.`,
    tips: ['Balanced answers are essential — interviewers distrust both techno-utopianism and dismissive scepticism about AI', 'Mentioning the training model problem for juniors shows you have thought about this from a career perspective'],
  },
  {
    id: 'IB_C_005', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'What recent M&A deal has caught your attention and why? Walk me through the strategic rationale.',
    keyPoints: [
      'Names a specific deal with correct details (buyer, target, price, timing)',
      'Explains the strategic rationale from the acquirer perspective',
      'Addresses valuation: multiple paid, premium, funding structure',
      'Identifies risks or controversy',
      'Shows genuine interest and up-to-date market knowledge',
    ],
    modelAnswer: `I have been following the consolidation in European defence — specifically some of the cross-border deals that have emerged as European governments increase defence spending in response to geopolitical shifts. The broader theme is that European defence budgets are rising towards the NATO 2% target (and in some cases beyond), creating a multi-decade growth tailwind for the sector.

What makes these deals strategically interesting is the tension between industrial logic and political sovereignty. The consolidation makes perfect economic sense — European defence is fragmented compared to the US, with multiple national champions producing similar equipment at sub-scale. Combining capabilities would reduce duplication, improve R&D efficiency, and create companies with the scale to compete with US primes like Lockheed Martin and RTX.

The valuation dynamics are striking. Defence companies have re-rated significantly — from 8-10x EBITDA in 2021 to 15-20x for some names — reflecting the new spending environment. Acquirers are paying premium multiples, but the argument is that the earnings base is about to expand materially as order books fill. The question is whether today's multiples already embed the growth or whether there is further upside.

The risk is execution — cross-border defence mergers face intense regulatory scrutiny, national security considerations, and political sensitivity. Governments retain golden shares and veto rights over defence assets, and workforce issues are politically charged. Several proposed combinations have been blocked or restructured to address these concerns.

I find this sector interesting because it sits at the intersection of geopolitics, industrial strategy, and traditional M&A — exactly the kind of complex advisory mandate where investment banks add the most value.`,
    tips: ['You must have a specific deal ready — this is one of the most common interview questions', 'Showing you understand both the strategic rationale and the risks is more impressive than simple enthusiasm'],
  },
  {
    id: 'IB_C_006', type: 'IB', category: 'Commercial', difficulty: 'Medium',
    prepTime: 30, answerTime: 60,
    text: 'What do you think are the biggest risks to global financial markets over the next 12 months?',
    keyPoints: [
      'Names 2-3 specific, well-reasoned risks',
      'Explains transmission mechanisms: how the risk affects markets',
      'Shows awareness of interconnections between risks',
      'Distinguishes between tail risks and base-case concerns',
      'Avoids generic answers like "recession" without specificity',
    ],
    modelAnswer: `I would highlight three risks, in order of probability and potential impact.

First, the interest rate trajectory. Markets are pricing in a specific path of rate cuts, and any deviation — either because inflation proves stickier than expected or because central banks are more cautious than anticipated — would force a repricing across asset classes. This is particularly dangerous for highly leveraged sectors like commercial real estate and private credit, where valuations are built on assumptions about future financing costs. The transmission mechanism is direct: higher-for-longer rates compress equity multiples, increase debt service costs, and reduce the present value of future cash flows.

Second, geopolitical escalation. The current environment has multiple active conflict zones and rising great-power tension. The market risk is not the conflicts themselves — markets have largely adapted to the existing situation — but an unexpected escalation that disrupts energy supply chains, trade routes, or semiconductor manufacturing. The impact would be inflationary (commodity price spikes) and deflationary (trade disruption reducing global growth) simultaneously, which is the worst possible combination for policymakers and market participants.

Third, credit stress in private markets. The rapid growth of private credit has created a large pool of assets that are marked-to-model rather than marked-to-market. If underlying borrowers — particularly sponsor-backed companies that were leveraged at peak multiples in 2021 — begin to default at higher rates, the losses may emerge suddenly rather than gradually. The interconnection with public markets comes through the LP base: pension funds and insurance companies with large private credit allocations may be forced to sell public market assets to meet liquidity needs if private credit distributions slow.

These risks are interconnected — higher rates exacerbate credit stress and geopolitical escalation compounds inflation — which is what makes the current environment particularly challenging.`,
    tips: ['Three well-reasoned risks are better than five superficial ones', 'The interconnection point at the end elevates the answer — it shows systems thinking, not just a list'],
  },

// ── Universal — Cross-Track ─────────────────────────────────────────────
  {
    id: 'UNI_001', type: 'IB', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What is your greatest strength and how has it helped you professionally?',
    keyPoints: [
      'Names a specific, credible strength with self-awareness',
      'Provides a concrete example demonstrating the strength in action',
      'Connects the strength to the role they are applying for',
      'Avoids clichés and generic answers',
    ],
    modelAnswer: `My greatest strength is analytical persistence — the ability to stay with a problem until I have genuinely understood it, rather than settling for a surface-level answer.

A concrete example: during a debt advisory mandate, the client's financial model showed stable margins but my gut told me something was off. I spent an extra evening rebuilding the cost bridge from first principles and discovered that the company had been capitalising maintenance costs that should have flowed through the P&L. Once adjusted, EBITDA was 15% lower than presented, which fundamentally changed the leverage analysis we were presenting to lenders.

That persistence directly led to a more honest information memorandum, which protected the advisory team's credibility with lenders. The partner later told me that the banks commented on the quality of our financial analysis.

In this role, I believe that same quality would be valuable because finance interviews reward people who actually understand the mechanics rather than pattern-matching frameworks. And in the job itself, the ability to dig deeper than the headline numbers is what separates good analysis from average analysis.`,
    tips: ['Pick a strength that is genuinely relevant to the role — not generic leadership or teamwork', 'The example must be specific and recent, not hypothetical'],
  },
  {
    id: 'UNI_002', type: 'IB', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you failed. What happened and what did you learn?',
    keyPoints: [
      'Names a genuine failure, not a disguised success',
      'Takes personal responsibility rather than blaming external factors',
      'Shows specific learning and behavioural change afterwards',
      'Demonstrates maturity and self-awareness',
    ],
    modelAnswer: `In my second year at university, I applied to a competitive summer internship programme that I was very confident about. I had strong grades, relevant experience, and had prepared technically. I made it to the final round — a case study and partner interview — and was rejected.

The feedback was clear: my technical analysis was strong but I had failed to communicate my reasoning under pressure. When the partner pushed back on one of my assumptions, I became defensive rather than engaging with the challenge. I treated the pushback as a test to defend my position rather than an invitation to think together.

That failure forced me to confront a genuine weakness. I had conflated confidence with rigidity. In the months that followed, I deliberately sought out situations where my thinking would be challenged — I joined a debating society, presented investment pitches where the audience was explicitly tasked with finding holes, and practised responding to pushback by first acknowledging the point before defending my position.

The learning was that intellectual confidence and intellectual flexibility are not opposites — they are complements. The best analysts I have observed since are the ones who hold strong views loosely and update them gracefully under pressure. That is the standard I now hold myself to.`,
    tips: ['Genuine failures are more impressive than manufactured ones — interviewers can tell', 'The behavioural change must be concrete and observable, not just attitudinal'],
  },
  {
    id: 'UNI_003', type: 'IB', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'Where do you see yourself in five years?',
    keyPoints: [
      'Shows ambition without being unrealistic',
      'Demonstrates understanding of the career progression in their target industry',
      'Aligns personal goals with what the role offers',
      'Avoids vague answers or exit-signalling',
    ],
    modelAnswer: `In five years I want to be genuinely excellent at what I do — not just competent, but recognised as someone who delivers exceptional work and can be trusted with increasingly complex responsibilities.

In practical terms, that means having progressed through the analyst programme, developed deep technical expertise, and begun to take ownership of workstreams rather than just executing individual tasks. I want to be the person junior team members come to when they are stuck on a model or a process question, because that teaching ability signals genuine mastery.

I also want to have developed sector expertise. Finance is broad, and I believe the most valuable professionals are those who combine technical rigour with deep knowledge of a specific industry. Over five years, I want to understand one sector — its competitive dynamics, its key players, its valuation nuances — at a level where I can add genuine insight to client conversations, not just run the numbers.

Honestly, I am not someone who has a rigid five-year plan. I think the best career outcomes come from being excellent at each stage and letting opportunities emerge from that excellence. But the direction is clear: deeper expertise, greater responsibility, and a reputation for quality.`,
    tips: ['Avoid naming specific titles or promotion timelines — it sounds transactional', 'Showing genuine interest in learning and mastery is more compelling than ambition for its own sake'],
  },
  {
    id: 'UNI_004', type: 'IB', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you had to work with someone difficult. How did you handle it?',
    keyPoints: [
      'Describes a genuinely difficult interpersonal situation',
      'Shows empathy and attempt to understand the other perspective',
      'Demonstrates professional behaviour under stress',
      'Achieved a productive outcome despite the difficulty',
    ],
    modelAnswer: `During a group project in my final year, one team member consistently missed deadlines and delivered incomplete work. The project was 30% of our module grade, and the rest of the team was becoming increasingly frustrated.

My first instinct was to escalate to the tutor, but I decided to speak to the individual privately first. When I did, I learned that they were dealing with a family health issue they had not disclosed to the group. That changed the entire framing — this was not someone who was lazy or disengaged, but someone who was struggling and did not know how to ask for help.

I proposed a practical solution: we would redistribute the workload to reduce their share in the short term, they would take on a less time-sensitive component that they could complete when their situation stabilised, and I would act as a single point of contact rather than having the whole group chasing them for updates. I also encouraged them to speak to the tutor about an extension.

The project was completed on time and received a strong grade. More importantly, the team dynamic remained intact because we had addressed the problem with empathy rather than escalation.

The lesson I took away is that difficult behaviour almost always has a cause, and understanding that cause before reacting is almost always the better approach. In a professional context, I would apply the same principle — seek to understand before judging.`,
    tips: ['Never badmouth the difficult person — show you sought to understand their perspective', 'The resolution should demonstrate maturity and practical problem-solving'],
  },
  {
    id: 'UNI_005', type: 'IB', category: 'Behavioural', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What do you do outside of work or studies that you are passionate about?',
    keyPoints: [
      'Shows genuine passion and commitment, not performative interests',
      'Demonstrates qualities relevant to the role (discipline, curiosity, competitiveness)',
      'Reveals personality beyond the professional CV',
      'Avoids answers that feel rehearsed or strategic',
    ],
    modelAnswer: `I am genuinely passionate about distance running — I have run three half-marathons and am training for a full marathon. What I find compelling about distance running is that it is an honest test of preparation and discipline. On race day, you cannot bluff your way through 26 miles. Either you have done the training or you have not.

The parallels to professional life are real. Training for a marathon requires consistent effort over months, managing your energy across the session, and pushing through discomfort without quitting. There are days when the training plan says 18 miles and every part of your body wants to stop at 12. The discipline of continuing anyway — because you committed to the plan and you trust the process — is directly transferable to working on a complex deal or analysis that demands sustained focus.

I also find it genuinely meditative. Running for two hours with no music and no distraction is one of the few times I think clearly about problems without interruption. Some of my best ideas about investment theses or analytical approaches have come during long runs.

Beyond running, I read broadly — economic history, behavioural psychology, and long-form investigative journalism. I find that the best analysts draw on knowledge from outside their immediate domain.`,
    tips: ['Authenticity matters more than impressiveness — do not invent interests you do not actually have', 'If your interest has a genuine connection to work qualities, draw it naturally without forcing it'],
  },
  {
    id: 'UNI_006', type: 'IB', category: 'Behavioural', difficulty: 'Medium',
    prepTime: 30, answerTime: 75,
    text: 'Describe a time you had to learn something complex quickly. How did you approach it?',
    keyPoints: [
      'Names a specific, genuinely complex topic with a real time constraint',
      'Shows a structured learning approach, not just brute-force effort',
      'Demonstrates resourcefulness in finding the right sources',
      'Achieved a credible outcome within the time constraint',
    ],
    modelAnswer: `When I joined a debt advisory role, I was assigned to a leveraged finance mandate in the healthcare sector within my first week. I had strong financial modelling skills but almost no knowledge of healthcare — I did not understand reimbursement mechanisms, regulatory frameworks, or the economics of hospital groups versus pharmaceutical companies.

I had approximately five days before the first client meeting, where I would need to discuss the company's financial projections intelligently.

My approach was structured into three layers. First, I built a framework: I spent the first day reading two equity research initiations on the company and its closest peer, which gave me the sector vocabulary and the key value drivers. Second, I focused on the specific company: I read the last three years of annual reports cover-to-cover, paying particular attention to the management discussion and the risk factors section, which told me what the company itself considered its critical uncertainties. Third, I stress-tested my understanding by building a simplified model of the business from scratch — just revenue, margins, and cash flow — to see if I could reproduce the company's historical financials from first principles.

By the meeting, I was not an expert, but I could hold an intelligent conversation about the company's margin trajectory, its regulatory exposure, and the key assumptions in the management case. The partner later told me that the client had not noticed it was my first week.

The lesson was that structured learning — framework first, specifics second, application third — is far more efficient than trying to absorb everything at once.`,
    tips: ['The structure of your learning approach matters as much as the outcome — show you have a repeatable method', 'Naming specific sources (research reports, annual reports) shows genuine professional behaviour'],
  },
  {
    id: 'UNI_007', type: 'IB', category: 'Fit', difficulty: 'Easy',
    prepTime: 30, answerTime: 60,
    text: 'What questions do you have for me?',
    keyPoints: [
      'Asks thoughtful, specific questions that show genuine research',
      'Demonstrates interest in the role, team, or firm culture',
      'Avoids questions easily answered by the website',
      'Shows intellectual curiosity about the interviewer\'s own experience',
    ],
    modelAnswer: `I have three questions, if that is alright.

First, what is something about working here that you did not expect before you joined? I am interested in what surprised you — either positively or negatively — because that often reveals the real culture beyond what is on the website.

Second, I read that your team recently advised on [specific deal or project]. I would love to understand how that mandate came together — was it a competitive pitch, or an existing client relationship? I am curious about how business development works at this level.

Third, thinking about the analysts or associates who have been most successful here, what distinguishes the top performers from the merely competent? I want to understand what the bar looks like from the inside, so I can prepare for it honestly.

I genuinely find these conversations useful because the answers always tell me more about the firm than any amount of desk research.`,
    tips: ['Always prepare at least three questions — running out of questions signals low interest', 'The best questions reference specific things you have learned about the firm or interviewer'],
  },

]

// Merge additional questions and firm-specific questions into the main bank
questions.push(...additionalQuestions)
questions.push(...firmQuestions)

export function getRandomFirmQuestion(firm: string): Question | undefined {
  const pool = getFirmQuestions(firm)
  if (!pool.length) return undefined
  return pool[Math.floor(Math.random() * pool.length)]
}

export const INTERVIEW_TYPES: {
  value: InterviewType
  label: string
  description: string
  icon: string
  /** Badge text when `value` is too long for the pill (e.g. Consulting → Cons) */
  abbr?: string
}[] = [
  { value: 'IB', label: 'Investment Banking', description: 'M&A, DCF, LBO, capital markets', icon: '🏦' },
  { value: 'PE', label: 'Private Equity', description: 'LBO models, returns, value creation', icon: '💼' },
  { value: 'AM', label: 'Asset Management', description: 'Stock pitches, macro, portfolio construction', icon: '📊' },
  { value: 'HF', label: 'Hedge Funds', description: 'Long/short, shorts, alternative data', icon: '📈' },
  { value: 'Consulting', label: 'Consulting', description: 'Case frameworks, problem structuring', icon: '🔍', abbr: 'Cons' },
]
