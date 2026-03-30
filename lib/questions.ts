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
