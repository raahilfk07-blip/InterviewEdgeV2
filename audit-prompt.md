Perform an exhaustive audit of the entire Interview Standard codebase. Test every feature, trace every code path, and report every bug. Do not fix anything. Only report.

=== PHASE 1: BUILD AND STATIC ANALYSIS ===

1. Run npm run build. Report the full output. If there are TypeScript errors, list every single one with file and line number.

2. Run npm run dev in the background.

3. Check for orphaned imports — files that import modules that do not exist. Report any import that points to a non-existent file.

4. Check for circular dependencies between app/ and lib/:
   grep -rn "from '@/app/" lib/ hooks/ components/ --include="*.ts" --include="*.tsx"
   Report any matches — lib/ should never import from app/.

5. Check package.json dependencies:
   - Is zod present?
   - Is face-api.js still present (should be removed)?
   - Is @tensorflow/tfjs present?
   - Is @tensorflow-models/face-landmarks-detection present?
   - Is @mediapipe/tasks-vision present?
   - Are openai, @anthropic-ai/sdk, @supabase/ssr present?
   Report exact versions of each.

6. Check .env.local:
   - How many lines?
   - Does ANTHROPIC_API_KEY exist and start with sk-ant-?
   - Does OPENAI_API_KEY exist and start with sk-?
   - Does ELEVENLABS_API_KEY exist?
   - Does NEXT_PUBLIC_SUPABASE_URL exist and start with https://?
   - Does NEXT_PUBLIC_SUPABASE_ANON_KEY exist?
   - Does SUPABASE_SERVICE_ROLE_KEY exist?
   - Do R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME, R2_ENDPOINT exist?
   Do NOT print the actual values. Only report exists/missing and format validity.

=== PHASE 2: API ROUTE TESTING ===

Test every API route with curl. For each one, report: HTTP status code, whether it returned valid JSON, and the error field if present.

7. POST /api/analyze:
   curl -s -X POST http://localhost:3000/api/analyze -H "Content-Type: application/json" -d '{"question":"Walk me through a DCF.","transcript":"A DCF is a discounted cash flow analysis where you project free cash flows for 5 to 10 years, discount them back to present value using WACC, calculate a terminal value, and sum everything to get enterprise value.","duration":45,"modelAnswer":"A DCF values a company by projecting future free cash flows and discounting them.","keyPoints":["Free cash flow projection","WACC as discount rate","Terminal value","Enterprise value"],"eyeContactPercent":75,"interviewType":"IB","questionCategory":"Technical"}'
   Wait up to 90 seconds for a response. Report the full response body. If it returns 500, check the dev server terminal output and report the exact error stack trace.

8. POST /api/transcribe (expect error since we send empty file, but should return 400 not 500):
   curl -s -X POST http://localhost:3000/api/transcribe -F "video=@/dev/null"
   Report status code and error message.

9. POST /api/tts:
   curl -s -o /tmp/tts_test.mp3 -w "HTTP_STATUS:%{http_code}" -X POST http://localhost:3000/api/tts -H "Content-Type: application/json" -d '{"text":"Tell me about a time you showed leadership."}'
   Report HTTP status code and whether the output file has content (ls -la /tmp/tts_test.mp3).

10. POST /api/parse-cv (expect error with empty file):
    curl -s -X POST http://localhost:3000/api/parse-cv -F "cv=@/dev/null"
    Report status and error message. Should be 400, not 500.

11. POST /api/generate-cv-questions:
    curl -s -X POST http://localhost:3000/api/generate-cv-questions -H "Content-Type: application/json" -d '{"cvData":{"name":"Test User","experiences":[{"id":"1","company":"Goldman Sachs","role":"Summer Analyst","type":"internship","startDate":"Jun 2024","endDate":"Aug 2024","bullets":["Worked on M&A deals","Built financial models"],"skills":["Excel","PowerPoint"],"interviewable":true}],"projects":[],"skills":["Financial Modelling","Valuation"]},"interviewType":"IB","count":3}'
    Wait up to 90 seconds. Report the full response. If 500, report server error.

12. POST /api/upload-video (expect 401 when not signed in):
    curl -s -X POST http://localhost:3000/api/upload-video -H "Content-Type: application/json" -d '{"responseId":"test123","contentType":"video/webm"}'
    Report status. 401 is expected and correct for unauthenticated requests.

13. POST /api/save-response (expect 401 when not signed in):
    curl -s -X POST http://localhost:3000/api/save-response -H "Content-Type: application/json" -d '{"questionId":"test","questionText":"test","questionType":"IB","questionCategory":"Technical","transcript":"test","duration":30,"eyeContactPercent":80,"overallScore":7,"contentScore":7,"structureScore":7,"communicationScore":7}'
    Report status.

