import type { Question } from './types'

// ─── FIRMS DATA ──────────────────────────────────────────────────────────────

export const FIRMS_BY_TYPE: Record<string, { value: string; label: string; tier: string }[]> = {
  IB: [
    { value: 'Goldman Sachs', label: 'Goldman Sachs', tier: 'Bulge Bracket' },
    { value: 'J.P. Morgan', label: 'J.P. Morgan', tier: 'Bulge Bracket' },
    { value: 'Morgan Stanley', label: 'Morgan Stanley', tier: 'Bulge Bracket' },
    { value: 'Evercore', label: 'Evercore', tier: 'Elite Boutique' },
    { value: 'Lazard', label: 'Lazard', tier: 'Elite Boutique' },
    { value: 'Centerview', label: 'Centerview Partners', tier: 'Elite Boutique' },
    { value: 'Rothschild', label: 'Rothschild & Co', tier: 'Elite Boutique' },
    { value: 'Barclays', label: 'Barclays', tier: 'Bulge Bracket' },
    { value: 'Deutsche Bank', label: 'Deutsche Bank', tier: 'Bulge Bracket' },
    { value: 'UBS', label: 'UBS', tier: 'Bulge Bracket' },
    { value: 'Jefferies', label: 'Jefferies', tier: 'Mid-Market' },
    { value: 'Houlihan Lokey', label: 'Houlihan Lokey', tier: 'Elite Boutique' },
  ],
  PE: [
    { value: 'Blackstone', label: 'Blackstone', tier: 'Mega Cap' },
    { value: 'KKR', label: 'KKR', tier: 'Mega Cap' },
    { value: 'Apollo', label: 'Apollo Global', tier: 'Mega Cap' },
    { value: 'Carlyle', label: 'The Carlyle Group', tier: 'Mega Cap' },
    { value: 'CVC', label: 'CVC Capital Partners', tier: 'Large Cap' },
    { value: 'BC Partners', label: 'BC Partners', tier: 'Large Cap' },
    { value: 'Advent', label: 'Advent International', tier: 'Large Cap' },
    { value: 'Graphite Capital', label: 'Graphite Capital', tier: 'Mid-Market' },
    { value: 'Bridgepoint', label: 'Bridgepoint', tier: 'Mid-Market' },
    { value: 'Permira', label: 'Permira', tier: 'Large Cap' },
  ],
  HF: [
    { value: 'Citadel', label: 'Citadel', tier: 'Multi-Strategy' },
    { value: 'Bridgewater', label: 'Bridgewater Associates', tier: 'Global Macro' },
    { value: 'Millennium', label: 'Millennium Management', tier: 'Multi-Strategy' },
    { value: 'Point72', label: 'Point72', tier: 'Long/Short Equity' },
    { value: 'Two Sigma', label: 'Two Sigma', tier: 'Quant' },
    { value: 'Man Group', label: 'Man Group', tier: 'Systematic' },
    { value: 'Winton', label: 'Winton Group', tier: 'Systematic' },
    { value: 'Marshall Wace', label: 'Marshall Wace', tier: 'Long/Short Equity' },
  ],
  AM: [
    { value: 'BlackRock', label: 'BlackRock', tier: 'Passive/Active' },
    { value: 'Fidelity', label: 'Fidelity International', tier: 'Active' },
    { value: 'Baillie Gifford', label: 'Baillie Gifford', tier: 'Active Growth' },
    { value: 'Wellington', label: 'Wellington Management', tier: 'Active Multi-Asset' },
    { value: 'Schroders', label: 'Schroders', tier: 'Active Value' },
    { value: 'Vanguard', label: 'Vanguard', tier: 'Passive' },
    { value: 'Invesco', label: 'Invesco', tier: 'Active/Passive' },
  ],
  Consulting: [
    { value: 'McKinsey', label: 'McKinsey & Company', tier: 'MBB' },
    { value: 'BCG', label: 'Boston Consulting Group', tier: 'MBB' },
    { value: 'Bain', label: 'Bain & Company', tier: 'MBB' },
    { value: 'Oliver Wyman', label: 'Oliver Wyman', tier: 'Tier 2' },
    { value: 'LEK', label: 'L.E.K. Consulting', tier: 'Tier 2' },
    { value: 'Roland Berger', label: 'Roland Berger', tier: 'Tier 2' },
  ],
}

// ─── FIRM-SPECIFIC QUESTIONS ─────────────────────────────────────────────────

