Perform an exhaustive audit of the entire Interview Standard codebase after all recent upgrades. Test every feature, trace every code path, and report every bug. Do not fix anything. Only report.

=== PHASE 1: BUILD AND STATIC ANALYSIS ===

1. Run npm run build. Report the FULL output. List every TypeScript error with file and line number. If it passes, confirm zero errors.

2. Check for orphaned imports. For every import across app/, lib/, hooks/, components/, verify the target file exists. Report any import pointing to a non-existent file.

3. Check for circular dependencies:
   grep -rn "from '@/app/" lib/ hooks/ components/ --include="*.ts" --include="*.tsx"
   lib/ should never import from app/. Report any matches.

4. Check package.json dependencies:
   - Is @tensorflow/tfjs still present? (should be removed)
   - Is @tensorflow-models/face-landmarks-detection still present? (should be removed)
   - Is face-api.js present? (should not be)
   - Is @mediapipe/tasks-vision present? (should be)
   - Is @sentry/nextjs present? (should be)
   - Is zod present? (should be)
   - Is openai present? (should be)
   - Is @anthropic-ai/sdk present? (should be)
   Report exact status and version of each.

5. Check .env.local (do NOT print values, only report exists/missing and format):
   - ANTHROPIC_API_KEY: exists, starts with sk-ant-?
   - OPENAI_API_KEY: exists, starts with sk-?
   - ELEVENLABS_API_KEY: exists?
   - NEXT_PUBLIC_SUPABASE_URL: exists, starts with https://?
   - NEXT_PUBLIC_SUPABASE_ANON_KEY: exists?
   - SUPABASE_SERVICE_ROLE_KEY: exists?
   - R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_ENDPOINT: exist?
   - NEXT_PUBLIC_SENTRY_DSN: exists?

6. Check next.config.ts:
   - Does it still have transpilePackages with tensorflow? (should be removed)
   - Is withSentryConfig wrapping the config?
   Report the full file content.

7. Search for dead code:
   - grep -rn "face-api" app/ lib/ hooks/ components/ package.json
   - grep -rn "@tensorflow" app/ lib/ hooks/ components/
   - grep -rn "127.0.0.1:7728" app/ lib/ hooks/ components/
   - grep -rn "__irisDebug" hooks/ components/
   - Check if lib/usage.ts exists (should be deleted)
   - Check if lib/supabase/admin.ts exists (should be deleted)
   - Check if public/models/ directory exists (should be deleted)
   - Check if scripts/download-face-models.mjs exists (should be deleted)
   Report any matches.

=== PHASE 2: API ROUTE TESTING ===

Run npm run dev in the background. Test every API route with curl. Report HTTP status, valid JSON, and error field.

8. POST /api/analyze (full test with real payload):
   curl -s -X POST http://localhost:3000/api/analyze -H "Content-Type: application/json" -d '{"question":"Walk me through a DCF.","transcript":"A DCF is a discounted cash flow analysis where you project free cash flows for 5 to 10 years, discount them back to present value using WACC, calculate a terminal value, and sum everything to get enterprise value.","duration":45,"modelAnswer":"A DCF values a company by projecting future free cash flows and discounting them.","keyPoints":["Free cash flow projection","WACC as discount rate","Terminal value","Enterprise value"],"eyeContactPercent":75,"interviewType":"IB","questionCategory":"Technical"}'
   Wait up to 90 seconds. Report full response. Check for new fields: benchmarkPercentile, deliveryAnalysis, keyPointsScored, answerLengthAssessment. If 500/503, report the server error.

9. POST /api/transcribe (empty file, expect 400):
   curl -s -X POST http://localhost:3000/api/transcribe -F "video=@/dev/null"

10. POST /api/tts (test both POST and GET):
    curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:3000/api/tts -H "Content-Type: application/json" -d '{"text":"Hello world"}'
    curl -s -o /dev/null -w "%{http_code}" "http://localhost:3000/api/tts?text=Hello+world"

11. POST /api/parse-cv (empty file, expect 400):
    curl -s -X POST http://localhost:3000/api/parse-cv -F "cv=@/dev/null"