14. POST /api/sync-streak (expect 401 when not signed in):
    curl -s -X POST http://localhost:3000/api/sync-streak
    Report status.

=== PHASE 3: EYE TRACKING PIPELINE AUDIT ===

Read every file in the eye tracking pipeline and trace the data flow from camera to UI label. Report the exact state at each step for a user looking directly at the camera.

15. Read hooks/useEyeContact.ts:
    - What runtime/detector is used? (TFJS, mediapipe-vision-wasm, face-api.js?)
    - Is the detector loaded via static import or dynamic import?
    - What does estimateFaces / detectForVideo return?
    - Is staticImageMode true or false?
    - What is the detection interval in milliseconds?
    - Is there a facePresence reset on isActive change? (This was a bug — should be removed)
    - Is there a warmup grace period for the first N frames?
    - What EMA_ALPHA value is used?

16. Read lib/eye-tracking/iris-gaze.ts:
    - What are IRIS_LEFT_CENTER and IRIS_RIGHT_CENTER index values?
    - What are the SUBJECT_LEFT_EYE_CONTOUR and SUBJECT_RIGHT_EYE_CONTOUR index arrays?
    - Are the contours correctly paired with their iris centres? (iris 468 should be bounded by the contour that surrounds the same physical eye, not the opposite eye)
    - What are the current threshold values for GAZE_VERTICAL_MIN/MAX, GAZE_HORIZONTAL_MIN/MAX, MAX_EYE_VERTICAL_DIFF, MAX_HEAD_YAW?
    - For a face looking directly at the camera, what would computeIrisGazeMetrics return? Are the vertical and horizontal values between 0 and 1, or are they wildly out of range?

17. Read lib/eye-tracking/face-presence-lock.ts:
    - What is LOCK_THRESHOLD?
    - How many successful detections needed to lock?
    - What is ABSENT_TO_UNLOCK?

18. Read lib/eye-tracking/gaze-soft-score.ts:
    - What is CAL_MIN_SAMPLES?
    - What is CAL_RADIUS_V and CAL_RADIUS_H?
    - For a direct camera gaze with metrics around vl:0.45, vr:0.45, hl:0.5, hr:0.5, yaw:0.02 — what would computeSoftAttentionScore return?

19. Read lib/eye-tracking/gaze-live-state.ts:
    - What is ON_THRESHOLD and OFF_THRESHOLD?
    - For the attention score computed above, would stepLiveAttention return "on_camera", "drifting", or "uncertain"?

20. Read lib/eye-tracking/gaze-calibration.ts:
    - What is MIN_CONF_FOR_CAL?
    - How many samples needed for calibration ready?

21. Read lib/eye-tracking/gaze-interpretation.ts:
    - Does computeWeightedEyeContactPercent handle missing confidence/attentionScore fields on GazeSample?

22. Check lib/types.ts:
    - Does GazeSample include optional confidence and attentionScore fields?
    - Does GazeSegmentKind type exist?

23. Synthesise: given the current code, if a user sits in front of the camera looking at the lens during prep and recording, will the eye tracking badge show a percentage or stay stuck on uncertain/dash? Trace the exact values through every function and report the answer.

=== PHASE 4: CORE INTERVIEW FLOW ===

Read the code path for a complete practice session and check for bugs at each step.

24. Read app/interview/page.tsx:
    - Does type selection work?
    - Does category selection work?
    - Does the start button navigate to the correct session URL?
    - Are there any references to components that do not exist?

25. Read app/interview/session/page.tsx end to end:
    a) Loading phase: does it load a question correctly? What happens if questionId is invalid?
    b) Camera request: does requestCamera handle all error types?
    c) Idle phase: is the "I'm Ready" button enabled only when camera is ready?
    d) Prep phase: does TTS play? What happens if ElevenLabs fails?
    e) Recording phase: does MediaRecorder start correctly?
    f) stopAndProcess: is there a double-click guard? File size check? Empty blob check?
    g) Transcription: does it call /api/transcribe correctly? What happens on error?
    h) Empty transcript: does it create a fallback analysis and navigate to feedback?
    i) Analysis: does it call /api/analyze with correct body? What happens on error?
    j) R2 upload: is it skipped when user is not signed in?
    k) Navigation to feedback: does it save response before navigating?
    l) Cleanup: does useEffect cleanup stop camera tracks, clear timers, stop TTS?

26. Read app/feedback/page.tsx:
    - Does it handle missing response?
    - Does it handle response with no analysis?
    - Does it guard all analysis property access with optional chaining?
    - Does it save progress only once?

=== PHASE 5: MOCK INTERVIEW FLOW ===

27. Read app/mock/page.tsx — does setup work for all types?

28. Read app/mock/session/page.tsx:
    - Does multi-question flow work?
    - Does processAll handle per-question failures?
    - Does it handle empty transcripts?
    - Is there a double-click guard?

