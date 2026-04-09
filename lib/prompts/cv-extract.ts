/**
 * Fast extraction-only prompt — structured data, no analysis.
 * Used by /api/parse-cv (Phase 1). Screening runs separately via /api/screen-cv.
 */
export const CV_EXTRACT_ONLY_INSTRUCTIONS = `You are extracting structured data from a CV/resume. Return ONLY a valid JSON object with these fields:
{
  "parseQuality": { "confidence": "<high|medium|low>", "note": "<null or one sentence>" },
  "name": "<full name>",
  "university": "<string or null>",
  "degree": "<string or null>",
  "graduationYear": "<string or number or null>",
  "education": [{ "id": "edu_1", "institution": "", "degree": "", "dates": "", "highlights": [] }],
  "experiences": [{ "id": "exp_1", "company": "", "role": "", "type": "<Investment Banking|Private Equity|Asset Management|Hedge Fund|Consulting|Law|Accounting|Technology|Other>", "startDate": "", "endDate": "", "bullets": [], "skills": [], "interviewable": true }],
  "projects": [{ "id": "proj_1", "name": "", "kind": "<dissertation|hackathon|research|coursework|personal_build|competition|Other>", "orgOrCourse": null, "dateRange": null, "context": "", "bullets": [], "technologies": [], "outcomes": [], "interviewable": true, "questionAngles": [] }],
  "skills": [],
  "interests": [],
  "languages": []
}

Rules:
- Extract EVERY paid role, internship, spring week. Order most recent first.
- Extract EVERY substantial project (dissertations, hackathons, research, builds). Skip trivial mentions.
- Keep CV bullets VERBATIM — do not paraphrase or embellish.
- Set interviewable false only for roles with zero transferable signal (e.g. childhood paper round).
- For type, use the closest finance/professional category. Use "Other" only if none fit.
- For project kind, pick the closest match or "Other".
- questionAngles: 2–4 specific interview angles a screener would note for this project.
- If the document is garbled, sparse, or not a CV, set parseQuality.confidence to "low" with a note.
- Do NOT include any screening, analysis, or evaluation. Just extract.
- Return ONLY the JSON object. No markdown fences, no commentary.`