12. POST /api/generate-cv-questions (real payload):
    curl -s -X POST http://localhost:3000/api/generate-cv-questions -H "Content-Type: application/json" -d '{"cvData":{"name":"Test","experiences":[{"id":"1","company":"Goldman Sachs","role":"Analyst","type":"Investment Banking","startDate":"2024","endDate":"2025","bullets":["Built DCF models"],"skills":["Excel"],"interviewable":true}],"projects":[],"skills":["Modelling"]},"interviewType":"IB","count":3}'
    Wait 90 seconds. Report response.

13. POST /api/upload-video (expect 401 unauthenticated):
    curl -s -X POST http://localhost:3000/api/upload-video -H "Content-Type: application/json" -d '{"responseId":"test","contentType":"video/webm"}'

14. POST /api/save-response (expect 401):
    curl -s -X POST http://localhost:3000/api/save-response -H "Content-Type: application/json" -d '{"questionId":"test","questionText":"test","questionType":"IB","questionCategory":"Technical","transcript":"test","duration":30,"eyeContactPercent":80,"overallScore":7,"contentScore":7,"structureScore":7,"communicationScore":7}'

15. Check if /api/screen-cv route exists (new split CV screening). If it does, test it.

=== PHASE 3: EYE TRACKING PIPELINE ===

Read every file in the pipeline and trace data flow for a direct camera gaze.

16. Read hooks/useEyeContact.ts:
    - What runtime is used?
    - Detection interval in ms?
    - Is there blink detection integrated?
    - Is head pose estimation integrated?
    - Is gaze heatmap data (gazeX, gazeY) collected?
    - Is there a facePresence reset on isActive change? (bug if present)
    - What is MAX_GAZE_SAMPLES?

17. Read lib/eye-tracking/iris-gaze.ts:
    - Does HeadPose interface exist?
    - Does estimateHeadPose function exist?
    - Are contour-iris pairings correct (468 with left eye, 473 with right eye)?
    - What are the current threshold values?

18. Read lib/eye-tracking/blink-detection.ts (should exist after upgrade):
    - Does the file exist?
    - Does it export createBlinkState, updateBlinkDetection, interpretBlinkRate?

19. Read lib/eye-tracking/gaze-soft-score.ts:
    - Does it use head pose data for penalties?

20. Read lib/eye-tracking/gaze-confidence.ts:
    - Does it use head pose for confidence penalties?

21. Synthesise: for a user looking at the camera, what values flow through each function? Will the badge show a percentage?

=== PHASE 4: CORE INTERVIEW FLOW ===

22. Read app/interview/page.tsx:
    - Does it use selectNextQuestion from spaced-repetition? Or getAdaptiveQuestion? Or getRandomQuestion?
    - Does handleStart work correctly?

23. Read app/interview/session/page.tsx end to end:
    a) Loading: correct question loading?
    b) Camera: handles all error types?
    c) Idle: "I'm Ready" button has loading state?
    d) Audio preloading: is preloadAudio called during idle phase?
    e) audioPreloaded state: is "Audio ready" shown?
    f) Prep: TTS plays, browser fallback works?
    g) Recording: MediaRecorder starts, audio monitoring active?
    h) Audio level monitoring: AudioContext + AnalyserNode set up?
    i) Live audio level indicator rendered during recording?
    j) Silence detection before transcription?
    k) stopAndProcess: double-click guard, blob checks?
    l) Transcription: hallucination filter on server, empty check on client?
    m) Analysis: correct body shape, error handling?
    n) R2 upload: skipped for guests?
    o) Spaced repetition: is recordQuestionAttempt called after analysis?
    p) Navigation to feedback?
    q) Cleanup: stops camera, timers, TTS?

24. Read app/feedback/page.tsx:
    - Missing response handling?
    - Optional chaining on all analysis fields?
    - Single-save guard (savedRef)?
    - recordQuestionAttempt called?
    - "Next Question" button present?
    - Question mastery display present?
    - ModelAnswerDisplay component used (not plain text)?
    - Score rings with entrance animation?

=== PHASE 5: MOCK INTERVIEW FLOW ===

