// AUTO-GENERATED — do not edit manually.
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
}[] = [
  {
    "value": "IB",
    "label": "Investment Banking",
    "description": "M&A, DCF, LBO, capital markets",
    "icon": "🏦"
  },
  {
    "value": "PE",
    "label": "Private Equity",
    "description": "LBO models, returns, value creation",
    "icon": "💼"
  },
  {
    "value": "AM",
    "label": "Asset Management",
    "description": "Stock pitches, macro, portfolio construction",
    "icon": "📊"
  },
  {
    "value": "HF",
    "label": "Hedge Funds",
    "description": "Long/short, shorts, alternative data",
    "icon": "📈"
  },
  {
    "value": "Consulting",
    "label": "Consulting",
    "description": "Case frameworks, problem structuring",
    "icon": "🔍",
    "abbr": "Cnslt"
  }
]

export const FIRMS_BY_TYPE: Record<string, { value: string; label: string; tier: string }[]> = {
  "IB": [
    {
      "value": "Goldman Sachs",
      "label": "Goldman Sachs",
      "tier": "Bulge Bracket"
    },
    {
      "value": "J.P. Morgan",
      "label": "J.P. Morgan",
      "tier": "Bulge Bracket"
    },
    {
      "value": "Morgan Stanley",
      "label": "Morgan Stanley",
      "tier": "Bulge Bracket"
    },
    {
      "value": "Evercore",
      "label": "Evercore",
      "tier": "Elite Boutique"
    },
    {
      "value": "Lazard",
      "label": "Lazard",
      "tier": "Elite Boutique"
    },
    {
      "value": "Centerview",
      "label": "Centerview Partners",
      "tier": "Elite Boutique"
    },
    {
      "value": "Rothschild",
      "label": "Rothschild & Co",
      "tier": "Elite Boutique"
    },
    {
      "value": "Barclays",
      "label": "Barclays",
      "tier": "Bulge Bracket"
    },
    {
      "value": "Deutsche Bank",
      "label": "Deutsche Bank",
      "tier": "Bulge Bracket"
    },
    {
      "value": "UBS",
      "label": "UBS",
      "tier": "Bulge Bracket"
    },
    {
      "value": "Jefferies",
      "label": "Jefferies",
      "tier": "Mid-Market"
    },
    {
      "value": "Houlihan Lokey",
      "label": "Houlihan Lokey",
      "tier": "Elite Boutique"
    }
  ],
  "PE": [
    {
      "value": "Blackstone",
      "label": "Blackstone",
      "tier": "Mega Cap"
    },
    {
      "value": "KKR",
      "label": "KKR",
      "tier": "Mega Cap"
    },
    {
      "value": "Apollo",
      "label": "Apollo Global",
      "tier": "Mega Cap"
    },
    {
      "value": "Carlyle",
      "label": "The Carlyle Group",
      "tier": "Mega Cap"
    },
    {
      "value": "CVC",
      "label": "CVC Capital Partners",
      "tier": "Large Cap"
    },
    {
      "value": "BC Partners",
      "label": "BC Partners",
      "tier": "Large Cap"
    },
    {
      "value": "Advent",
      "label": "Advent International",
      "tier": "Large Cap"
    },
    {
      "value": "Graphite Capital",
      "label": "Graphite Capital",
      "tier": "Mid-Market"
    },
    {
      "value": "Bridgepoint",
      "label": "Bridgepoint",
      "tier": "Mid-Market"
    },
    {
      "value": "Permira",
      "label": "Permira",
      "tier": "Large Cap"
    }
  ],
  "HF": [
    {
      "value": "Citadel",
      "label": "Citadel",
      "tier": "Multi-Strategy"
    },
    {
      "value": "Bridgewater",
      "label": "Bridgewater Associates",
      "tier": "Global Macro"
    },
    {
      "value": "Millennium",
      "label": "Millennium Management",
      "tier": "Multi-Strategy"
    },
    {
      "value": "Point72",
      "label": "Point72",
      "tier": "Long/Short Equity"
    },
    {
      "value": "Two Sigma",
      "label": "Two Sigma",
      "tier": "Quant"
    },
    {
      "value": "Man Group",
      "label": "Man Group",
      "tier": "Systematic"
    },
    {
      "value": "Winton",
      "label": "Winton Group",
      "tier": "Systematic"
    },
    {
      "value": "Marshall Wace",
      "label": "Marshall Wace",
      "tier": "Long/Short Equity"
    }
  ],
  "AM": [
    {
      "value": "BlackRock",
      "label": "BlackRock",
      "tier": "Passive/Active"
    },
    {
      "value": "Fidelity",
      "label": "Fidelity International",
      "tier": "Active"
    },
    {
      "value": "Baillie Gifford",
      "label": "Baillie Gifford",
      "tier": "Active Growth"
    },
    {
      "value": "Wellington",
      "label": "Wellington Management",
      "tier": "Active Multi-Asset"
    },
    {
      "value": "Schroders",
      "label": "Schroders",
      "tier": "Active Value"
    },
    {
      "value": "Vanguard",
      "label": "Vanguard",
      "tier": "Passive"
    },
    {
      "value": "Invesco",
      "label": "Invesco",
      "tier": "Active/Passive"
    }
  ],
  "Consulting": [
    {
      "value": "McKinsey",
      "label": "McKinsey & Company",
      "tier": "MBB"
    },
    {
      "value": "BCG",
      "label": "Boston Consulting Group",
      "tier": "MBB"
    },
    {
      "value": "Bain",
      "label": "Bain & Company",
      "tier": "MBB"
    },
    {
      "value": "Oliver Wyman",
      "label": "Oliver Wyman",
      "tier": "Tier 2"
    },
    {
      "value": "LEK",
      "label": "L.E.K. Consulting",
      "tier": "Tier 2"
    },
    {
      "value": "Roland Berger",
      "label": "Roland Berger",
      "tier": "Tier 2"
    }
  ]
}