export const firmQuestions: Question[] = [

  // ══════════════════════════════════════════════════════════════
  // GOLDMAN SACHS
  // ══════════════════════════════════════════════════════════════
  {
    id: 'GS_F_001',
    type: 'IB', category: 'Fit', difficulty: 'Medium',
    firm: 'Goldman Sachs',
    prepTime: 30, answerTime: 75,
    text: 'Why Goldman Sachs specifically, and not a competitor like Morgan Stanley or JPMorgan?',
    keyPoints: [
      'Goldman\'s market-leading M&A franchise and advisory culture',
      'One-firm mentality: collaborative deal teams across divisions',
      'GS\'s role in landmark transactions (specific recent deals)',
      'Meritocratic culture: best idea wins regardless of seniority',
      'Specific division or product group rationale',
    ],
    modelAnswer: `The honest answer is that Goldman sits at the top of every advisory league table that matters — M&A, restructuring, high-yield — but that's true of a few firms. What differentiates Goldman for me is the one-firm culture.

When I've spoken to analysts and associates here, the consistent theme is that Goldman genuinely integrates across divisions. On a complex deal — say a semiconductor M&A where you need M&A advisory, leveraged finance, and equity capital markets simultaneously — the teams actually work together rather than competing for fees or credit. That integrated model produces better outcomes for clients and better learning outcomes for junior bankers.

I'm also drawn to the advisory DNA specifically. Goldman's M&A team has advised on some of the most consequential transactions of the last decade — the Activision-Microsoft deal, the ARM IPO, the major European consolidations. Being in those rooms, building those models, is where I want to start my career.

I want to be where the bar is highest, and I believe Goldman holds that standard across both technical rigour and client service. I've prepared hard for that bar.`,
    tips: ['Research 2–3 recent Goldman-advised deals in your target sector before the interview'],
  },
  {
    id: 'GS_F_002',
    type: 'IB', category: 'Technical', difficulty: 'Hard',
    firm: 'Goldman Sachs',
    prepTime: 30, answerTime: 90,
    text: 'Goldman\'s M&A team is pitching a strategic acquirer for a large-cap technology deal. Walk me through how you\'d frame the transaction rationale and key valuation considerations.',
    keyPoints: [
      'Strategic rationale: revenue synergies, cost synergies, capability acquisition',
      'Accretion/dilution analysis at different premiums',
      'Multiple methods: DCF, comparable companies, precedent transactions',
      'Synergy valuation and attribution',
      'Board considerations: fiduciary duty, fairness opinion',
    ],
    modelAnswer: `For a large-cap technology M&A pitch, I'd start with the strategic rationale because that's what drives board conviction. The frame is: why does this combination create more value together than separately? That typically comes down to revenue synergies — cross-selling, market expansion, bundled products — and cost synergies — duplicate functions, procurement, technology consolidation. Tech deals often have more revenue synergy potential than industrials, but they're harder to quantify.

On valuation, I'd run three approaches. First, a DCF of the target on a standalone basis with sensitivity analysis on growth rates and margins — that gives you the floor. Second, comparable companies — current trading multiples of close peers, adjusted for the target's growth and margin profile. Third, precedent transactions — what acquirers have paid for similar assets historically, which typically shows a 20–30% acquisition premium baked in.

The key tension in tech M&A is that DCFs often justify high multiples on growth assumptions, but the deal has to be accretive to EPS in year one or two for public company acquirers to get shareholder support. So I'd run an accretion/dilution analysis at various deal structures — all-stock, all-cash, mixed — across a range of synergy scenarios.

For Goldman's role specifically, you'd be preparing the fairness opinion for the board, which requires rigorous, defensible valuation — because if a shareholder challenges the deal, that opinion gets scrutinised in court. That's an extra layer of rigour beyond what you'd do in a pure advisory context.`,
    tips: ['GS is known for pushing on assumptions — be ready to defend every number'],
  },
  {
    id: 'GS_F_003',
    type: 'IB', category: 'Commercial', difficulty: 'Medium',
    firm: 'Goldman Sachs',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a recent deal Goldman Sachs has advised on and what you found most interesting about it.',
    keyPoints: [
      'Deal structure: buyer, seller, size, sector',
      'Strategic rationale from both sides',
      'Valuation multiples and financing structure',
      'Goldman\'s specific advisory role',
      'Your informed view — what was clever or challenging about it',
    ],
    modelAnswer: `One deal I've studied closely is [specific recent GS deal — e.g. Goldman's advisory role on a significant European M&A].

What I found most interesting is [transaction rationale — e.g. the acquirer's logic of using their inflated equity currency to buy assets trading at a discount]. The deal was priced at [X]x EV/EBITDA, which represented a [Y]% premium to the unaffected share price — and the debate in the market was whether that premium was sufficient given [specific circumstance, e.g. synergy potential or sector tailwinds].

From Goldman's position as [buyer/seller] advisor, the most interesting challenge would have been [e.g. defending the premium to the target's board, or structuring the deal to minimise regulatory risk]. The decision to structure it as [stock/cash/mixed] was particularly interesting because [specific reasoning about cost of capital or dilution dynamics].

What I think was clever about Goldman's work here was [e.g. the way they structured the break fee to manage regulatory risk while keeping the deal alive], which shows the kind of creative problem-solving that distinguishes elite advisory.`,
    tips: ['Have a specific, recent Goldman deal ready — research their website and the FT/WSJ deal tracker'],
  },
  {
    id: 'GS_F_004',
    type: 'IB', category: 'Behavioural', difficulty: 'Easy',
    firm: 'Goldman Sachs',
    prepTime: 30, answerTime: 75,
    text: 'Goldman operates a "one firm" philosophy. Tell me about a time you prioritised the team\'s success over your individual contribution.',
    keyPoints: [
      'Concrete example of team-over-self decision',
      'What you sacrificed or gave up',
      'Outcome for the team/project',
      'Link to what "one firm" means in practice at a bank',
    ],
    modelAnswer: `During my internship at Graphite Capital, we were preparing a full investment committee paper on a potential acquisition under a tight two-week deadline. Midway through, one of the analysts on the financial model became ill and had to step back at a critical point.

I had been assigned responsibility for the management presentation and strategic analysis, which I was almost done with. The choice was to complete my section and hand over a polished deck, or to step into the model work — which was behind and more critical to the IC paper.

I chose to drop my section and rebuild the model's last three tabs — the returns sensitivity, the debt schedule, and the management incentive waterfall. I worked two late nights with the remaining analyst to get it right.

My original section was less polished as a result — I had to simplify some of the competitive analysis I'd planned. But the IC paper passed review intact, and the investment recommendation was approved for further diligence. The associate leading the deal specifically mentioned the model quality in the review.

What I learnt is that in a high-performing team, your job is to identify where the critical bottleneck is and solve for that — not to protect your own work. I think that's precisely what "one firm" means: individual success matters less than deal success.`,
    tips: ['GS culture is team-oriented but also highly competitive — show you can hold both'],
  },

  // ══════════════════════════════════════════════════════════════
  // J.P. MORGAN
  // ══════════════════════════════════════════════════════════════
  {
    id: 'JPM_F_001',
    type: 'IB', category: 'Fit', difficulty: 'Easy',
    firm: 'J.P. Morgan',
    prepTime: 30, answerTime: 75,
    text: 'Why J.P. Morgan over other bulge brackets?',
    keyPoints: [
      'Full-service model: advisory, financing, sales & trading, research',
      'Strength in capital markets: leading DCM and ECM franchise',
      'Global reach with genuine sector depth',
      'Culture: client-first, long-term relationships',
      'Specific deal or product group rationale',
    ],
    modelAnswer: `What distinguishes J.P. Morgan from other bulge brackets is the genuine integration of advisory and capital markets. When a company is considering a complex transaction — an acquisition requiring leveraged financing, or an IPO with a concurrent secondary offering — J.P. Morgan can cover the entire capital structure seamlessly. The advisory team, the leveraged finance desk, and the equity capital markets team work together rather than as separate silos.

I'm particularly drawn to the capital markets franchise. J.P. Morgan consistently leads in high-yield bond issuance and investment-grade DCM globally — these are products that directly fund the transactions the advisory team structures. Understanding both sides of that equation — the buy side and the financing — is something I want to build early in my career.

I've also been struck by the long-term client relationships. Jamie Dimon's philosophy is that J.P. Morgan is most valuable when it shows up for clients consistently, not just when the fees are large. That culture of enduring client relationships, rather than transactional advisory, is where I want to develop.

In terms of specific focus, I'm most interested in [specific group — e.g. the EMEA M&A team or the natural resources group], and the recent [specific deal] was exactly the type of complex, cross-border advisory I want to be working on.`,
    tips: ['JPM values the ability to discuss both M&A and capital markets — prepare for both'],
  },
  {
    id: 'JPM_F_002',
    type: 'IB', category: 'Technical', difficulty: 'Medium',
    firm: 'J.P. Morgan',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through how you would structure the debt financing for a £500m LBO.',
    keyPoints: [
      'Typical leverage levels: 4–6x EBITDA depending on sector',
      'Debt tranches: RCF, TLA, TLB, senior secured notes, mezzanine',
      'Coverage ratios: interest cover >2x, debt/EBITDA path to deleveraging',
      'Market conditions impact on pricing (SOFR/SONIA + margin)',
      'J.P. Morgan\'s role as arranger/bookrunner in syndicated transactions',
    ],
    modelAnswer: `For a £500m LBO, let's assume we're buying a stable, cash-generative business at a 10x EBITDA multiple — so £50m EBITDA. J.P. Morgan would typically be the mandated lead arranger, structuring the debt package before syndicating to institutional investors.

The debt stack would likely include a revolving credit facility of around £50–75m for working capital needs. Then a first-lien term loan — the bulk of the debt — at roughly 3.5–4x EBITDA, so £175–200m. In the current market, that prices at SONIA plus around 400–450 basis points.

If the leverage targets require more debt — say to fund a higher purchase price or reduce equity contribution — you'd add a second-lien tranche at higher pricing, or possibly high-yield notes if the size warrants a 144A placement.

Total debt might be 4.5–5x EBITDA depending on sector quality. The key constraint is coverage: lenders want to see interest cover of at least 2x EBITDA and a clear path to deleverage below 3x within 4–5 years. The debt schedule needs to show that free cash flows service the debt even in a downside scenario.

From J.P. Morgan's perspective as arranger, we'd run syndication — marketing the paper to CLOs, credit funds, insurance companies — and the pricing would tighten or widen based on investor demand during the bookbuild.`,
    tips: ['JPM has the top leveraged finance franchise — expect deep debt structuring questions'],
  },
  {
    id: 'JPM_F_003',
    type: 'IB', category: 'Commercial', difficulty: 'Hard',
    firm: 'J.P. Morgan',
    prepTime: 30, answerTime: 90,
    text: 'Interest rates have been declining. How does this change the M&A and capital markets landscape, and what sectors would you expect to see most activity in?',
    keyPoints: [
      'Lower rates improve LBO financing economics and deal multiples',
      'Revival of large-cap M&A as financing window reopens',
      'Sector calls: PE-heavy sectors (software, healthcare), re-rating of real assets',
      'DCM perspective: refinancing wave, extension of maturities',
      'Risks: inflation persistence, geopolitical risk',
    ],
    modelAnswer: `Declining rates have meaningful and multi-layered implications for both M&A and capital markets.

For M&A, the transmission mechanism is clearest in PE. When rates were at 5–6%, the all-in cost of leveraged financing was 9–10%, which compressed LBO returns and made it hard to justify high entry multiples. As rates normalise lower, financing costs fall, which expands the range of deals that can deliver 20%+ IRR. I'd expect PE M&A volumes to pick up materially, particularly in the $500m–$2bn enterprise value range where banks can hold the debt before syndicating.

For strategic M&A, lower rates reduce WACC, which means higher DCF values — acquirers' own equity currency is worth more, and target valuations become easier to justify. The valuation disconnect that suppressed deal volumes in 2022–23 should narrow.

On sectors, I'd focus on a few specific opportunities. Software and healthcare services — both high-multiple, recurring-revenue businesses that were beaten down as rates rose — should see multiple expansion and renewed PE appetite. Real assets: infrastructure and real estate cap rates compress with rates, driving asset values up and transaction volumes with them. And energy transition — the capex requirements for decarbonisation are enormous, and cheaper financing makes those projects viable.

From a capital markets perspective, we'll see a significant refinancing wave. Corporates that extended maturities during the rate spike will opportunistically refinance at lower coupons. J.P. Morgan's DCM franchise is particularly well positioned for that volume.`,
    tips: ['J.P. Morgan interviewers test macro awareness alongside technical — read the FT daily'],
  },

  // ══════════════════════════════════════════════════════════════
  // MORGAN STANLEY
  // ══════════════════════════════════════════════════════════════
  {
    id: 'MS_F_001',
    type: 'IB', category: 'Fit', difficulty: 'Easy',
    firm: 'Morgan Stanley',
    prepTime: 30, answerTime: 75,
    text: 'Why Morgan Stanley, and which group interests you most?',
    keyPoints: [
      'MS\'s strength: M&A advisory + leading TMT and healthcare franchises',
      'Integrated model: ECM + advisory + wealth management',
      'Specific group rationale with research',
      'Culture: entrepreneurial within structure',
      'Recent MS-advised deal that impressed you',
    ],
    modelAnswer: `Morgan Stanley occupies a distinctive position in the market — it has a top-three M&A advisory franchise globally but also one of the most powerful ECM platforms, particularly in technology and healthcare. That combination means analysts here work on transactions that span the entire deal life cycle: a founder-led tech company might do a private capital raise, an IPO, and eventually an M&A exit — all potentially with Morgan Stanley.

The group I'm most interested in is the Technology, Media and Telecom team. Morgan Stanley has advised on some of the most consequential tech transactions of the last decade — the Salesforce-Slack deal, the Twitter privatisation, the ARM IPO. These aren't just large deals; they're genuinely complex, with real strategic debates about valuation methodology, deal structure, and execution risk.

I'm also drawn to the ECM capability in that context. TMT IPOs require coordination between M&A structuring, equity research, and sales and trading — and Morgan Stanley's ability to manage that process is market-leading. Understanding how an equity story gets built from inception to aftermarket performance is something I want to learn from the best.

Culturally, from my conversations with analysts here, the consistent message is that Morgan Stanley gives junior bankers exposure to senior client relationships earlier than peers. That matters to me — I want to be in the room, not just building the model.`,
    tips: ['Know a specific recent MS deal in your target sector — they test whether you\'ve done your homework'],
  },
  {
    id: 'MS_F_002',
    type: 'IB', category: 'Technical', difficulty: 'Hard',
    firm: 'Morgan Stanley',
    prepTime: 30, answerTime: 90,
    text: 'How would you value an early-stage technology company with no profits but high revenue growth?',
    keyPoints: [
      'Revenue multiples (EV/NTM Revenue) for pre-profit SaaS',
      'Rule of 40 and its impact on valuation',
      'DCF with extended projection period and terminal margin assumption',
      'Comparable companies on growth-adjusted basis (PEG equivalents)',
      'Last funding round / post-money valuation as reference point',
    ],
    modelAnswer: `Valuing a high-growth, pre-profit tech company requires adapting the standard toolkit. EBITDA multiples are useless when EBITDA is negative, so I'd anchor on revenue multiples — specifically NTM (next twelve months) revenue — because that's how the market prices these businesses.

The key metric for SaaS and high-growth software is the Rule of 40: revenue growth rate plus EBITDA margin should exceed 40% for a premium valuation. A company growing at 50% with a -10% EBITDA margin scores 40 — that's a high-quality profile. One growing at 20% with a -20% margin scores 0 — that's problematic.

For comparable analysis, I'd find 8–10 listed SaaS peers and map them on: ARR growth, gross margin, Rule of 40 score, and NTM EV/Revenue multiple. The regression between Rule of 40 and EV/Revenue multiple is typically linear, so you can derive a defensible range.

I'd also build a DCF, but extending the projection period to 10 years — because most of the value is in the terminal period — and using a terminal EBITDA margin of 25–35% (industry-standard for scaled SaaS) with a higher discount rate of 12–15% to reflect execution risk.

The final reference point is the last funding round — particularly if it was recent (last 12 months). Post-money valuations from Series C/D rounds show what sophisticated investors paid. A public market valuation significantly below the last private round is either a buying opportunity or a signal the round was overpriced — you need to reconcile that.`,
    tips: ['Morgan Stanley dominates tech IPOs — expect deep questions on SaaS metrics and growth company valuation'],
  },
  {
    id: 'MS_F_003',
    type: 'IB', category: 'Behavioural', difficulty: 'Medium',
    firm: 'Morgan Stanley',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you had to deliver difficult analysis that contradicted what your team or client expected.',
    keyPoints: [
      'Intellectual courage: delivering truth not consensus',
      'How you framed and communicated the finding',
      'How you handled pushback or pressure to change the conclusion',
      'Outcome: did the analysis prove right?',
      'What it shows about integrity in client advisory',
    ],
    modelAnswer: `During my debt advisory work at Tatsu Partners, we were advising a growth-stage company on a refinancing. The management team and CFO were convinced the business could support a leverage ratio of 5x EBITDA — they'd seen a comparable deal in their sector structured that way and had anchored on that as their target.

My task was to build the debt capacity analysis. When I ran the numbers — taking account of the company's capital expenditure requirements and working capital seasonality — the free cash flow available for debt service was materially lower than the headline EBITDA implied. Even in a base case, the business could comfortably support only 3.5–4x.

I presented this to the managing director before the client meeting. His initial reaction was that I should revisit the assumptions — the client had a strong view and we wanted to preserve the relationship. I walked through the model again, stress-tested the inputs, and came back with the same answer. I then prepared a sensitivity table showing what would need to be true — specifically, CapEx falling by 40% and working capital improving — for the 5x case to work.

In the client meeting, the MD presented my analysis including the sensitivity. The CFO challenged it, but the numbers held. Eventually, the refinancing was structured at 4x — below what the client initially wanted, but the loan was successfully syndicated at tighter pricing than the original ask, because the leverage ratio was credible to lenders.

The lesson I took is that the most valuable thing you can do as an advisor is give a client an honest answer they don't want to hear, delivered with rigour and respect. That builds trust more than agreement.`,
    tips: ['Morgan Stanley values intellectual honesty — show you can hold a position under pressure'],
  },

  // ══════════════════════════════════════════════════════════════
  // EVERCORE
  // ══════════════════════════════════════════════════════════════
  {
    id: 'EV_F_001',
    type: 'IB', category: 'Fit', difficulty: 'Medium',
    firm: 'Evercore',
    prepTime: 30, answerTime: 75,
    text: 'Why Evercore over Goldman or Morgan Stanley for M&A advisory?',
    keyPoints: [
      'Independent advisory model: no balance sheet conflict of interest',
      'Senior banker attention: smaller deal teams means more exposure',
      'Evercore\'s reputation for the most complex, contested transactions',
      'Culture: intellectual rigour over volume',
      'Specific recent Evercore mandate that demonstrates this',
    ],
    modelAnswer: `The case for Evercore over a bulge bracket comes down to independence and exposure. Evercore is a pure advisory firm — there's no balance sheet, no capital markets division, no proprietary trading. That independence removes a structural conflict that bulge brackets face: when a client is choosing between a bond offering and a sale process, Goldman's answer is inevitably influenced by which product earns more fees. Evercore's answer is only ever: what's the right outcome for your shareholders?

That independence is why Evercore gets mandated on the most contested, highest-stakes transactions. Boards under pressure — hostile takeover defence, activist defence, contested M&A processes — want advisors without agenda. Evercore has built its reputation advising on those situations, and that's exactly where I want to develop my career.

The second argument is exposure. Bulge brackets run large deal teams — an analyst might contribute to 15 processes simultaneously but go deep on none. Evercore's model is smaller, more focused teams on fewer, more significant deals. The exposure to senior bankers and to full deal processes is genuinely different.

I find the intellectual culture compelling too. Evercore attracts people who care more about the quality of the analysis than the size of the league table. I want to be surrounded by that standard.`,
    tips: ['Evercore interviewers probe whether you really understand what independence means in advisory'],
  },
  {
    id: 'EV_F_002',
    type: 'IB', category: 'Technical', difficulty: 'Hard',
    firm: 'Evercore',
    prepTime: 30, answerTime: 90,
    text: 'A company has received an unsolicited takeover approach at a 25% premium. Walk me through how you would advise the board.',
    keyPoints: [
      'Board\'s fiduciary duty: maximise shareholder value',
      'Initial response: buy time, assess strategic alternatives',
      'Valuation: is 25% premium adequate? Standalone DCF vs transaction multiples',
      'Process options: reject and run auction, negotiate, white knight, GOCO',
      'Poison pill, staggered board and other defensive measures',
      'Evercore\'s role: financial advisor with fairness opinion',
    ],
    modelAnswer: `The board's paramount duty is to maximise long-term shareholder value. That means the right response is almost never an immediate yes or no — it's to buy time and run a rigorous process.

The first step is to assess whether 25% is adequate. I'd build a standalone DCF to determine intrinsic value, run a comparable transactions analysis to see what similar companies have sold for historically, and model out what the business could achieve under different strategic scenarios. If the 25% premium is below our intrinsic value estimate, or below precedent transaction multiples, the board has grounds — and arguably a duty — to seek more.

Next, I'd consider the full range of options. One: reject the approach and stay independent, accelerating strategic plan execution to demonstrate value. Two: engage with the bidder and negotiate a higher price. Three: run a broader process — contact 3–5 other strategic and financial buyers to create competitive tension. Four: identify a white knight if the board is philosophically opposed to this particular acquirer. Five: explore leveraged recapitalisation to return capital and make a hostile takeover more expensive.

On defence: if the board wants time to pursue alternatives, a shareholder rights plan (poison pill) can be triggered to make acquisition prohibitively expensive for any single acquirer. Board composition matters too — a staggered board means a hostile acquirer can't immediately replace directors.

As Evercore, our deliverable is the financial opinion to the board: whether the consideration is fair from a financial point of view. That opinion has to be defensible in court if a shareholder challenges the process.`,
    tips: ['Evercore is known for defence mandates — have a framework for hostile takeovers ready'],
  },
  {
    id: 'EV_F_003',
    type: 'IB', category: 'Behavioural', difficulty: 'Hard',
    firm: 'Evercore',
    prepTime: 30, answerTime: 75,
    text: 'Evercore is known for working on the most complex deals. Tell me about the most analytically difficult problem you\'ve solved.',
    keyPoints: [
      'Genuinely complex problem (not just long hours)',
      'Your analytical approach: how you broke it down',
      'How you checked your work / dealt with uncertainty',
      'Outcome and what it demonstrated',
      'Link to the complexity that Evercore deals with',
    ],
    modelAnswer: `During my internship at Graphite Capital, I was asked to analyse the potential return impact of a management incentive scheme on a portfolio company investment case. The scheme was complex: tiered vesting, time and performance conditions, catch-up provisions that triggered at different exit multiples, and a secondary management buyout embedded in the exit waterfall.

The challenge was that the existing LBO model didn't account for management incentive dilution in the returns waterfall, but the IC paper needed to show the correct equity split at exit for different scenarios. I had to build this from scratch.

I started by mapping out every possible exit event — MOIC of 1.5x, 2x, 2.5x, 3x, 3.5x — and for each one, manually traced the contractual waterfall: which vesting conditions were met, how much equity management had accumulated, what the catch-up provisions implied. The iterative logic was circular in some scenarios — diluted equity values affect per-share prices which affect vesting conditions — so I had to use circular reference solver in Excel.

I then stress-tested the model by checking it against the simplified term sheet manually for three edge cases. I found an error in how I'd modelled the time-weighted vesting — fixed it, which changed the returns at the 2.5x MOIC scenario by 80bps.

The managing director used the analysis directly in the IC paper. The lesson was that complex problems require you to map the full logic before building anything — rushing to model before understanding the structure compounds errors.`,
    tips: ['Evercore judges you on analytical depth and intellectual rigour — give full detail on your method'],
  },

  // ══════════════════════════════════════════════════════════════
  // LAZARD
  // ══════════════════════════════════════════════════════════════
  {
    id: 'LAZ_F_001',
    type: 'IB', category: 'Fit', difficulty: 'Medium',
    firm: 'Lazard',
    prepTime: 30, answerTime: 75,
    text: 'Why Lazard, and what draws you to their restructuring or sovereign advisory franchise?',
    keyPoints: [
      'Lazard\'s distinctive position: restructuring + M&A advisory without balance sheet',
      'Sovereign debt advisory: advising countries, not just corporates',
      'Counter-cyclical business: restructuring grows in downturns',
      'Independence: objective advice without financing conflicts',
      'Specific Lazard mandate (Greek restructuring, major Chapter 11, etc.)',
    ],
    modelAnswer: `Lazard occupies a unique position that almost no other firm can claim. It combines elite M&A advisory with the pre-eminent restructuring franchise globally, all without a balance sheet. That independence isn't just a marketing point — it genuinely changes the quality of the advice, because Lazard has no incentive to push financing solutions rather than strategic ones.

The restructuring franchise is what truly differentiates Lazard for me. Most banks shut down advisory activity in recessions — deal volumes fall, fees dry up. Lazard becomes more important. Their work advising creditors and debtors in the largest insolvencies — Lehman Brothers, Caesars Entertainment, countless European restructurings — is some of the most technically demanding work in finance. You're trying to allocate losses across competing classes of creditors while preserving the going-concern value of a business. The game theory and valuation complexity there is extraordinary.

The sovereign advisory practice is something genuinely unique. Lazard has advised on Greece's debt restructuring, Argentina's default negotiations, Ukraine's sovereign debt. These are situations with enormous geopolitical stakes where the advisory work directly affects millions of people. I find that combination of technical complexity and real-world consequence deeply compelling.

I want to build expertise in complex situations, not just benign M&A. Lazard is the best place to do that.`,
    tips: ['Research Lazard\'s most famous restructuring mandates — they test whether you know the history'],
  },
  {
    id: 'LAZ_F_002',
    type: 'IB', category: 'Technical', difficulty: 'Hard',
    firm: 'Lazard',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through how you would value a distressed company in a restructuring scenario.',
    keyPoints: [
      'Going concern vs liquidation value — the fulcrum security',
      'Enterprise value at various recovery multiples',
      'Creditor hierarchy: secured, unsecured, mezzanine, equity',
      'Plan of reorganisation: who gets equity vs cash vs new debt',
      'Difference from healthy-company valuation: stressed multiples, liquidity haircuts',
    ],
    modelAnswer: `Valuing a distressed company requires a fundamentally different framework from a healthy M&A process. The core question isn't "what is this company worth?" but "where is the value break?" — meaning, which class of creditors is in the money, and which is out.

The starting point is enterprise value under a reorganisation scenario. I'd typically use a distressed multiple — EV/EBITDA at 5–6x for a stressed industrial, versus the sector's normal trading multiple of 8–9x — because a buyer of a restructured business demands a significant discount for execution risk and lost customers.

Once I have the enterprise value range, I apply it to the capital structure. If there's £300m of secured debt and £100m of unsecured debt, and my EV range is £250–350m, then the secured creditors are partially impaired, the unsecured creditors get nothing in the downside, and equity is clearly zero. The fulcrum security — the class of debt sitting at the point where value breaks — is typically the negotiating power centre. They typically receive the equity in the reorganised business.

The plan of reorganisation negotiates how enterprise value gets allocated. The debtor wants a high valuation (more value to equity/management), secured creditors want to be paid in full in cash, unsecured creditors want the highest possible recovery. Lazard typically represents one of these parties and needs to be able to argue the valuation from that perspective.

The technical difference from healthy M&A is the liquidity haircut on assets (forced asset sales produce 70–80 cents on the dollar), and the time value of the restructuring process itself — every month in Chapter 11 costs professional fees and depresses trading relationships.`,
    tips: ['Lazard restructuring interviews go very deep on creditor hierarchies and recovery analysis'],
  },

  // ══════════════════════════════════════════════════════════════
  // ROTHSCHILD & CO
  // ══════════════════════════════════════════════════════════════
  {
    id: 'ROTH_F_001',
    type: 'IB', category: 'Fit', difficulty: 'Easy',
    firm: 'Rothschild',
    prepTime: 30, answerTime: 75,
    text: 'Why Rothschild & Co specifically, and what attracts you to an independent advisory model?',
    keyPoints: [
      'Rothschild\'s heritage: 200+ year independent advisory institution',
      'European market dominance in M&A advisory',
      'Independence: no balance sheet, no conflicts',
      'Restructuring and debt advisory alongside M&A',
      'Global Financial Advisory (GFA) as elite advisory platform',
    ],
    modelAnswer: `Rothschild has something almost no other firm can claim: 200 years of independent financial advisory, family-owned, operating exclusively in the interest of its clients. That's not just heritage — it's a structural advantage in today's market where conflicts of interest between advisory and financing are increasingly scrutinised by boards.

What draws me specifically to Rothschild's Global Financial Advisory practice is the European franchise. In continental European M&A, Rothschild consistently sits at or near the top of league tables — advising major family-controlled companies, European governments, and large corporates. That matters to me because European deals have a complexity that US-centric banks often don't navigate as well: cross-border regulatory considerations, founder/family dynamics, corporate governance differences.

The restructuring practice is equally compelling. Rothschild has advised on some of the most significant debt restructurings and sovereign situations globally. The analytical toolkit required — understanding where value breaks in a capital structure, modelling different recovery scenarios, negotiating between competing creditor classes — is something I want to build.

And on a practical level, the smaller deal teams mean direct partner access. The accelerated development model here is real — analysts and associates get to present to boards earlier than at bulge brackets where senior coverage is more insulated from junior execution.`,
    tips: ['Rothschild values European perspective — know the European M&A landscape'],
  },

  // ══════════════════════════════════════════════════════════════
  // BARCLAYS
  // ══════════════════════════════════════════════════════════════
  {
    id: 'BARC_F_001',
    type: 'IB', category: 'Fit', difficulty: 'Easy',
    firm: 'Barclays',
    prepTime: 30, answerTime: 75,
    text: 'Why Barclays Investment Bank and what differentiates it from US bulge brackets?',
    keyPoints: [
      'Leading UK/European bank with global capabilities',
      'Strength in leveraged finance, high yield, credit',
      'FICC franchise: rates, credit, FX alongside IBD',
      'UK home market advantage in FTSE 100 advisory',
      'Less hierarchical culture than US bulge brackets',
    ],
    modelAnswer: `Barclays has a distinctive position in the market — a UK and European bank with genuine global scale in both advisory and capital markets. That combination of home market credibility and international reach is hard to replicate.

The leveraged finance franchise is what particularly interests me. Barclays consistently underwrites some of the largest LBO financings in Europe — the expertise in structuring and distributing high-yield bonds and leveraged loans, integrating that with the M&A advisory team, creates a deal capability that many European banks can't match. I want to understand how deal economics work across both advisory fees and financing execution, and Barclays offers that holistically.

The FICC business also gives exposure to rates and credit products that shape the market environment in which M&A happens. Understanding the rates market isn't separate from understanding M&A — it's integral to it. A banker at Barclays has that context naturally.

On culture, the feedback I've got from people who've worked at both Barclays and US bulge brackets is that Barclays is less hierarchical and gives junior bankers more client exposure earlier. The UK home market focus also means exposure to a broader range of deal types — privatisations, rights issues, UK public M&A — that I'd find harder to access at a US-headquartered firm with a narrower EMEA footprint.`,
    tips: ['Barclays interviews test knowledge of UK M&A dynamics and European debt markets'],
  },
  {
    id: 'BARC_F_002',
    type: 'IB', category: 'Technical', difficulty: 'Medium',
    firm: 'Barclays',
    prepTime: 30, answerTime: 75,
    text: 'What is the difference between a rights issue and a secondary offering, and when would a company choose each?',
    keyPoints: [
      'Rights issue: existing shareholders offered pro-rata new shares (pre-emptive rights)',
      'Secondary offering: new shares issued to public/institutions',
      'Rights issue: discount to market price, TERP calculation',
      'UK company law: pre-emptive rights default for UK listed companies',
      'Use cases: rights issue for distressed capital raises; secondary for strategic capital',
    ],
    modelAnswer: `A rights issue is a capital raise offered exclusively to existing shareholders on a pro-rata basis — shareholders receive the right to buy new shares in proportion to their existing holding, typically at a discount to the current market price. The right can be sold on the market if shareholders don't want to exercise it. Rights issues are the default mechanism for UK listed companies because of pre-emptive rights protections under UK company law and the FCA's Listing Rules.

A secondary offering — or in the US context, a follow-on — is where new shares are issued to the broader market or a select group of institutional investors. It's faster to execute (days rather than weeks), doesn't require a prospectus in all jurisdictions, and can raise money from investors who weren't previously shareholders.

The TERP — Theoretical Ex-Rights Price — is the weighted average of the old shares and new shares assuming full subscription. If you have 100 shares at £10 and issue 20 new shares at £8, the TERP is (100×£10 + 20×£8)/(120) = £9.67. The value of the right is the pre-issue price minus TERP.

A company would choose a rights issue for larger, more dilutive capital raises where existing shareholders need to be protected from dilution — particularly in stressed or turnaround situations. They'd choose a secondary (accelerated bookbuild) for a smaller, faster capital raise where speed is paramount and existing holder relations are less sensitive. Barclays as joint bookrunner would advise on that choice based on market conditions, time available, and the client's shareholder base.`,
    tips: ['Barclays ECM is strong — understand UK capital markets rules and equity issuance mechanics'],
  },

  // ══════════════════════════════════════════════════════════════
  // CENTERVIEW PARTNERS
  // ══════════════════════════════════════════════════════════════
  {
    id: 'CV_F_001',
    type: 'IB', category: 'Fit', difficulty: 'Hard',
    firm: 'Centerview',
    prepTime: 30, answerTime: 90,
    text: 'Centerview is the most selective advisory firm in the world. Why should we hire you, and what makes you ready for the intensity of this work?',
    keyPoints: [
      'Technical preparation: show mastery not just competence',
      'Intellectual curiosity: genuine interest in the complexity of deals',
      'High performance under pressure: concrete examples',
      'Coachability: willingness to learn from the best',
      'Unique perspective: what you bring that others don\'t',
    ],
    modelAnswer: `I won't claim to be fully ready — Centerview's work is among the most technically demanding in advisory, and I know there's a significant gap between where I am and what your partners expect. But I can tell you exactly what I bring and why I believe I can close that gap.

The first thing I bring is genuine analytical rigour. At Graphite Capital, I built complex LBO models under real IC pressure — not academic exercises. I've stress-tested my valuation work, argued with MDs about assumptions, and had to defend conclusions I believed were correct. That experience taught me the difference between knowing the right answer and being able to defend it in a high-stakes conversation.

The second is intellectual obsession with deal complexity. I read every major M&A deal in my sector. I analyse the announced deals in terms of deal rationale, pricing, structure, what worked and what didn't. I can talk credibly about the Centerview-advised transactions I've studied — not just what happened, but why the structure made sense given the constraints.

What makes me ready for the intensity is my demonstrated ability to work under significant pressure without cutting corners. At Tatsu Partners, we delivered a complex debt advisory paper in compressed timelines when additional analysis was required at the last minute. I didn't lower my standard — I worked longer.

And I'm deeply coachable. I know Centerview has the highest standards in the industry, and I want to be trained by those standards. The gap between my current level and your expectations is not a reason to reject me — it's a reason to hire me, because I'm here specifically because I want to be trained at the hardest level.`,
    tips: ['Centerview is extremely selective — show intellectual fire and technical mastery, not just competence'],
  },

  // ══════════════════════════════════════════════════════════════
  // BLACKSTONE
  // ══════════════════════════════════════════════════════════════
  {
    id: 'BX_F_001',
    type: 'PE', category: 'Technical', difficulty: 'Hard',
    firm: 'Blackstone',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through how Blackstone approaches a large-cap PE buyout — specifically how they think about value creation differently from mid-market PE.',
    keyPoints: [
      'Large-cap thesis: operational improvement at scale, not financial engineering',
      'Proprietary deal sourcing vs competitive processes',
      'Portfolio Operations team: value creation beyond financial metrics',
      'Exit optionality at large cap: strategic sale, IPO, secondary',
      'Sector focus: real estate, credit, PE as different risk-return profiles',
    ],
    modelAnswer: `Blackstone's approach to large-cap buyouts is fundamentally different from mid-market PE in three ways.

First, at deal sizes of £2bn+, financial engineering — pure leverage — accounts for less of the return. There's simply more regulatory scrutiny on leverage ratios at large cap, and lenders become more conservative. So Blackstone's returns model relies more heavily on EBITDA growth — either organic revenue growth or margin improvement. They've invested heavily in the Portfolio Operations team, which embeds operational experts into portfolio companies to drive genuine performance improvement. That's not available at a £200m mid-market firm.

Second, deal sourcing is different. At mid-market, you can win processes with slightly better analytical work or relationships with regional advisors. At large cap, every major investment bank is running the process professionally. Blackstone competes on two things: strategic insight — seeing a thesis others don't — and execution certainty — the confidence of management teams and sellers that a deal with Blackstone will actually close. Their track record on that is unmatched.

Third, exit optionality expands with scale. A mid-market company's exit routes are largely secondary buyout or trade sale. A Blackstone portfolio company can IPO on the NYSE or LSE, command attention from the largest global strategic acquirers, or do a continuation vehicle to retain exposure. That optionality has real option value in the return calculation.

Blackstone also integrates across strategies in a way no other firm does — the PE team can co-invest with real estate or credit on complex situations, which creates deal opportunities that competitors can't access.`,
    tips: ['Blackstone expects you to understand the mechanics of large-cap vs mid-market returns'],
  },
  {
    id: 'BX_F_002',
    type: 'PE', category: 'Fit', difficulty: 'Easy',
    firm: 'Blackstone',
    prepTime: 30, answerTime: 75,
    text: 'Why Blackstone over other mega-cap PE firms like KKR or Apollo?',
    keyPoints: [
      'Blackstone\'s scale and diversification across PE, real estate, credit, hedge funds',
      'Portfolio Operations: genuine value creation expertise',
      'Culture: meritocratic, data-driven, long-term',
      'Jon Gray\'s real estate legacy and Stephen Schwarzman\'s network',
      'Specific Blackstone investment that illustrates the thesis',
    ],
    modelAnswer: `The most honest answer is that Blackstone sits at a different scale from any competitor. Over $1 trillion in AUM across PE, real estate, credit, and hedge funds creates a platform where the knowledge transfer between strategies is genuinely differentiated. A PE investment in a logistics company benefits from Blackstone Real Estate's knowledge of warehouse markets. A healthcare investment benefits from Blackstone's credit team's understanding of the sector's debt capital structure.

KKR has a world-class portfolio operations team and strong industrial sector expertise. Apollo is arguably the best credit and distressed firm in the world. But Blackstone's diversification across asset classes is unique, and the scale generates proprietary data and market intelligence that improves investment decisions.

The Portfolio Operations team specifically is a differentiator. Blackstone has hundreds of sector experts embedded in portfolio companies — people who've run logistics networks, healthcare systems, media companies. Those people transfer best practices across the portfolio in a way that a pure-play financial firm cannot.

On culture, Blackstone is famously performance-oriented but also values long-term thinking. The alignment between the firm's own balance sheet investment in its funds and the GP's capital creates genuine long-term incentive alignment.

The investment I find most representative of the Blackstone thesis is [specific public case — e.g. Hilton Hotels — bought in 2007, taken private, transformed operationally, IPO'd in 2013, one of the most profitable PE investments ever]. The combination of leverage, operational improvement, and perfect exit timing illustrated exactly what Blackstone does best.`,
    tips: ['Know Blackstone\'s famous investments — Hilton, Invitation Homes, BioMed Realty'],
  },
  {
    id: 'BX_F_003',
    type: 'PE', category: 'Technical', difficulty: 'Hard',
    firm: 'Blackstone',
    prepTime: 30, answerTime: 90,
    text: 'Build a quick LBO framework for a £1bn enterprise value business with £100m EBITDA. What returns can PE generate at different leverage levels and exit multiples?',
    keyPoints: [
      'Entry: 10x EV/EBITDA, funded 5x debt + 5x equity',
      'Debt: £500m at ~7% all-in cost, £35m cash interest',
      'Equity invested: £500m',
      'Year 5 exit: EBITDA grows to £150m (8.5% CAGR)',
      'Returns at 10x exit: 2x MOIC, 15% IRR; at 12x: 2.5x, 20%',
    ],
    modelAnswer: `Let me build this from first principles. We have £1bn EV, £100m EBITDA — so we're buying at 10x.

On the funding side, I'll assume 5x leverage, so £500m of debt. That leaves £500m of equity. Current market pricing for this level of leverage might be SONIA plus 450bps — call it 8% all-in. Annual cash interest is £40m. If the business generates £100m EBITDA and has minimal CapEx relative to D&A, it's producing £60m of free cash flow after interest — so it's deleveraging at a meaningful rate.

Now let me run the return scenarios. Assume EBITDA grows from £100m to £150m over five years — that's about 8.5% annual growth, which is reasonable for a quality business. Debt has been paid down from £500m to roughly £300m through cash flow.

At exit year 5:
- Exit at 10x EBITDA: £1.5bn EV. Equity value = £1.5bn minus £300m debt = £1.2bn. MOIC = £1.2bn / £0.5bn = 2.4x. IRR ≈ 19%.
- Exit at 12x: £1.8bn EV. Equity = £1.5bn. MOIC = 3x. IRR ≈ 25%.
- Exit at 8x (multiple compression): £1.2bn EV. Equity = £0.9bn. MOIC = 1.8x. IRR ≈ 12%.

The key sensitivities are EBITDA growth — every 1% of additional annual growth adds roughly 0.2–0.3x MOIC — and exit multiple. The leverage amplifies returns in the upside but is highly destructive in the downside. This illustrates why entry multiple discipline is so important in PE.`,
    tips: ['Blackstone expects you to mentally compute LBO returns quickly and accurately'],
  },

  // ══════════════════════════════════════════════════════════════
  // KKR
  // ══════════════════════════════════════════════════════════════
  {
    id: 'KKR_F_001',
    type: 'PE', category: 'Fit', difficulty: 'Medium',
    firm: 'KKR',
    prepTime: 30, answerTime: 75,
    text: 'KKR is known for its operational focus. How would you approach creating operational value in a portfolio company you\'ve just acquired?',
    keyPoints: [
      'First 100 days: diagnosis, quick wins',
      'Revenue levers: pricing, expansion, go-to-market optimisation',
      'Cost levers: procurement, headcount efficiency, shared services',
      'Management team: alignment, incentives, capability gaps',
      'KKR Capstone: operational resource embedded in portcos',
    ],
    modelAnswer: `KKR's operational playbook is centred on the belief that financial engineering alone doesn't generate the best risk-adjusted returns — the real alpha comes from genuinely improving the business.

In the first 100 days post-acquisition, the priority is diagnosis: understanding the key value creation levers that management either hasn't identified or hasn't had capital and bandwidth to execute. KKR Capstone typically deploys a team of operational specialists to run this analysis alongside the management team. The output is a 3-year value creation plan with specific, measurable targets.

On the revenue side, the levers depend on the business. For a B2B software company, it might be pricing optimisation — are they capturing the value they're delivering? — or sales force effectiveness. For a consumer brand, it might be geographic expansion or digital channel development. The key is identifying the 2–3 highest-impact initiatives and resourcing them properly.

Cost improvement is often the most immediate value creator. Procurement consolidation across a portfolio creates buying power that a standalone company doesn't have — KKR might have 10 portfolio companies all buying similar raw materials or services, and can negotiate portfolio-wide contracts. Zero-based budgeting disciplines management teams to justify every cost line. Shared services consolidation removes redundant overhead.

Management alignment is perhaps most important. KKR is known for its management incentive programmes — tying management compensation tightly to equity performance means management acts like owners. The sweet equity pool, if structured correctly, makes management the most motivated they'll ever be.

The outcome is that KKR portfolio companies should deliver superior EBITDA growth compared to industry peers — that's ultimately what drives superior PE returns.`,
    tips: ['KKR interviews emphasise operational thinking — have specific value creation frameworks ready'],
  },
  {
    id: 'KKR_F_002',
    type: 'PE', category: 'Technical', difficulty: 'Hard',
    firm: 'KKR',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through how you would think about an add-on acquisition strategy for a KKR portfolio company in the healthcare services sector.',
    keyPoints: [
      'Platform thesis: why healthcare is conducive to roll-up',
      'Target screening criteria: EBITDA, geography, service line',
      'Synergy analysis: procurement, reimbursement leverage, back-office',
      'Integration risk: culture, clinical quality, regulatory',
      'Multiple arbitrage: buying at 5–6x, platform valued at 8–9x',
    ],
    modelAnswer: `Healthcare services is one of the most attractive sectors for an add-on strategy because the market is structurally fragmented — thousands of independent operators with strong local brands but sub-scale economics — and the tailwinds are durable: aging population, rising chronic disease burden, NHS and insurance underfunding driving demand for private capacity.

The platform thesis starts with a leading position in a sub-sector: say, occupational health, dentistry, or specialist outpatient therapy. KKR acquires the leading regional player as the platform — typically at 10–12x EBITDA for quality. The add-on strategy then buys smaller operators at 5–7x EBITDA.

Target screening criteria would focus on: revenue between £5–25m, EBITDA margin above 15% (healthy but with room to improve through integration), geographic adjacency to existing platform to avoid integration complexity, and clinical quality metrics above regulatory thresholds (critical in healthcare — you can't afford a care quality scandal).

The synergy value in healthcare services comes primarily from: procurement consolidation — negotiating better supply contracts as a larger buyer — reimbursement leverage — a larger network has more negotiating power with NHS commissioners and insurers — and back-office consolidation, particularly finance, HR, and compliance functions that are expensive to maintain independently at small scale.

The key risks are integration complexity — healthcare is regulated, clinical staff have strong professional identities and can walk out — and regulatory scrutiny as the platform grows. CMA and NHS scrutiny of private healthcare consolidation has increased. Mitigation is a disciplined integration team, strong operational support from KKR Capstone, and retaining clinical leadership.

The return mechanism is multiple arbitrage: buying 10 add-ons at 6x EBITDA that together add £30m EBITDA, and selling the enlarged platform at 10x. That creates £40m of pure value from the multiple differential alone — before any synergies.`,
    tips: ['KKR has major healthcare investments — show sector-specific knowledge'],
  },

  // ══════════════════════════════════════════════════════════════
  // APOLLO
  // ══════════════════════════════════════════════════════════════
  {
    id: 'APO_F_001',
    type: 'PE', category: 'Technical', difficulty: 'Hard',
    firm: 'Apollo',
    prepTime: 30, answerTime: 90,
    text: 'Apollo is known for credit and distressed investing. What is the difference between a distressed-for-control investment and a loan-to-own strategy?',
    keyPoints: [
      'Distressed-for-control: buying debt to acquire equity in restructuring',
      'Loan-to-own: originating debt knowing default is likely, aiming to own equity',
      'Fulcrum security: debt that converts to equity at the money',
      'Valuation analysis: enterprise value vs face value of debt',
      'Apollo\'s integrated model: PE + credit allows this across the capital structure',
    ],
    modelAnswer: `Both strategies aim to acquire equity ownership in a company through the debt markets, but the timing and mechanism are different.

In a distressed-for-control strategy, a firm like Apollo buys bonds or loans of a company that is already in financial distress — trading at 40–60 cents on the dollar — in the secondary market. The goal is to accumulate a controlling or blocking position in the fulcrum security — the debt tranche that sits at the point where enterprise value breaks. In the restructuring, that debt gets converted to equity, and Apollo emerges as the majority owner of the reorganised business. The investment thesis is: we bought debt at 50 cents, we believe the reorganised equity is worth more than that, so we're effectively buying equity cheaply.

Loan-to-own is a variant where Apollo originates the debt itself — structures and provides the financing to a stressed company knowing that default is possible or even probable. They price the debt to reflect both the coupon returns if the company survives and the equity upside if they end up owning it through default. This is often done in rescue financing situations where traditional lenders won't lend, so Apollo charges very high rates (15–20%+) and with covenant packages that give them control levers.

The analytical key to both is the same: what is the enterprise value of the business in reorganisation, and where does that value break in the capital structure? Apollo's credit team builds detailed recovery analyses across multiple scenarios.

Apollo's integrated model — combining one of the world's largest credit platforms with PE equity capabilities — is unique. They can hold the debt, participate in the restructuring process, and then run the portfolio company as a PE asset. That continuum is something pure credit funds or pure PE funds can't replicate.`,
    tips: ['Apollo is the most credit-sophisticated PE firm — go deep on debt structure and recovery analysis'],
  },

  // ══════════════════════════════════════════════════════════════
  // CVC CAPITAL PARTNERS
  // ══════════════════════════════════════════════════════════════
  {
    id: 'CVC_F_001',
    type: 'PE', category: 'Fit', difficulty: 'Medium',
    firm: 'CVC',
    prepTime: 30, answerTime: 75,
    text: 'Why CVC Capital Partners and what do you know about their investment approach in Europe?',
    keyPoints: [
      'CVC: largest European PE firm by AUM, recently listed on Euronext',
      'Focus: market-leading businesses in defensive sectors',
      'Geographic diversification: Europe, Americas, Asia',
      'Long-term hold orientation: several funds, patient capital',
      'Famous investments: Formula 1, Petco, Breitling, Unilever brands',
    ],
    modelAnswer: `CVC has built a unique position as the leading European PE firm globally, now managing over $180bn across strategies after its IPO on Euronext Amsterdam. The scale and track record speak for themselves — but what draws me specifically is the investment philosophy.

CVC focuses on market-leading businesses in sectors with durable competitive moats: healthcare, business services, technology-enabled services, and consumer brands. The common thread is defensibility — these are businesses that maintain pricing power through cycles and are not easily disrupted. In a PE market where some firms chase growth at any multiple, CVC has stayed disciplined on quality and entry price.

The investment portfolio illustrates this: Formula 1 is the quintessential CVC investment — a globally recognisable asset with structural scarcity value, growing the brand internationally and monetising rights. Breitling demonstrated the luxury brand value creation thesis. The Unilever brands acquisition shows CVC's ability to carve out and build standalone businesses from corporate parents.

The European focus matters to me personally. Continental European M&A has nuances — stakeholder capitalism, employee consultation rights, family shareholder structures — that require cultural intelligence alongside financial skill. I want to build that expertise.

CVC's recent IPO is also interesting strategically: it signals the maturation of the European PE industry and CVC's ambition to grow into a permanent capital institution, not just a fund-by-fund manager. That long-term trajectory is one I want to be part of.`,
    tips: ['CVC just IPO\'d — understand the implications of listed PE for investment decisions and culture'],
  },

  // ══════════════════════════════════════════════════════════════
  // CITADEL
  // ══════════════════════════════════════════════════════════════
  {
    id: 'CIT_F_001',
    type: 'HF', category: 'Technical', difficulty: 'Hard',
    firm: 'Citadel',
    prepTime: 30, answerTime: 90,
    text: 'Pitch me a long investment you would put on today at Citadel\'s equity fundamental strategies.',
    keyPoints: [
      'Clear thesis: what does the market underestimate about this company?',
      'Variant view: why you are right and the consensus is wrong',
      'Catalyst: what event will cause the market to reprice?',
      'Valuation: upside/downside with specific price targets',
      'Position sizing rationale and risk management',
    ],
    modelAnswer: `My long pitch is [Company Name] — let me walk through the thesis.

The setup: [Company] trades at [X]x NTM earnings, a [Y]% discount to its closest peers. The market is pricing in continued margin pressure from [specific headwind — e.g. rising input costs, competitive pressure in core segment]. I think that concern is substantially overpriced and there's a clear path to re-rating.

My variant view has three components. First, the margin pressure is cyclical, not structural. [Company]'s input cost exposure is primarily to [commodity] prices, which have peaked and are normalising. The consensus hasn't updated its margin assumptions for the trailing three months of commodity price moves. Second, the core business has significant pricing power that's been understated — they've taken [X]% price increases in each of the last two years with minimal volume loss, which demonstrates inelastic demand. Third, there's a new product category launching in [quarter] that consensus is modelling at zero contribution. My channel checks suggest early adoption is tracking above management guidance.

The catalyst is the Q[X] earnings release in [month]. I expect the company to beat consensus EBITDA by 8–12% and guide ahead, which triggers a re-rating from [X]x to [Y]x — implying a [Z]% price upside to my 12-month target.

On risk management: I'd size this at [X]% of the book with a stop-loss at [Y]% below entry if the thesis is wrong — specifically, if margin guidance disappoints and they blame structural factors rather than cyclical. The downside scenario to my target is a [W]% loss if I'm wrong on the margin recovery.`,
    tips: ['Citadel expects rigorous, catalyst-driven pitches with specific numbers — have a real idea ready'],
  },
  {
    id: 'CIT_F_002',
    type: 'HF', category: 'Technical', difficulty: 'Hard',
    firm: 'Citadel',
    prepTime: 30, answerTime: 90,
    text: 'How do you think about building a market-neutral long/short equity portfolio?',
    keyPoints: [
      'Beta-neutrality: equal dollar/beta exposure long and short',
      'Factor exposure: controlling for sector, style, size factors',
      'Pair trades vs basket shorts',
      'Position sizing: conviction-weighted, volatility-adjusted',
      'Drawdown management: when to cut vs when to hold',
    ],
    modelAnswer: `Market-neutral long/short aims to generate returns from stock selection — the alpha from picking relative winners and losers — while being insulated from market direction.

The starting point is beta control. A purely dollar-neutral portfolio (equal $ long and short) may still have market exposure if your longs are high-beta growth stocks and your shorts are low-beta defensives. True market neutrality requires matching beta on both sides. At Citadel's scale, this is typically managed through the risk system in real time.

Beyond beta, you need to manage factor exposures. If your longs are all value and your shorts are all growth, you're running a long-value/short-growth factor bet, not pure alpha. Most institutional platforms neutralise sector, size, and momentum factors — so that your P&L is driven by idiosyncratic stock selection, not macro factor tilts.

On the short side, I prefer pair trades to basket shorts where possible. Shorting the market-cap weighted sector ETF introduces basis risk — the ETF might not track your specific thesis. A specific short against a specific long — where one company wins at the other's expense — isolates the relative view more precisely.

Position sizing should reflect conviction per unit of risk — the Sharpe ratio of each idea, not just conviction on the direction. A very high-conviction idea in a volatile sector might be sized smaller than a moderate-conviction idea in a stable sector.

On drawdown management, the hardest discipline is distinguishing between a thesis being wrong and the market being temporarily wrong. The framework I use: has the fundamental thesis changed? Has the catalyst timing changed? Has the variant view been disproved by new data? If no to all three, hold the position. If any yes, cut.`,
    tips: ['Citadel runs complex multi-strategy books — show understanding of factor risk, not just stock picking'],
  },

  // ══════════════════════════════════════════════════════════════
  // BRIDGEWATER
  // ══════════════════════════════════════════════════════════════
  {
    id: 'BW_F_001',
    type: 'HF', category: 'Technical', difficulty: 'Hard',
    firm: 'Bridgewater',
    prepTime: 30, answerTime: 90,
    text: 'Bridgewater uses a risk-parity approach. Explain how risk parity differs from a traditional 60/40 portfolio and why it improves the risk-return profile.',
    keyPoints: [
      'Traditional 60/40: 60% equities dominate risk (equities ~3x more volatile than bonds)',
      'Risk parity: equalise risk contribution from each asset class',
      'Lever up bonds to match equity risk contribution',
      'All-weather: diversified across economic environments',
      'Sharpe ratio improvement from true diversification',
    ],
    modelAnswer: `Traditional 60/40 portfolios are far less diversified than they appear. Despite holding 40% in bonds by dollar weight, equities account for roughly 85–90% of total portfolio risk because equities are 3–4x more volatile than government bonds. When equity markets sell off — as they did in 2022, 2008, and 2001 — the bond allocation is insufficient to offset the equity drawdown.

Risk parity addresses this by targeting equal risk contribution from each asset class. If equities have 15% annual volatility and bonds have 5%, then to have equal risk contribution, you need to own roughly 3x more bonds (by risk) than equities. In practice, this means levering the bond allocation — borrowing to buy more bonds — so that their contribution to total portfolio volatility matches equities.

The economic rationale is diversification across macro environments. Equities perform well when growth is above expectations and inflation is under control. Bonds perform well when growth disappoints or inflation falls. Real assets — commodities and TIPS — perform well in inflationary environments. By constructing a portfolio with roughly equal risk exposure to each of these economic scenarios, you reduce the dependency on any single outcome.

Historically, risk parity portfolios have delivered Sharpe ratios of 0.8–1.0 compared to 0.4–0.6 for 60/40, because the true diversification means you're not just expressing a leveraged equity bet.

The critique is that leverage introduces its own risk — particularly in periods like 2022 when both equities and bonds fell together, which removed the diversification benefit. Bridgewater's All Weather fund did experience its worst drawdown in that period, which shows the model isn't immune to correlation breakdown.`,
    tips: ['Bridgewater expects deep macro thinking — know the economic machine framework and risk parity theory'],
  },
  {
    id: 'BW_F_002',
    type: 'HF', category: 'Fit', difficulty: 'Hard',
    firm: 'Bridgewater',
    prepTime: 30, answerTime: 90,
    text: 'Bridgewater has a unique culture based on radical transparency and meritocracy. How do you feel about receiving and giving completely candid feedback?',
    keyPoints: [
      'Genuine comfort with direct, unvarnished feedback',
      'Specific example of giving difficult feedback with positive intent',
      'Specific example of receiving criticism and changing behaviour',
      'Understanding that candid feedback is how Bridgewater makes better decisions',
      'Distinction between radical transparency and cruelty',
    ],
    modelAnswer: `I've thought deeply about Bridgewater's principles, and I find the radical transparency framework genuinely compelling — not as a performance for this interview, but because I've seen the alternative fail in practice.

At Graphite Capital, we had a situation where a model error was discovered the day before an investment committee presentation. The analyst responsible was clearly anxious about disclosing it. The natural instinct in most environments is to patch it quietly and not say anything. But my view, which I expressed to the team, was that we needed to disclose it to the MD immediately — explain what happened, what it changed, and what we'd done to verify the rest of the model. I said this directly, even though it was uncomfortable. The MD respected the transparency and we presented with corrected numbers.

On receiving feedback: I've had supervisors tell me that my written communication was too dense — that I was writing for analysts, not decision-makers. My initial reaction was defensiveness. Then I looked at the feedback objectively: were they right? Yes. I rewrote the section and my supervisor's comment on the next draft was that it was "markedly clearer." The discomfort of the initial feedback was worth it.

What I understand about Bridgewater's version of this is that it's about improving the quality of decisions, not about hierarchy or dominance. If the most junior researcher has a better analysis than a senior partner, the right answer is the junior researcher's. That requires everyone — including the senior partner — to receive that feedback without ego.

I don't pretend that's always comfortable. But I think it's right, and I want to work in an environment that values truth over comfort.`,
    tips: ['Bridgewater culture fit is as rigorous as the investment interview — be deeply honest, not performatively so'],
  },

  // ══════════════════════════════════════════════════════════════
  // POINT72
  // ══════════════════════════════════════════════════════════════
  {
    id: 'P72_F_001',
    type: 'HF', category: 'Technical', difficulty: 'Hard',
    firm: 'Point72',
    prepTime: 30, answerTime: 90,
    text: 'Walk me through how you would analyse a short thesis on a consumer discretionary company.',
    keyPoints: [
      'Structural vs cyclical bear case — which is more powerful?',
      'Evidence: declining unit economics, competitive disintermediation',
      'Timing: catalyst to force market to see it',
      'Borrow availability and cost of carry for the short',
      'Risk management: where you\'re wrong, what makes you cover',
    ],
    modelAnswer: `A good short thesis requires a specific, falsifiable variant view — not just "the stock is expensive."

For a consumer discretionary short, I'd start with the distinction between cyclical and structural bear cases. A cyclical short — the company is over-earning because of pent-up post-COVID demand that normalises — is real but has a natural ceiling. A structural short — the business model is being disrupted and the P&L trajectory is permanently impaired — is more powerful and shorter on the timeline.

For a structural short in consumer discretionary, I'd look for: customer acquisition costs rising year-over-year as digital ad costs inflate; same-store sales declining while new store economics deteriorate; gross margins compressing due to competitive price pressure; and management guiding towards "investment years" without quantifying the return on that investment.

The variant view has to be specific. If consensus expects the company to re-accelerate revenue growth in H2, my short thesis needs to explain exactly why that re-acceleration doesn't happen: perhaps consumer wallet share for this category is shrinking, or a specific competitor has launched a disruptive product, or the supply chain advantage that drove margins is eroding.

The catalyst is critical. A short can be directionally right but lose money for two years before the market sees it. I'd want a near-term event — an earnings print, a management departure, a competitor announcement — that forces re-rating.

On borrow and carry: a 3–4% annual cost of borrow is acceptable if I have high conviction on a 30%+ downside over 12 months. Above 8% borrow cost, the short needs to work quickly.

Risk management: I'd cover if management provides specific, credible evidence of the re-acceleration I'm sceptical about, or if the valuation contracts to a level where the risk-reward deteriorates.`,
    tips: ['Point72 values rigorous short thesis construction — show you think about borrow costs and catalysts'],
  },

  // ══════════════════════════════════════════════════════════════
  // MAN GROUP
  // ══════════════════════════════════════════════════════════════
  {
    id: 'MAN_F_001',
    type: 'HF', category: 'Technical', difficulty: 'Hard',
    firm: 'Man Group',
    prepTime: 30, answerTime: 90,
    text: 'How do systematic/quantitative strategies differ from discretionary investing, and what are the advantages and limitations of each?',
    keyPoints: [
      'Systematic: rule-based, back-tested, emotion-free execution',
      'Discretionary: judgment, qualitative information, forward-looking',
      'Systematic advantages: scalability, no emotional bias, consistent execution',
      'Limitations: backward-looking, crowding, regime change risk',
      'Man\'s AHL and Man Numeric as systematic + man discretionary integration',
    ],
    modelAnswer: `Systematic and discretionary investing represent fundamentally different theories about where alpha comes from.

Systematic strategies — like Man's AHL — generate trading signals from historical data patterns and execute them mechanically. The alpha hypothesis is that certain market phenomena are persistent: momentum in prices, mean reversion in valuations, carry in rates and FX. The advantages are significant: no emotional biases, consistent execution (the system doesn't have a bad day), scalability (you can run the same strategy across 200 markets without proportionally increasing headcount), and the ability to process vast amounts of data far faster than any human analyst.

The limitations are equally real. Systematic models are fundamentally backward-looking — they're trained on what worked in the past. They're inherently exposed to regime change: when the historical pattern breaks (as momentum strategies did in Q4 2018, and trend-following did in 2022's multi-directional volatility), the system continues executing into a losing trade because it has no discretion to override. Crowding is another risk: when many systematic funds run similar signals, the alpha erodes.

Discretionary investing — Man's GLG unit — relies on human judgment, qualitative analysis, and forward-looking thesis. A skilled PM can identify that a company's disclosed financials don't reflect a fundamental change in business quality, or that a sovereign credit has a political event risk that no model captures. The limitation is human: emotional biases, inconsistent execution, and non-scalability.

Man Group's integrated model — combining systematic and discretionary strategies under one firm — creates interesting synergies: systematic teams develop alternative data that discretionary PMs can use; discretionary teams can flag regime changes that cause systematic models to underperform. That integration is one of Man's genuine competitive advantages.`,
    tips: ['Man Group interviews often focus on the philosophical differences between systematic and discretionary'],
  },

  // ══════════════════════════════════════════════════════════════
  // BLACKROCK
  // ══════════════════════════════════════════════════════════════
  {
    id: 'BLK_F_001',
    type: 'AM', category: 'Technical', difficulty: 'Medium',
    firm: 'BlackRock',
    prepTime: 30, answerTime: 75,
    text: 'What is Aladdin, and why is it strategically important to BlackRock\'s position in the market?',
    keyPoints: [
      'Aladdin: risk operating system managing $20+ trillion of assets globally',
      'Revenue diversification: technology revenue alongside AUM-based fees',
      'Competitive moat: switching costs for institutional clients',
      'Data advantage: risk analytics improved by scale of assets managed',
      'Strategic threat/opportunity from AI and cloud migration',
    ],
    modelAnswer: `Aladdin — Asset, Liability, Debt and Derivative Investment Network — is BlackRock's proprietary risk management and operating platform. It manages the risk analytics, portfolio management, and trade execution for BlackRock's own $10 trillion of AUM, but also for more than $20 trillion of external client assets at pension funds, insurers, sovereign wealth funds, and now other asset managers.

The strategic significance is multi-layered.

First, it's a massive revenue diversification. BlackRock generates ~$1.5bn annually from Aladdin Technology revenue — fees that aren't correlated with market performance or AUM levels. When markets fall and management fees decline, Aladdin revenue is largely contractual and recurring. That makes BlackRock's earnings more stable than pure-play asset managers.

Second, and more importantly, it creates an extraordinary competitive moat. Aladdin is deeply embedded in clients' investment processes — changing their risk system requires re-training hundreds of people, rebuilding workflow integrations, and migrating years of historical data. The switching cost is enormous, which makes Aladdin clients extraordinarily sticky. Competitors find it extremely difficult to dislodge BlackRock from these relationships.

Third, the data advantage. Running risk analytics for $20+ trillion of assets gives BlackRock unparalleled market microstructure data, which improves the quality of BlackRock's own investment and risk decisions.

The strategic question is how Aladdin competes as the industry moves to cloud-native architectures and AI-enhanced analytics. BlackRock has invested in Aladdin on cloud, but there are newer competitors (Simcorp, Charles River) who argue their cloud-native systems are more flexible.`,
    tips: ['BlackRock expects you to deeply understand Aladdin — it\'s core to their moat narrative'],
  },
  {
    id: 'BLK_F_002',
    type: 'AM', category: 'Technical', difficulty: 'Medium',
    firm: 'BlackRock',
    prepTime: 30, answerTime: 90,
    text: 'Pitch me a sector or theme you would overweight in a global equity portfolio today and why.',
    keyPoints: [
      'Macro rationale: which economic regime benefits this sector?',
      'Structural drivers beyond the cycle',
      'Specific companies or securities to express the view',
      'Risk: what would make you wrong?',
      'Fit with portfolio construction (factor exposure, valuation)',
    ],
    modelAnswer: `I would overweight global energy infrastructure — specifically midstream and LNG companies — and here's the thesis.

The macro setup: energy transition is happening, but the transition is multi-decade. The world needs more natural gas as a bridge fuel to reduce coal dependence while renewables scale. LNG demand is growing structurally as Europe has permanently diversified away from Russian pipeline gas and Asian economies industrialise. Meanwhile, US shale production requires pipeline and export infrastructure at a scale that hasn't been built yet.

The structural driver is the underinvestment story. After the 2020 energy price crash, capex in traditional energy infrastructure was slashed. Regulatory headwinds discouraged new pipelines. The result is a structural supply constraint for energy infrastructure that will take 5–10 years to resolve — during which time the existing assets earn high returns with strong pricing power.

The companies I'd focus on are the large US midstream operators — [examples: Enterprise Products Partners, Kinder Morgan] — which trade at mid-single digit EV/EBITDA multiples, pay 6–8% dividend yields, and have decade-long take-or-pay contracts that provide earnings visibility. These are essentially infrastructure utilities with commodity price insulation.

For BlackRock specifically, this fits the client demand for real asset and infrastructure exposure with income characteristics — exactly the type of investment that pension fund clients want.

The risk: if the energy transition accelerates faster than expected and gas demand peaks earlier, these assets face stranding risk. The mitigant is the take-or-pay contract structure — even if volumes decline, the revenue is contractually protected for 15–20 years.`,
    tips: ['BlackRock interviews combine macro and stock-specific thinking — show both'],
  },

  // ══════════════════════════════════════════════════════════════
  // BAILLIE GIFFORD
  // ══════════════════════════════════════════════════════════════
  {
    id: 'BG_F_001',
    type: 'AM', category: 'Technical', difficulty: 'Hard',
    firm: 'Baillie Gifford',
    prepTime: 30, answerTime: 90,
    text: 'Baillie Gifford is known for long-term, high-conviction growth investing. Pitch me a company you believe could be 5–10x larger in 10 years.',
    keyPoints: [
      'Addressable market: total size and current penetration',
      'Durable competitive advantage: what protects the position over 10 years',
      'Management quality and capital allocation track record',
      'Financials: revenue growth, margin trajectory, cash generation',
      'Why now: what\'s changed that makes this the right time',
    ],
    modelAnswer: `My pitch is [Company] — a business I believe could be 5–10x larger in a decade. Let me build the case.

The addressable market is enormous and still early. [Company] operates in [sector — e.g. AI-driven drug discovery, space logistics, industrial automation] — a global market I estimate at [$X] billion today growing to [$Y] billion by 2035 as [structural driver — e.g. AI reduces drug discovery costs by 60%, making it economical to develop drugs for previously unviable indications].

The competitive position is defensible over a long horizon because of [specific moat — e.g. proprietary training data that took 10 years to accumulate and cannot be replicated; network effects from customer data; switching costs embedded in enterprise contracts]. I've looked at potential competitors and I don't see anyone within 3–4 years of matching that capability.

Management is exceptional. The founder-CEO has [specific quality — e.g. a 20-year record of patient capital allocation, having passed on short-term margin accretion for long-term R&D investment]. They own [X]% of the company, which aligns their long-term incentive with ours. Capital allocation history shows consistently high ROIC on invested capital.

Financially, the company is growing revenue at [X]% compounded, gross margins are [Y]% and expanding as scale builds, and free cash flow is [positive / inflecting positively] as the fixed cost base is leveraged. At [X]x NTM revenue, I think the market is undervaluing the duration and defensibility of this growth.

For Baillie Gifford, the question isn't whether there's volatility — there will be, and the stock might be down 40% in year three. The question is whether the 10-year outcome justifies holding through that volatility. I believe it does.`,
    tips: ['Baillie Gifford expects visionary, long-term pitches — not near-term trading ideas'],
  },
  {
    id: 'BG_F_002',
    type: 'AM', category: 'Fit', difficulty: 'Medium',
    firm: 'Baillie Gifford',
    prepTime: 30, answerTime: 75,
    text: 'Baillie Gifford held Amazon and Tesla through major drawdowns. How do you personally deal with significant mark-to-market losses on a position you still believe in?',
    keyPoints: [
      'Distinction between price change and fundamental change',
      'Thesis review: has any evidence invalidated the original investment rationale?',
      'Psychological discipline: process vs outcome',
      'Position sizing: sufficient conviction, not so large it forces selling',
      'Historical examples of great investments through painful periods',
    ],
    modelAnswer: `The framework that makes high-conviction investing intellectually coherent is the distinction between price change and fundamental change.

When a position is down 40%, there are two possible explanations: the market has learnt something genuinely important that I've missed — new evidence that invalidates the original thesis — or the market is repricing for reasons unrelated to the long-term fundamental story — macro fears, sector rotation, forced selling by other investors. These require completely different responses.

My process when facing a large mark-to-market loss is first to rigorously re-examine the original thesis. Has the competitive moat narrowed? Has management quality deteriorated? Has the addressable market shrunk? Has a competitor done something that changes the long-term trajectory? If the honest answer to all of these is no, then the thesis is intact and the price change is noise.

The psychological challenge is real and I won't pretend it isn't. The human brain interprets price decline as evidence of error, even when the fundamentals are unchanged. The discipline is to evaluate the business, not the stock. Amazon was down 90% from 1999 to 2001 — the business model was in fact working and the competitive moat was widening. Selling in 2001 because the price was painful was the mistake; holding because the fundamentals were intact was the right decision.

Position sizing matters here. If a position is sized so large that a 40% drawdown threatens fund performance materially, the position manager faces pressure that can override genuine fundamental conviction. Baillie Gifford's approach of concentrated but not excessively large positions preserves the ability to hold through volatility.

I've built this muscle in my academic and personal investing — the willingness to hold when the thesis is intact, and the rigour to cut when the thesis is genuinely wrong.`,
    tips: ['Baillie Gifford values psychological patience alongside analytical rigour — show both'],
  },

  // ══════════════════════════════════════════════════════════════
  // FIDELITY
  // ══════════════════════════════════════════════════════════════
  {
    id: 'FID_F_001',
    type: 'AM', category: 'Technical', difficulty: 'Hard',
    firm: 'Fidelity',
    prepTime: 30, answerTime: 90,
    text: 'Fidelity is known for bottom-up fundamental research. Walk me through how you would analyse a consumer staples company from scratch.',
    keyPoints: [
      'Business quality: brand strength, pricing power, distribution moat',
      'P&L analysis: revenue growth, gross margin, SG&A leverage',
      'Balance sheet and cash generation: ROIC, FCF conversion',
      'Valuation: EV/EBITDA, P/E vs history and peers',
      'Risks: private label competition, input cost inflation, channel disruption',
    ],
    modelAnswer: `For a consumer staples company, my analysis starts with the fundamental question: does this brand have genuine pricing power, and can it maintain it?

The qualitative assessment comes first. Is the brand in a category where consumers care about the brand (premium positioning matters) or is it commoditised (private label is a direct threat)? What is the distribution advantage — does the company have preferential shelf placement relationships, or is it fighting for every listing? What is the innovation track record — has management consistently launched successful line extensions that grow the category?

Then I move to the quantitative. I'd look at five years of revenue growth decomposed into volume and price — I want to see price/mix contributing positively, which tells me the brand has pricing power, not just volume growth. Gross margin trend tells me whether the pricing is covering input cost inflation. SG&A leverage tells me whether scale is improving profitability over time.

For Fidelity's fundamental analysis, I'd build a detailed driver model: category growth assumption, market share trend, pricing assumption (typically CPI + 0.5–1%), COGS per unit moving with commodity and labour costs, then SG&A as a percentage of sales. That drives EBIT, then I apply the tax rate and get to FCF.

Capital allocation matters enormously for consumer staples. The best companies generate very high ROIC — 20–30% — because they don't need heavy capex. They should return capital via dividends and buybacks rather than empire-building acquisitions.

Valuation: I'd compare EV/EBITDA and P/E to the company's own 10-year history and to sector peers. Consumer staples often trade at 18–22x earnings in normal conditions — any significant discount to that range requires investigation.

Key risks: own-label growth in a recessionary environment, input cost inflation (particularly food ingredients and packaging), and direct-to-consumer disruption from challenger brands on social media.`,
    tips: ['Fidelity values detailed, structured financial analysis — go through every P&L line'],
  },

  // ══════════════════════════════════════════════════════════════
  // WELLINGTON MANAGEMENT
  // ══════════════════════════════════════════════════════════════
  {
    id: 'WEL_F_001',
    type: 'AM', category: 'Fit', difficulty: 'Medium',
    firm: 'Wellington',
    prepTime: 30, answerTime: 75,
    text: 'Wellington is a partnership owned by its employees. How does that ownership structure affect investment decision-making and culture?',
    keyPoints: [
      'Long-term orientation: no quarterly earnings pressure from public market owners',
      'Collaborative culture: PMs share research across strategies',
      'Talent retention: partners have direct financial stake',
      'Client alignment: no conflict between shareholder returns and client outcomes',
      'Why this matters for investment quality',
    ],
    modelAnswer: `Wellington's partnership structure is genuinely differentiating, and not just culturally — it has direct implications for investment quality.

The most important effect is long-term orientation. A publicly listed asset manager faces pressure from its own shareholders to optimise for near-term earnings — which can mean cutting costs in research teams during market downturns, or launching products that gather AUM quickly rather than necessarily serve clients best. Wellington's partners have their own capital tied up in the firm long-term, which creates the opposite incentive: invest in research capability, maintain client relationships through performance cycles, and take a 10-year view on the business.

The collaborative culture is a direct product of this structure. At many asset management firms, portfolio managers hoard research because alpha is their personal compensation driver — sharing it with another PM who might use it first reduces their edge. Wellington's partnership structure changes that calculus: every partner benefits when the firm as a whole does well. The result is genuine research sharing across strategies and asset classes. A credit analyst's insight on a pharmaceutical company's debt structure gets shared with the equity team covering the same company.

Client alignment is structurally better. Wellington isn't trying to maximise stock-based compensation for senior executives or dividend payouts to external shareholders. The client is the reason for the business. That sounds obvious but it's actually quite rare.

For me personally, that culture of genuine collaboration and long-term investment quality is exactly the environment I want to develop in. I want to be part of an institution that evaluates success over decades, not quarters.`,
    tips: ['Wellington deeply values the partnership culture narrative — show you genuinely understand it'],
  },

  // ══════════════════════════════════════════════════════════════
  // MCKINSEY
  // ══════════════════════════════════════════════════════════════
  {
    id: 'MCK_F_001',
    type: 'Consulting', category: 'Fit', difficulty: 'Medium',
    firm: 'McKinsey',
    prepTime: 30, answerTime: 75,
    text: 'Why McKinsey over BCG or Bain?',
    keyPoints: [
      'Scale and global network: 130+ offices, largest talent network',
      'McKinsey Global Institute and thought leadership',
      'Senior client relationships: CEO/board level',
      'Strategy + implementation: end-to-end transformation',
      'Specific McKinsey practice area or sector that interests you',
    ],
    modelAnswer: `The honest answer is that McKinsey, BCG, and Bain are all extraordinary firms, and I've thought carefully about this differentiation rather than defaulting to the prestige narrative.

What makes McKinsey compelling for me is two things. First, the breadth of the senior client network. McKinsey advises more Fortune 500 CEOs than any competitor, which means the problems they work on are genuinely consequential and the stakes are highest. I want to be in the room where those decisions are made.

Second, the combination of strategy and implementation. Many consulting firms advise on strategy and then leave. McKinsey's transformation practice stays with clients through execution — which means their impact is genuinely measured, and the discipline of owning the implementation improves the quality of the strategy advice. You can't recommend something you know is unexecutable.

The practice area that interests me most is [specific — e.g. Financial Services or Private Equity and Principal Investors]. McKinsey's FIG practice works on some of the most structurally complex regulatory and strategic challenges in finance, and the firm's pension fund and sovereign wealth work is particularly relevant given my finance background.

I'm also drawn to the McKinsey Global Institute, which produces some of the most rigorous macro research I've read. The opportunity to contribute to that kind of knowledge production while simultaneously doing client work is genuinely rare.

On BCG and Bain: BCG's strength in innovation strategy is outstanding, and Bain's private equity due diligence work is the market leader. If I'm being completely honest, the specific practice area and office location matter as much as the firm — but for [specific role/location], McKinsey is my clear preference.`,
    tips: ['McKinsey interviews are extremely selective — show genuine intellectual preparation, not just prestige-chasing'],
  },
  {
    id: 'MCK_F_002',
    type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    firm: 'McKinsey',
    prepTime: 30, answerTime: 90,
    text: 'Case: Our client is a UK high-street retailer with flat revenue and declining margins. How would you approach diagnosing the problem?',
    keyPoints: [
      'Clarifying questions: what does \'flat\' mean? Which segments? Over what time period?',
      'Structure the problem: revenue = price × volume; margin = revenue − costs',
      'Revenue hypothesis tree: footfall, conversion, basket size, mix',
      'Margin hypothesis tree: COGS inflation, wage costs, rent structure',
      'External context: macro, competition, consumer trend',
    ],
    modelAnswer: `Before structuring, I'd ask a few clarifying questions. Is the revenue flat across all stores or is there geographic or format variation? Is it a longer-term structural trend or has it been flat for one to two years? And when you say margins are declining, are we talking gross margin or operating margin? That matters because they imply different root causes.

Assuming flat total revenue and declining operating margins, let me structure the problem.

Revenue = number of customer visits × conversion rate × average transaction value. So the revenue question is: which of these three drivers is underperforming, and why? If footfall is falling, the issue is brand relevance or location portfolio. If conversion is declining, it's something in the store experience or pricing. If basket size is shrinking, it may be mix shift towards lower-value categories or competitive pricing pressure.

For margin, I'd decompose into gross margin and then the cost lines below. Gross margin = revenue minus cost of goods. If gross margin is declining, either prices have come down (competition-driven) or input costs have risen. Operating margin additionally captures labour — where minimum wage increases have been significant for UK retail — and rent, where many high-street retailers are locked into pre-2020 rents that no longer reflect the market.

The external context matters: UK high-street retail has faced structural headwinds from e-commerce for 15 years. The specific question is whether this client's problem is industry-wide (macro headwind, e-commerce substitution) or company-specific (execution, brand, pricing).

My hypothesis from the data as presented would be: flat revenue masking a volume decline offset by price increases, with margin pressure from labour cost inflation not being passed through fully. I'd want to test that with a customer survey on price sensitivity and a cost bridge analysis.`,
    tips: ['McKinsey case interviews require rigorous, hypothesis-driven structure from the first minute'],
  },
  {
    id: 'MCK_F_003',
    type: 'Consulting', category: 'Behavioural', difficulty: 'Medium',
    firm: 'McKinsey',
    prepTime: 30, answerTime: 75,
    text: 'Tell me about a time you drove a significant change in an organisation or team.',
    keyPoints: [
      'STAR structure with specific impact metrics',
      'Influencing without authority: how you built support',
      'Managing resistance: who pushed back and how you handled it',
      'Outcome: quantified where possible',
      'What it reveals about your leadership approach',
    ],
    modelAnswer: `During my final year at [university], I identified that our finance society's stock pitch competition was not attracting the quality of student participation it should have. Participation was declining, and the quality of pitches was low because students weren't receiving structured feedback or coaching beforehand.

I proposed restructuring the competition to include a preparation programme: four workshop sessions covering pitch structure, financial modelling, and Q&A preparation, run by alumni who had gone into asset management and hedge funds. This was a significant change — it required budget reallocation, buy-in from 15 committee members, and coordination with 20+ alumni.

The resistance came primarily from the existing committee members who felt the programme was too complex to run and would reduce their capacity to organise the competition itself. I addressed this by presenting a phased implementation: run the workshops for the first 30 sign-ups, evaluate, and scale. I also volunteered to own the workshop coordination myself, rather than creating work for the committee.

Getting alumni buy-in was a separate challenge. I cold-emailed 40 alumni, explained the value to them (brand visibility with top students), and personalised each message with a specific reason why their background was particularly relevant to one of the four workshops.

The outcome: participation increased 60% year-on-year. Pitch quality improved so significantly that three participants from that cohort received internship interview offers through alumni connections made during the event.

The lesson was that you drive change by solving the objectors' problems, not just arguing for the merit of your idea.`,
    tips: ['McKinsey values leadership stories with measurable outcomes — quantify impact wherever possible'],
  },

  // ══════════════════════════════════════════════════════════════
  // BCG
  // ══════════════════════════════════════════════════════════════
  {
    id: 'BCG_F_001',
    type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    firm: 'BCG',
    prepTime: 30, answerTime: 90,
    text: 'Case: A major European bank is considering whether to build, buy, or partner to develop an AI capability for credit risk assessment. How would you advise them?',
    keyPoints: [
      'Clarify: which AI capability? What is the objective? What timeline?',
      'Framework: assess strategic importance vs capability to build',
      'Build: speed to market, control, IP ownership vs cost and talent scarcity',
      'Buy: faster, proven capability vs integration risk, premium',
      'Partner: flexible, lower cost vs dependency risk',
      'Recommendation with specific rationale',
    ],
    modelAnswer: `Before jumping to the framework, I'd want to understand two things: what specifically is the credit risk AI use case — is it retail credit scoring, SME lending, or wholesale credit modelling? — and what is the bank's existing technology capability and talent depth?

The strategic question is fundamentally about whether AI in credit risk is a source of competitive advantage or a necessary commodity. If the bank can build a genuinely differentiated model that reduces default rates by 15–20% versus competitors, that's a strategic capability worth owning. If all banks converge on similar performance, it may be a commodity best bought or partnered.

For the build option: the bank has significant proprietary data — internal credit history on hundreds of thousands of customers — that creates a genuine advantage for training models. However, AI/ML talent in Europe is extremely scarce and expensive. Time to market for an in-house build is likely 18–36 months to reach production-grade, which is long in a fast-moving landscape.

For the buy option: several fintechs — [e.g. Zest AI, Scienaptic, Symend] — have production-ready models and can deploy in 6–12 months. The premium is significant, but the speed to value may justify it. Integration with the bank's core systems and regulatory approval of third-party models are the key risks.

For the partner option: co-developing with a technology company or fintech gives access to capability without full acquisition cost, maintains flexibility, but creates long-term dependency on the partner and limited IP ownership.

My recommendation would be a hybrid: buy a proven solution for the immediate near-term (12–18 months) to demonstrate value and build internal capability, while simultaneously building a centre of excellence internally to develop proprietary differentiation over a 3–5 year horizon. This balances speed with long-term strategic control.`,
    tips: ['BCG values creative structuring and specific, well-reasoned recommendations'],
  },

  // ══════════════════════════════════════════════════════════════
  // BAIN
  // ══════════════════════════════════════════════════════════════
  {
    id: 'BAIN_F_001',
    type: 'Consulting', category: 'Fit', difficulty: 'Medium',
    firm: 'Bain',
    prepTime: 30, answerTime: 75,
    text: 'Bain has the strongest private equity due diligence practice. Why does that appeal to you, and what do you bring to that work?',
    keyPoints: [
      'Bain\'s PEG (Private Equity Group): commercial due diligence for PE buyouts',
      'Link to your finance background: understanding of deal economics',
      'How CDD bridges strategy consulting and investment analysis',
      'Specific aspects of CDD work: market sizing, competitive analysis, management assessment',
      'Your relevant skills: financial analysis, commercial judgment',
    ],
    modelAnswer: `Bain's Private Equity Group is the best in the industry for commercial due diligence — it's the gold standard that PE firms use to validate their investment theses before committing capital. That sits at exactly the intersection of my two interests: rigorous analytical work and investment decision-making.

What attracts me specifically is the commercial due diligence product. A PE fund is committing $500m+ to an investment thesis about a company's competitive position and market trajectory. The CDD confirms or challenges that thesis. That work requires the ability to analyse markets from the ground up — interview customers, map competitive dynamics, assess management capability — and then synthesise that into a clear view on whether the investment thesis is right or wrong. There's no more direct link between consulting analysis and investment outcomes.

My background positions me well for this. Having worked in PE at Graphite Capital, I understand how deal teams use CDD outputs — what questions matter most to an investment committee, what information changes a buy/no-buy decision, and how to distinguish between a company that is genuinely a market leader versus one that merely claims to be. That context would make me more useful to Bain's PE clients than someone coming without that perspective.

The skills I'd bring: financial modelling to sense-check market size and growth projections, commercial judgment developed through the Tatsu debt advisory work where I had to assess business quality independently of management's view, and intellectual rigour from my mathematics degree.

I'm attracted to Bain specifically because the PE practice gives faster feedback loops than most consulting work — you see the outcome of your diligence when the investment performs or doesn't. That accountability to outcome matters to me.`,
    tips: ['Bain PEG is highly selective — show you understand CDD specifically, not just general consulting'],
  },
  {
    id: 'BAIN_F_002',
    type: 'Consulting', category: 'Technical', difficulty: 'Hard',
    firm: 'Bain',
    prepTime: 30, answerTime: 90,
    text: 'A PE client is considering buying a niche B2B software company at 15x EBITDA. What commercial due diligence work would you prioritise?',
    keyPoints: [
      'Customer concentration and retention (NRR, churn)',
      'Competitive moat: why do customers stay? Switching costs?',
      'Market size and growth — is the multiple justified by TAM?',
      'Pipeline quality and growth visibility',
      'Management team assessment and key person risk',
    ],
    modelAnswer: `For a niche B2B software company at 15x EBITDA, the PE investor is essentially paying a premium for two things: recurring revenue visibility and competitive defensibility. My CDD would focus on validating — or challenging — both.

First, customer analysis. I'd build a detailed customer retention and expansion model: churn rate, net revenue retention, customer concentration (what % of revenue comes from the top 10 clients?). For a software business to justify 15x, NRR should be above 110% — meaning existing customers are expanding. If NRR is below 100%, revenue is declining from the existing base, which is extremely difficult to offset with new customer wins. I'd conduct 20–30 in-depth customer interviews, specifically asking: would you renew? What would cause you to switch? What is the value created versus the cost of the software?

Second, competitive positioning. What is the switching cost? For niche B2B software, the strongest moats are: deep integration into customer workflows (makes switching operationally painful), proprietary data or algorithms that improve with usage, or regulatory certification that competitors would need 18+ months to obtain. If the product can be replaced by a competitor in 6 months with a 20% price discount, the moat is weaker than the EBITDA margin suggests.

Third, market sizing and growth. Is the 15x multiple justified by the TAM growth? A 15x multiple on a business growing revenue at 5% is expensive. At 25% growth, it might be cheap. I'd independently size the total addressable market using bottom-up analysis.

Fourth, pipeline quality. I'd look at win rates, sales cycle length, average contract value trend, and pipeline coverage ratio. A pipeline that's 3x the next year's target with healthy win rates is very different from a pipeline that's 1.2x with declining win rates.

The output would be a 20-page CDD report with a clear view: does the investment thesis hold?`,
    tips: ['Bain PEG interviews test commercial rigour as much as frameworks — show you can identify the pivotal questions'],
  },

  // ══════════════════════════════════════════════════════════════
  // OLIVER WYMAN
  // ══════════════════════════════════════════════════════════════
  {
    id: 'OW_F_001',
    type: 'Consulting', category: 'Fit', difficulty: 'Medium',
    firm: 'Oliver Wyman',
    prepTime: 30, answerTime: 75,
    text: 'Oliver Wyman focuses on financial services. Why does specialisation in FS appeal to you over a generalist firm?',
    keyPoints: [
      'Depth over breadth: becoming genuinely expert in FS faster',
      'Oliver Wyman\'s distinctive position: regulatory, risk, and strategy',
      'Financial services complexity: capital requirements, regulation, technology disruption',
      'Career progression: deep FS expertise is more valuable than generic consulting brand',
      'Specific OW practice: banking, insurance, asset management',
    ],
    modelAnswer: `The case for Oliver Wyman over a generalist MBB for me comes down to a deliberate career choice: I want to build deep expertise in financial services, not broad exposure across 10 industries.

Financial services is the most complex regulated industry in the world. The intersection of capital requirements, conduct regulation, technology disruption, and macroeconomic sensitivity creates problems that require genuine sector expertise to solve well. A generalist consultant who worked on retail last quarter brings intellectual framework but limited sector intuition to a bank's capital optimisation challenge. Oliver Wyman brings both.

The regulatory and risk work Oliver Wyman does for major banks is a particular draw. Post-2008, financial regulation has become vastly more complex — Basel IV, LIBOR transition, climate risk requirements, resolution planning. Banks need advisors who understand the regulatory intent, the technical implementation, and the strategic implications simultaneously. That's a deeply specialised capability.

I'm specifically interested in the financial services strategy practice — working on questions like: how do retail banks defend their market position against neobanks? How should asset managers price for the shift to passive? How should insurers integrate climate risk into underwriting? These are strategically fascinating problems that require FS depth to answer well.

The career logic is also compelling. FS expertise accumulated at Oliver Wyman over four to five years is highly transferable — to banks, PE firms, hedge funds, regulators, fintech companies. The specialist brand in FS is arguably as valuable as a generalist MBB brand for the trajectory I want.`,
    tips: ['Oliver Wyman values genuine FS interest — show depth of knowledge about financial regulation and market structure'],
  },
]

// ─── Helper function ─────────────────────────────────────────────────────────

export function getFirmQuestions(firm: string): Question[] {
  return firmQuestions.filter((q) => q.firm === firm)
}

export function getAllFirms(): string[] {
  const allFirms = Object.values(FIRMS_BY_TYPE).flat().map((f) => f.value)
  return Array.from(new Set(allFirms))
}