25. Read app/mock/session/page.tsx:
    - Multi-question flow works?
    - Follow-up question system works (decision prompt, TTS, record, merge)?
    - Audio preloading for next question during recording?
    - processAll handles per-question failures?
    - Silence detection on individual questions?

26. Read app/mock/results/page.tsx:
    - Optional chaining on all analysis fields?
    - ModelAnswerInline component used?
    - Handles empty responses array?

=== PHASE 6: CV FLOW ===

27. Read app/cv/page.tsx:
    - Handles undefined projects/screening?
    - ScreeningPanel renders correctly?

28. Read app/api/parse-cv/route.ts:
    - Is it split into fast extract + background screening? (check for two-phase)
    - Or is it still the original single-prompt approach?
    - What model? What max_tokens?

29. Read app/api/generate-cv-questions/route.ts:
    - Does it include new probe kinds (cross_role_comparison, gap_defence, metrics_challenge)?
    - Auth error detection?

30. Read app/cv/practice/page.tsx:
    - Redirects if no CV?
    - New taxonomy labels present?

=== PHASE 7: AUTH FLOW ===

31. Read auth pages — do Google/Microsoft buttons work?
32. Read callback route — code exchange correct?
33. Read middleware.ts — refreshes cookies?

=== PHASE 8: DASHBOARD AND DRILL ===

34. Read app/dashboard/page.tsx:
    - Empty state handled?
    - Spaced repetition stats shown (due count, mastered count)?

35. Read app/drill/page.tsx:
    - Handles fewer than 2 sessions?

=== PHASE 9: SPACED REPETITION ===

36. Read lib/spaced-repetition.ts:
    - Does the file exist?
    - Does it export: recordQuestionAttempt, getDueQuestionIds, getUnseenQuestionIds, getQuestionMastery, getSpacedRepStats, selectNextQuestion?
    - Is the SM-2 algorithm correct (intervals increase for good scores, reset for poor)?
    - Does selectNextQuestion prioritise: due > unseen > random?

=== PHASE 10: TTS SYSTEM ===

37. Read lib/tts.ts:
    - Does preloadAudio function exist?
    - Does isAudioCached function exist?
    - What is MAX_CACHE_ITEMS?
    - Does preloadAudio use GET endpoint for browser caching?

38. Read app/api/tts/route.ts:
    - Does GET handler exist?
    - Is the ElevenLabs model configurable via env var?
    - Does streaming response work (response.body passthrough)?

=== PHASE 11: TRANSCRIPTION ===

39. Read app/api/transcribe/route.ts:
    - Does filterWhisperHallucinations function exist?
    - Does it use verbose_json response format?
    - Does it use the finance vocabulary prompt?
    - Does it filter segments with high no_speech_prob?
    - Does the response include wasFiltered field?

=== PHASE 12: ANALYSIS ENGINE ===

40. Read app/api/analyze/route.ts:
    - Does the prompt include scoring calibration with hard caps?
    - Does the prompt request benchmarkPercentile?
    - Does the prompt request deliveryAnalysis?
    - Does the prompt request keyPointsScored?
    - Does the prompt request answerLengthAssessment?
    - Are agent echo fields (agentId, etc.) added server-side after Claude responds?
    - Is the interviewer voice sent in compact format (not full JSON)?
    - Does countFillers include "I mean", "sort of", "kind of"?
    - Is the "so" filler detection improved (excludes "so the", "so that")?

41. Read lib/types.ts:
    - Does DeliveryAnalysis interface exist?
    - Does KeyPointScore interface exist?
    - Does AnalysisResult include benchmarkPercentile, deliveryAnalysis, keyPointsScored, answerLengthAssessment?
    - Does GazeSample include blinkRate, gazeX, gazeY?

42. Read lib/format-analysis.ts:
    - Does normalizeAnalysisResult handle all new fields?

=== PHASE 13: AGENTS AND QUESTIONS ===

43. Read lib/agents.ts:
    - How many agents? List their IDs.

44. Count questions:
    grep -c "id:" lib/questions.ts
    grep -c "id:" lib/firm-questions.ts
    Report total question count.

45. Read lib/questions.ts:
    - Does getAdaptiveQuestion exist?
    - How many questions per type? (grep -c "type: 'IB'" etc.)
    - Are Consulting questions still only 2? (should be 15+ after upgrade)
    - Are HF questions still only 5? (should be 13+ after upgrade)