export const questionsLight: QuestionLight[] = [
  {"id":"IB_T_001","type":"IB","category":"Technical","difficulty":"Medium","text":"Walk me through a DCF analysis step by step.","prepTime":30,"answerTime":90},
  {"id":"IB_T_002","type":"IB","category":"Technical","difficulty":"Easy","text":"Walk me through how £10 of depreciation flows through the three financial statements.","prepTime":30,"answerTime":60},
  {"id":"IB_T_003","type":"IB","category":"Technical","difficulty":"Medium","text":"What is WACC and how do you calculate it?","prepTime":30,"answerTime":75},
  {"id":"IB_T_004","type":"IB","category":"Technical","difficulty":"Easy","text":"What is the difference between Enterprise Value and Equity Value?","prepTime":30,"answerTime":75},
  {"id":"IB_T_005","type":"IB","category":"Technical","difficulty":"Hard","text":"Walk me through an LBO model and what drives returns.","prepTime":30,"answerTime":90},
  {"id":"IB_T_006","type":"IB","category":"Technical","difficulty":"Medium","text":"When would you use EV/EBITDA versus P/E as a valuation multiple?","prepTime":30,"answerTime":75},
  {"id":"IB_T_007","type":"IB","category":"Technical","difficulty":"Medium","text":"What makes a company a good LBO candidate?","prepTime":30,"answerTime":75},
  {"id":"IB_T_008","type":"IB","category":"Technical","difficulty":"Medium","text":"Why might a company choose to issue debt rather than equity?","prepTime":30,"answerTime":60},
  {"id":"IB_T_009","type":"IB","category":"Technical","difficulty":"Easy","text":"What are synergies in an M&A deal, and how do you value them?","prepTime":30,"answerTime":60},
  {"id":"IB_T_010","type":"IB","category":"Technical","difficulty":"Hard","text":"How does leverage affect equity returns and what happens in a downside scenario?","prepTime":30,"answerTime":75},
  {"id":"IB_B_001","type":"IB","category":"Behavioural","difficulty":"Easy","text":"Why investment banking? Why not go directly into PE or a hedge fund?","prepTime":30,"answerTime":90},
  {"id":"IB_B_002","type":"IB","category":"Behavioural","difficulty":"Easy","text":"Tell me about a deal you have been following closely. What is your view on it?","prepTime":30,"answerTime":90},
  {"id":"IB_B_003","type":"IB","category":"Behavioural","difficulty":"Easy","text":"Tell me about yourself and why you are a good fit for this role.","prepTime":30,"answerTime":75},
  {"id":"IB_B_004","type":"IB","category":"Behavioural","difficulty":"Medium","text":"Describe a time you worked under significant pressure and how you handled it.","prepTime":30,"answerTime":75},
  {"id":"IB_B_005","type":"IB","category":"Behavioural","difficulty":"Easy","text":"Where do you see yourself in five years?","prepTime":30,"answerTime":60},
  {"id":"IB_B_006","type":"IB","category":"Fit","difficulty":"Easy","text":"What questions do you have for me?","prepTime":30,"answerTime":60},
  {"id":"PE_T_001","type":"PE","category":"Technical","difficulty":"Medium","text":"What returns does a PE fund target, and what is the difference between IRR and MOIC?","prepTime":30,"answerTime":75},
  {"id":"PE_T_002","type":"PE","category":"Technical","difficulty":"Hard","text":"Walk me through how PE creates value in a portfolio company after acquisition.","prepTime":30,"answerTime":90},
  {"id":"PE_T_003","type":"PE","category":"Technical","difficulty":"Medium","text":"What is a PIK note and when would a PE firm use one?","prepTime":30,"answerTime":60},
  {"id":"PE_T_004","type":"PE","category":"Technical","difficulty":"Medium","text":"What is the difference between a primary buyout, secondary buyout, and add-on acquisition?","prepTime":30,"answerTime":60},
  {"id":"PE_T_005","type":"PE","category":"Technical","difficulty":"Hard","text":"Pitch me a company you would want to acquire as a PE investment.","prepTime":30,"answerTime":90},
  {"id":"PE_B_001","type":"PE","category":"Behavioural","difficulty":"Easy","text":"Why PE over IB? Why not stay in banking long-term?","prepTime":30,"answerTime":75},
  {"id":"PE_B_002","type":"PE","category":"Behavioural","difficulty":"Medium","text":"Tell me about a situation where you disagreed with a decision and how you handled it.","prepTime":30,"answerTime":75},
  {"id":"AM_T_001","type":"AM","category":"Technical","difficulty":"Medium","text":"Pitch me a stock you would buy today. Walk through your investment thesis.","prepTime":30,"answerTime":90},
  {"id":"AM_T_002","type":"AM","category":"Technical","difficulty":"Medium","text":"What is duration and why does it matter for a bond portfolio manager?","prepTime":30,"answerTime":60},
  {"id":"AM_T_003","type":"AM","category":"Technical","difficulty":"Medium","text":"Explain the yield curve and what an inversion historically signals.","prepTime":30,"answerTime":75},
  {"id":"AM_T_004","type":"AM","category":"Technical","difficulty":"Hard","text":"What is the Sharpe ratio and what are its limitations?","prepTime":30,"answerTime":75},
  {"id":"HF_T_001","type":"HF","category":"Technical","difficulty":"Hard","text":"Walk me through your process for initiating a short position on a stock.","prepTime":30,"answerTime":90},
  {"id":"HF_T_002","type":"HF","category":"Technical","difficulty":"Medium","text":"What alternative data sources would you use to analyse a large consumer retail chain before earnings?","prepTime":30,"answerTime":75},
  {"id":"HF_T_003","type":"HF","category":"Technical","difficulty":"Medium","text":"What is the difference between market risk and idiosyncratic risk, and how do you hedge each?","prepTime":30,"answerTime":60},
  {"id":"COM_001","type":"IB","category":"Commercial","difficulty":"Medium","text":"What is happening in global M&A markets right now, and what is driving activity or the lack of it?","prepTime":30,"answerTime":75},
  {"id":"COM_002","type":"IB","category":"Commercial","difficulty":"Medium","text":"How do rising interest rates affect different asset classes and why?","prepTime":30,"answerTime":60},
  {"id":"CON_B_001","type":"Consulting","category":"Behavioural","difficulty":"Easy","text":"Tell me about a time you led a team through an ambiguous problem with no clear answer.","prepTime":30,"answerTime":75},
  {"id":"IB_T_011","type":"IB","category":"Technical","difficulty":"Hard","text":"Walk me through purchase price allocation and how goodwill arises in an M&A deal.","prepTime":30,"answerTime":75},
  {"id":"IB_T_012","type":"IB","category":"Technical","difficulty":"Hard","text":"What is accretion/dilution analysis and when is a deal accretive vs dilutive?","prepTime":30,"answerTime":75},
  {"id":"IB_T_013","type":"IB","category":"Technical","difficulty":"Medium","text":"What is the difference between investment grade and high yield debt, and what are the key structural differences?","prepTime":30,"answerTime":60},
  {"id":"IB_T_014","type":"IB","category":"Technical","difficulty":"Medium","text":"What is a rights issue and why would a company choose this over other equity raising methods?","prepTime":30,"answerTime":60},
  {"id":"IB_T_015","type":"IB","category":"Technical","difficulty":"Hard","text":"How would you value a SaaS company differently from a traditional business?","prepTime":30,"answerTime":75},
  {"id":"IB_T_016","type":"IB","category":"Technical","difficulty":"Medium","text":"What is a leveraged recapitalisation and why would a company do one?","prepTime":30,"answerTime":60},
  {"id":"IB_T_017","type":"IB","category":"Technical","difficulty":"Medium","text":"Walk me through how you would value a bank.","prepTime":30,"answerTime":60},
  {"id":"IB_T_018","type":"IB","category":"Technical","difficulty":"Medium","text":"What is a convertible bond and why would an issuer choose it over straight debt or equity?","prepTime":30,"answerTime":60},
  {"id":"IB_T_019","type":"IB","category":"Technical","difficulty":"Medium","text":"Walk me through the IPO process from mandate to listing.","prepTime":30,"answerTime":60},
  {"id":"IB_B_007","type":"IB","category":"Behavioural","difficulty":"Easy","text":"Tell me about a time you had to learn something complex very quickly. How did you approach it?","prepTime":30,"answerTime":75},
  {"id":"IB_B_008","type":"IB","category":"Behavioural","difficulty":"Medium","text":"Tell me about a time you made a mistake. What happened and what did you do?","prepTime":30,"answerTime":75},
  {"id":"PE_T_006","type":"PE","category":"Technical","difficulty":"Medium","text":"What is a management buyout (MBO) and what makes it different from a regular PE deal?","prepTime":30,"answerTime":60},
  {"id":"PE_T_007","type":"PE","category":"Technical","difficulty":"Medium","text":"What is the J-curve in private equity and why does it matter to LPs?","prepTime":30,"answerTime":60},
  {"id":"PE_T_008","type":"PE","category":"Technical","difficulty":"Hard","text":"What is a dividend recapitalisation and how does it affect IRR vs MOIC?","prepTime":30,"answerTime":75},
  {"id":"AM_T_005","type":"AM","category":"Technical","difficulty":"Medium","text":"What is factor investing and name five key equity factors with their rationale.","prepTime":30,"answerTime":75},
  {"id":"AM_T_006","type":"AM","category":"Technical","difficulty":"Medium","text":"How do you construct a concentrated equity portfolio? What is your process for position sizing?","prepTime":30,"answerTime":60},
  {"id":"AM_T_007","type":"AM","category":"Technical","difficulty":"Hard","text":"Walk me through how you would analyse a company's free cash flow quality.","prepTime":30,"answerTime":75},
  {"id":"AM_T_008","type":"AM","category":"Technical","difficulty":"Medium","text":"What is the difference between alpha and beta, and how do you think about generating alpha?","prepTime":30,"answerTime":60},
  {"id":"HF_T_004","type":"HF","category":"Technical","difficulty":"Hard","text":"What is merger arbitrage and how would you construct a merger arb position?","prepTime":30,"answerTime":75},
  {"id":"HF_T_005","type":"HF","category":"Technical","difficulty":"Medium","text":"Explain a pairs trade. When would you use it and what are the risks?","prepTime":30,"answerTime":60},
  {"id":"COM_003","type":"IB","category":"Commercial","difficulty":"Medium","text":"What is happening in private credit markets and why has the asset class grown so dramatically?","prepTime":30,"answerTime":75},
  {"id":"COM_004","type":"IB","category":"Commercial","difficulty":"Easy","text":"What is your view on the AI investment theme? Where does the value accrue?","prepTime":30,"answerTime":60},
  {"id":"CON_B_002","type":"Consulting","category":"Behavioural","difficulty":"Medium","text":"Crack a mini case: a UK retailer's profits have fallen 30% in 12 months. Identify the issue.","prepTime":30,"answerTime":75},
  {"id":"IB_F_001","type":"IB","category":"Fit","difficulty":"Easy","text":"What do you know about our recent deal activity and why does it interest you?","prepTime":30,"answerTime":60},
  {"id":"IB_F_002","type":"IB","category":"Fit","difficulty":"Easy","text":"How do you manage your time when you have multiple competing deadlines?","prepTime":30,"answerTime":60},
  {"id":"CON_C_001","type":"Consulting","category":"Technical","difficulty":"Medium","text":"Our client is a UK supermarket chain losing market share to discounters. How would you diagnose the problem and recommend a response?","prepTime":30,"answerTime":120},
  {"id":"CON_C_002","type":"Consulting","category":"Technical","difficulty":"Hard","text":"A hospital network wants to reduce average patient wait times by 40%. Structure your approach.","prepTime":30,"answerTime":120},
  {"id":"CON_C_003","type":"Consulting","category":"Technical","difficulty":"Medium","text":"A European airline is deciding whether to launch a low-cost subsidiary. Walk me through how you would evaluate this.","prepTime":30,"answerTime":120},
  {"id":"CON_C_004","type":"Consulting","category":"Technical","difficulty":"Medium","text":"A private university is considering launching an online degree programme. What factors should drive the decision?","prepTime":30,"answerTime":120},
  {"id":"CON_C_005","type":"Consulting","category":"Technical","difficulty":"Hard","text":"Our client's EBITDA margins have dropped from 18% to 12% over three years despite flat revenue. Diagnose the issue.","prepTime":30,"answerTime":120},
  {"id":"CON_B_003","type":"Consulting","category":"Behavioural","difficulty":"Medium","text":"Tell me about a time you had to influence a group that initially disagreed with your recommendation.","prepTime":30,"answerTime":90},
  {"id":"CON_B_004","type":"Consulting","category":"Behavioural","difficulty":"Hard","text":"Describe a situation where you had to deliver a conclusion based on incomplete data. How did you handle the uncertainty?","prepTime":30,"answerTime":90},
  {"id":"CON_B_005","type":"Consulting","category":"Behavioural","difficulty":"Medium","text":"Tell me about a time you received critical feedback mid-project and how you responded.","prepTime":30,"answerTime":90},
  {"id":"CON_B_006","type":"Consulting","category":"Behavioural","difficulty":"Medium","text":"Describe a time when you identified a problem no one else had noticed and took the initiative to solve it.","prepTime":30,"answerTime":90},
  {"id":"CON_F_001","type":"Consulting","category":"Fit","difficulty":"Easy","text":"Why consulting over other graduate career paths? Be specific about what excites you about the day-to-day work.","prepTime":30,"answerTime":90},
  {"id":"CON_F_002","type":"Consulting","category":"Fit","difficulty":"Medium","text":"Which of our recent engagements or published insights caught your attention, and why?","prepTime":30,"answerTime":60},
  {"id":"CON_F_003","type":"Consulting","category":"Fit","difficulty":"Easy","text":"How would your closest colleagues describe your working style, including your weaknesses?","prepTime":30,"answerTime":60},
  {"id":"CON_T_001","type":"Consulting","category":"Technical","difficulty":"Medium","text":"Estimate the annual revenue of all coffee shops in central London. Walk me through your sizing.","prepTime":30,"answerTime":90},
  {"id":"CON_T_002","type":"Consulting","category":"Technical","difficulty":"Medium","text":"What are the key drivers of profitability for a SaaS business versus a traditional software licensing model?","prepTime":30,"answerTime":90},
  {"id":"CON_T_003","type":"Consulting","category":"Technical","difficulty":"Hard","text":"A retail chain has 200 stores. How would you determine which 20 to close?","prepTime":30,"answerTime":90},
  {"id":"HF_T_006","type":"HF","category":"Technical","difficulty":"Hard","text":"Pitch me a long equity position in a company you follow. Entry, target, stop loss, and what is your edge?","prepTime":30,"answerTime":90},
  {"id":"HF_T_007","type":"HF","category":"Technical","difficulty":"Medium","text":"You have a long position that is down 15% in two weeks with no fundamental change. What do you do?","prepTime":30,"answerTime":60},
  {"id":"HF_T_008","type":"HF","category":"Technical","difficulty":"Hard","text":"Walk me through how you would analyse a potential short position. What signals would you look for?","prepTime":30,"answerTime":90},
  {"id":"HF_T_009","type":"HF","category":"Technical","difficulty":"Medium","text":"How do you think about position sizing in a concentrated L/S portfolio?","prepTime":30,"answerTime":60},
  {"id":"HF_T_010","type":"HF","category":"Technical","difficulty":"Easy","text":"What is the difference between a good company and a good investment? Give me an example of each.","prepTime":30,"answerTime":60},
  {"id":"HF_T_011","type":"HF","category":"Technical","difficulty":"Hard","text":"Describe a macro regime change that would force you to reshape your entire book. What would you do specifically?","prepTime":30,"answerTime":90},
  {"id":"HF_T_012","type":"HF","category":"Technical","difficulty":"Medium","text":"How would you evaluate whether a stock's recent 30% decline is a buying opportunity or a value trap?","prepTime":30,"answerTime":90},
  {"id":"HF_T_013","type":"HF","category":"Technical","difficulty":"Medium","text":"What alternative data sources would you use to gain an edge on a consumer retail long thesis?","prepTime":30,"answerTime":60},
  {"id":"AM_T_009","type":"AM","category":"Technical","difficulty":"Medium","text":"Walk me through how you would construct a pitch for a new position in the fund's morning meeting.","prepTime":30,"answerTime":90},
  {"id":"AM_T_010","type":"AM","category":"Technical","difficulty":"Hard","text":"How do you determine an appropriate discount rate for a company with operations across multiple geographies?","prepTime":30,"answerTime":90},
  {"id":"AM_T_011","type":"AM","category":"Technical","difficulty":"Easy","text":"What is your investment philosophy, and how does it differ from the consensus approach?","prepTime":30,"answerTime":60},
  {"id":"AM_T_012","type":"AM","category":"Technical","difficulty":"Medium","text":"How would you evaluate whether active management is worth the fees in a given asset class?","prepTime":30,"answerTime":60},
  {"id":"AM_T_013","type":"AM","category":"Technical","difficulty":"Medium","text":"Describe your process for monitoring an existing position. What would trigger you to sell?","prepTime":30,"answerTime":60},
  {"id":"AM_T_014","type":"AM","category":"Technical","difficulty":"Hard","text":"Compare two companies in the same sector, one trading at 25x earnings and one at 12x. What explains the gap and which would you prefer?","prepTime":30,"answerTime":90},
  {"id":"AM_T_015","type":"AM","category":"Technical","difficulty":"Medium","text":"What macro factor is the market most underestimating right now, and what is the investment implication?","prepTime":30,"answerTime":60},
  {"id":"PE_T_009","type":"PE","category":"Technical","difficulty":"Hard","text":"Walk me through the key value creation levers you would focus on for a buy-and-build strategy in fragmented professional services.","prepTime":30,"answerTime":90},
  {"id":"PE_T_010","type":"PE","category":"Technical","difficulty":"Medium","text":"How would you evaluate management quality during due diligence? What specific red flags would concern you?","prepTime":30,"answerTime":60},
  {"id":"PE_T_011","type":"PE","category":"Technical","difficulty":"Hard","text":"A portfolio company is underperforming its base case by 20% in year two. What operational levers would you pull?","prepTime":30,"answerTime":90},
  {"id":"PE_T_012","type":"PE","category":"Technical","difficulty":"Medium","text":"Compare and contrast a dividend recapitalisation versus an add-on acquisition as paths to interim liquidity.","prepTime":30,"answerTime":60},
  {"id":"PE_T_013","type":"PE","category":"Technical","difficulty":"Medium","text":"How do you think about ESG considerations in the context of a mid-market buyout? Where does it create or destroy value?","prepTime":30,"answerTime":60},
  {"id":"GS_F_001","type":"IB","category":"Fit","difficulty":"Medium","text":"Why Goldman Sachs specifically, and not a competitor like Morgan Stanley or JPMorgan?","prepTime":30,"answerTime":75,"firm":"Goldman Sachs"},
  {"id":"GS_F_002","type":"IB","category":"Technical","difficulty":"Hard","text":"Goldman's M&A team is pitching a strategic acquirer for a large-cap technology deal. Walk me through how you'd frame the transaction rationale and key valuation considerations.","prepTime":30,"answerTime":90,"firm":"Goldman Sachs"},
  {"id":"GS_F_003","type":"IB","category":"Commercial","difficulty":"Medium","text":"Tell me about a recent deal Goldman Sachs has advised on and what you found most interesting about it.","prepTime":30,"answerTime":75,"firm":"Goldman Sachs"},
  {"id":"GS_F_004","type":"IB","category":"Behavioural","difficulty":"Easy","text":"Goldman operates a \"one firm\" philosophy. Tell me about a time you prioritised the team's success over your individual contribution.","prepTime":30,"answerTime":75,"firm":"Goldman Sachs"},
  {"id":"JPM_F_001","type":"IB","category":"Fit","difficulty":"Easy","text":"Why J.P. Morgan over other bulge brackets?","prepTime":30,"answerTime":75,"firm":"J.P. Morgan"},
  {"id":"JPM_F_002","type":"IB","category":"Technical","difficulty":"Medium","text":"Walk me through how you would structure the debt financing for a £500m LBO.","prepTime":30,"answerTime":90,"firm":"J.P. Morgan"},
  {"id":"JPM_F_003","type":"IB","category":"Commercial","difficulty":"Hard","text":"Interest rates have been declining. How does this change the M&A and capital markets landscape, and what sectors would you expect to see most activity in?","prepTime":30,"answerTime":90,"firm":"J.P. Morgan"},
  {"id":"MS_F_001","type":"IB","category":"Fit","difficulty":"Easy","text":"Why Morgan Stanley, and which group interests you most?","prepTime":30,"answerTime":75,"firm":"Morgan Stanley"},
  {"id":"MS_F_002","type":"IB","category":"Technical","difficulty":"Hard","text":"How would you value an early-stage technology company with no profits but high revenue growth?","prepTime":30,"answerTime":90,"firm":"Morgan Stanley"},
  {"id":"MS_F_003","type":"IB","category":"Behavioural","difficulty":"Medium","text":"Tell me about a time you had to deliver difficult analysis that contradicted what your team or client expected.","prepTime":30,"answerTime":75,"firm":"Morgan Stanley"},
  {"id":"EV_F_001","type":"IB","category":"Fit","difficulty":"Medium","text":"Why Evercore over Goldman or Morgan Stanley for M&A advisory?","prepTime":30,"answerTime":75,"firm":"Evercore"},
  {"id":"EV_F_002","type":"IB","category":"Technical","difficulty":"Hard","text":"A company has received an unsolicited takeover approach at a 25% premium. Walk me through how you would advise the board.","prepTime":30,"answerTime":90,"firm":"Evercore"},
  {"id":"EV_F_003","type":"IB","category":"Behavioural","difficulty":"Hard","text":"Evercore is known for working on the most complex deals. Tell me about the most analytically difficult problem you've solved.","prepTime":30,"answerTime":75,"firm":"Evercore"},
  {"id":"LAZ_F_001","type":"IB","category":"Fit","difficulty":"Medium","text":"Why Lazard, and what draws you to their restructuring or sovereign advisory franchise?","prepTime":30,"answerTime":75,"firm":"Lazard"},
  {"id":"LAZ_F_002","type":"IB","category":"Technical","difficulty":"Hard","text":"Walk me through how you would value a distressed company in a restructuring scenario.","prepTime":30,"answerTime":90,"firm":"Lazard"},
  {"id":"ROTH_F_001","type":"IB","category":"Fit","difficulty":"Easy","text":"Why Rothschild & Co specifically, and what attracts you to an independent advisory model?","prepTime":30,"answerTime":75,"firm":"Rothschild"},
  {"id":"BARC_F_001","type":"IB","category":"Fit","difficulty":"Easy","text":"Why Barclays Investment Bank and what differentiates it from US bulge brackets?","prepTime":30,"answerTime":75,"firm":"Barclays"},
  {"id":"BARC_F_002","type":"IB","category":"Technical","difficulty":"Medium","text":"What is the difference between a rights issue and a secondary offering, and when would a company choose each?","prepTime":30,"answerTime":75,"firm":"Barclays"},
  {"id":"CV_F_001","type":"IB","category":"Fit","difficulty":"Hard","text":"Centerview is the most selective advisory firm in the world. Why should we hire you, and what makes you ready for the intensity of this work?","prepTime":30,"answerTime":90,"firm":"Centerview"},
  {"id":"BX_F_001","type":"PE","category":"Technical","difficulty":"Hard","text":"Walk me through how Blackstone approaches a large-cap PE buyout — specifically how they think about value creation differently from mid-market PE.","prepTime":30,"answerTime":90,"firm":"Blackstone"},
  {"id":"BX_F_002","type":"PE","category":"Fit","difficulty":"Easy","text":"Why Blackstone over other mega-cap PE firms like KKR or Apollo?","prepTime":30,"answerTime":75,"firm":"Blackstone"},
  {"id":"BX_F_003","type":"PE","category":"Technical","difficulty":"Hard","text":"Build a quick LBO framework for a £1bn enterprise value business with £100m EBITDA. What returns can PE generate at different leverage levels and exit multiples?","prepTime":30,"answerTime":90,"firm":"Blackstone"},
  {"id":"KKR_F_001","type":"PE","category":"Fit","difficulty":"Medium","text":"KKR is known for its operational focus. How would you approach creating operational value in a portfolio company you've just acquired?","prepTime":30,"answerTime":75,"firm":"KKR"},
  {"id":"KKR_F_002","type":"PE","category":"Technical","difficulty":"Hard","text":"Walk me through how you would think about an add-on acquisition strategy for a KKR portfolio company in the healthcare services sector.","prepTime":30,"answerTime":90,"firm":"KKR"},
  {"id":"APO_F_001","type":"PE","category":"Technical","difficulty":"Hard","text":"Apollo is known for credit and distressed investing. What is the difference between a distressed-for-control investment and a loan-to-own strategy?","prepTime":30,"answerTime":90,"firm":"Apollo"},
  {"id":"CVC_F_001","type":"PE","category":"Fit","difficulty":"Medium","text":"Why CVC Capital Partners and what do you know about their investment approach in Europe?","prepTime":30,"answerTime":75,"firm":"CVC"},
  {"id":"CIT_F_001","type":"HF","category":"Technical","difficulty":"Hard","text":"Pitch me a long investment you would put on today at Citadel's equity fundamental strategies.","prepTime":30,"answerTime":90,"firm":"Citadel"},
  {"id":"CIT_F_002","type":"HF","category":"Technical","difficulty":"Hard","text":"How do you think about building a market-neutral long/short equity portfolio?","prepTime":30,"answerTime":90,"firm":"Citadel"},
  {"id":"BW_F_001","type":"HF","category":"Technical","difficulty":"Hard","text":"Bridgewater uses a risk-parity approach. Explain how risk parity differs from a traditional 60/40 portfolio and why it improves the risk-return profile.","prepTime":30,"answerTime":90,"firm":"Bridgewater"},
  {"id":"BW_F_002","type":"HF","category":"Fit","difficulty":"Hard","text":"Bridgewater has a unique culture based on radical transparency and meritocracy. How do you feel about receiving and giving completely candid feedback?","prepTime":30,"answerTime":90,"firm":"Bridgewater"},
  {"id":"P72_F_001","type":"HF","category":"Technical","difficulty":"Hard","text":"Walk me through how you would analyse a short thesis on a consumer discretionary company.","prepTime":30,"answerTime":90,"firm":"Point72"},
  {"id":"MAN_F_001","type":"HF","category":"Technical","difficulty":"Hard","text":"How do systematic/quantitative strategies differ from discretionary investing, and what are the advantages and limitations of each?","prepTime":30,"answerTime":90,"firm":"Man Group"},
  {"id":"BLK_F_001","type":"AM","category":"Technical","difficulty":"Medium","text":"What is Aladdin, and why is it strategically important to BlackRock's position in the market?","prepTime":30,"answerTime":75,"firm":"BlackRock"},
  {"id":"BLK_F_002","type":"AM","category":"Technical","difficulty":"Medium","text":"Pitch me a sector or theme you would overweight in a global equity portfolio today and why.","prepTime":30,"answerTime":90,"firm":"BlackRock"},
  {"id":"BG_F_001","type":"AM","category":"Technical","difficulty":"Hard","text":"Baillie Gifford is known for long-term, high-conviction growth investing. Pitch me a company you believe could be 5–10x larger in 10 years.","prepTime":30,"answerTime":90,"firm":"Baillie Gifford"},
  {"id":"BG_F_002","type":"AM","category":"Fit","difficulty":"Medium","text":"Baillie Gifford held Amazon and Tesla through major drawdowns. How do you personally deal with significant mark-to-market losses on a position you still believe in?","prepTime":30,"answerTime":75,"firm":"Baillie Gifford"},
  {"id":"FID_F_001","type":"AM","category":"Technical","difficulty":"Hard","text":"Fidelity is known for bottom-up fundamental research. Walk me through how you would analyse a consumer staples company from scratch.","prepTime":30,"answerTime":90,"firm":"Fidelity"},
  {"id":"WEL_F_001","type":"AM","category":"Fit","difficulty":"Medium","text":"Wellington is a partnership owned by its employees. How does that ownership structure affect investment decision-making and culture?","prepTime":30,"answerTime":75,"firm":"Wellington"},
  {"id":"MCK_F_001","type":"Consulting","category":"Fit","difficulty":"Medium","text":"Why McKinsey over BCG or Bain?","prepTime":30,"answerTime":75,"firm":"McKinsey"},
  {"id":"MCK_F_002","type":"Consulting","category":"Technical","difficulty":"Hard","text":"Case: Our client is a UK high-street retailer with flat revenue and declining margins. How would you approach diagnosing the problem?","prepTime":30,"answerTime":90,"firm":"McKinsey"},
  {"id":"MCK_F_003","type":"Consulting","category":"Behavioural","difficulty":"Medium","text":"Tell me about a time you drove a significant change in an organisation or team.","prepTime":30,"answerTime":75,"firm":"McKinsey"},
  {"id":"BCG_F_001","type":"Consulting","category":"Technical","difficulty":"Hard","text":"Case: A major European bank is considering whether to build, buy, or partner to develop an AI capability for credit risk assessment. How would you advise them?","prepTime":30,"answerTime":90,"firm":"BCG"},
  {"id":"BAIN_F_001","type":"Consulting","category":"Fit","difficulty":"Medium","text":"Bain has the strongest private equity due diligence practice. Why does that appeal to you, and what do you bring to that work?","prepTime":30,"answerTime":75,"firm":"Bain"},
  {"id":"BAIN_F_002","type":"Consulting","category":"Technical","difficulty":"Hard","text":"A PE client is considering buying a niche B2B software company at 15x EBITDA. What commercial due diligence work would you prioritise?","prepTime":30,"answerTime":90,"firm":"Bain"},
  {"id":"OW_F_001","type":"Consulting","category":"Fit","difficulty":"Medium","text":"Oliver Wyman focuses on financial services. Why does specialisation in FS appeal to you over a generalist firm?","prepTime":30,"answerTime":75,"firm":"Oliver Wyman"},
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