29. Read app/mock/results/page.tsx:
    - Does QuestionAccordion use optional chaining on ALL analysis fields?
    - Can analysis.overallScore.toFixed(1) crash if analysis is undefined?

=== PHASE 6: CV FLOW ===

30. Read app/cv/page.tsx — does it crash if projects or screening is undefined?

31. Read app/api/parse-cv/route.ts:
    - What model does cvPremiumModel() return?
    - What is MAX_CV_CHARS and max_tokens?

32. Read app/api/generate-cv-questions/route.ts — does it validate input and handle errors?

33. Read app/cv/practice/page.tsx — does it redirect if no CV loaded?

=== PHASE 7: AUTH FLOW ===

34. Read auth pages — do Google and Microsoft buttons work?
35. Read auth callback — does it exchange code for session correctly?
36. Read lib/auth/oauth.ts — what happens when NEXT_PUBLIC_SITE_URL is not set?
37. Read middleware.ts — does it handle missing env vars?

=== PHASE 8: DASHBOARD AND DRILL ===

38. Read app/dashboard/page.tsx — handles empty state and Supabase failures?
39. Read app/drill/page.tsx — handles fewer than 2 sessions?

=== PHASE 9: VOICE AND TTS ===

40. Read lib/tts.ts — is there a timeout? Does onStart fire before or after audio plays?
41. Read lib/interviewer-voice.ts — does the voice gender match the interviewer name gender?
42. Read lib/interviewer-names.ts or wherever names are generated — are names culturally coherent? (e.g. no "Ethan Ibrahim" or "Hannah Kim" with male voice)

=== PHASE 10: DEAD CODE AND CLEANUP ===

43. Search for debug logging: grep -rn "127.0.0.1:7728" and grep -rn "__irisDebug"
44. Check for old face-api.js artifacts in public/models/ and package.json
45. Check for unused files that nothing imports

=== PHASE 11: UI ISSUES (check by reading render code) ===

46. In app/interview/session/page.tsx, is there a "REVIEW" or "rVIEW" text that overlaps with the "Interviewer" label?
47. In the feedback page, is the model answer displayed as a single fat paragraph with no formatting?
48. In the feedback page strengths/improvements section, are the two columns too narrow on mobile?
49. Does the Consulting type card show "Cons" as its abbreviation?

=== OUTPUT FORMAT ===

After completing all checks, output the report in this exact format:

INTERVIEW STANDARD — FULL AUDIT REPORT

BUILD: [PASS/FAIL — error count if fail]

ENV VARS: [all present / list missing]

DEPENDENCIES: [all correct / list issues]

API ROUTES:
  /api/analyze:           [STATUS] [PASS/FAIL] [error if any]
  /api/transcribe:        [STATUS] [PASS/FAIL] [error if any]
  /api/tts:               [STATUS] [PASS/FAIL] [error if any]
  /api/parse-cv:          [STATUS] [PASS/FAIL] [error if any]
  /api/generate-cv-questions: [STATUS] [PASS/FAIL] [error if any]
  /api/upload-video:      [STATUS] [expected 401]
  /api/save-response:     [STATUS] [expected 401]
  /api/sync-streak:       [STATUS] [expected 401]

EYE TRACKING:
  Detector runtime:       [tfjs / mediapipe-vision-wasm / face-api.js]
  Contour-iris pairing:   [CORRECT / SWAPPED]
  Direct gaze metrics:    vl=[X] vr=[X] hl=[X] hr=[X] yaw=[X]
  Soft attention score:   [X]
  Live state label:       [on_camera / drifting / uncertain / off_camera]
  Badge will show:        [percentage / stuck on dash]
  Root cause if broken:   [description]

CORE FLOW: [WORKS / BROKEN at step: X]
MOCK FLOW: [WORKS / BROKEN at step: X]
CV FLOW: [WORKS / BROKEN at step: X]
AUTH FLOW Google: [WORKS / BROKEN]
AUTH FLOW Microsoft: [WORKS / BROKEN]
DASHBOARD: [WORKS / BROKEN]
DRILL: [WORKS / BROKEN]
FEEDBACK: [WORKS / BROKEN]

VOICE/TTS:
  Gender-name mismatch possible: [YES/NO]
  Name coherence issue: [YES/NO — describe]

CRITICAL BUGS (must fix, app broken without these):
  1. [file:line] [description]
  2. [file:line] [description]

HIGH BUGS (feature degraded):
  1. [file:line] [description]

MEDIUM BUGS (edge cases, poor UX):
  1. [file:line] [description]

LOW BUGS (cosmetic, cleanup):
  1. [file:line] [description]

DEAD CODE TO REMOVE:
  1. [file] [description]

UI ISSUES:
  1. [file] [description]

END OF REPORT