=== PHASE 14: ERROR MONITORING ===

46. Check Sentry setup:
    - Does sentry.client.config.ts exist?
    - Does sentry.server.config.ts exist?
    - Does sentry.edge.config.ts exist?
    - Does app/global-error.tsx exist?
    - Does app/error.tsx exist?
    - Is Sentry.captureException called in API route catch blocks?

=== PHASE 15: UI CONSISTENCY ===

47. Search for remaining old UI patterns:
    grep -rn "shadow-pop" app/ components/ --include="*.tsx" | head -20
    grep -rn "border-2 border-foreground" app/ components/ --include="*.tsx" | head -20
    grep -rn "btn-pop" app/ components/ --include="*.tsx" | head -20
    grep -rn "dot-pattern" app/ components/ --include="*.tsx" | head -10
    grep -rn '"Cons"' app/ lib/ components/ --include="*.tsx" --include="*.ts" | head -5
    Report any remaining matches. The UI overhaul should have removed all of these from light-theme pages (session pages may still use some dark-theme specific classes).

=== OUTPUT FORMAT ===

INTERVIEW STANDARD — POST-UPGRADE FULL AUDIT REPORT
Generated: [timestamp]

BUILD: [PASS/FAIL + error count]
ENV VARS: [all present / list missing]
DEPENDENCIES: [all correct / list issues]
DEAD CODE: [clean / list remaining]
NEXT CONFIG: [correct / issues]

API ROUTES:
  /api/analyze:                [STATUS] [PASS/FAIL] [new fields present?]
  /api/transcribe:             [STATUS] [PASS/FAIL] [hallucination filter active?]
  /api/tts POST:               [STATUS] [PASS/FAIL]
  /api/tts GET:                [STATUS] [PASS/FAIL or does not exist]
  /api/parse-cv:               [STATUS] [PASS/FAIL] [split into 2 phases?]
  /api/screen-cv:              [EXISTS?] [STATUS]
  /api/generate-cv-questions:  [STATUS] [PASS/FAIL] [new probe kinds?]
  /api/upload-video:           [STATUS] [expected 401]
  /api/save-response:          [STATUS] [expected 401]

EYE TRACKING:
  Runtime:                [mediapipe-vision-wasm / other]
  Detection interval:     [ms]
  Contour-iris pairing:   [CORRECT / SWAPPED]
  Head pose estimation:   [present / missing]
  Blink detection:        [present / missing]
  Gaze heatmap data:      [present / missing]
  Badge for direct gaze:  [shows percentage / stuck]

CORE FLOW: [WORKS / BROKEN at step]
MOCK FLOW: [WORKS / BROKEN at step]
CV FLOW: [WORKS / BROKEN at step]
AUTH: Google [WORKS/BROKEN] Microsoft [WORKS/BROKEN]
DASHBOARD: [WORKS / BROKEN]
DRILL: [WORKS / BROKEN]

SPACED REPETITION: [implemented / missing / partial]
TTS PRELOADING: [implemented / missing / partial]
TRANSCRIPTION FILTER: [implemented / missing / partial]
ANALYSIS UPGRADES: [all fields / partial / none]
SENTRY: [fully set up / partial / missing]

QUESTION COUNTS:
  IB: [count]
  PE: [count]
  AM: [count]
  HF: [count]
  Consulting: [count]
  Firm-specific: [count]
  Total: [count]

UI CONSISTENCY:
  Remaining shadow-pop:          [count]
  Remaining border-2 foreground: [count]
  Remaining btn-pop:             [count]
  Remaining dot-pattern:         [count]
  Remaining "Cons" abbreviation: [count]

CRITICAL BUGS:
  1. [file:line] [description]

HIGH BUGS:
  1. [file:line] [description]

MEDIUM BUGS:
  1. [file:line] [description]

LOW BUGS:
  1. [file:line] [description]

DEAD CODE TO REMOVE:
  1. [file] [description]

MISSING UPGRADES (prompted but not implemented):
  1. [feature] [what is missing]

END OF REPORT
