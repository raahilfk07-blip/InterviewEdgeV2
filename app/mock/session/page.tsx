'use client'

import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Square, Loader2, AlertCircle, Eye, EyeOff, Mic, MicOff, CheckCircle2, Volume2 } from 'lucide-react'
import clsx from 'clsx'
import { CountdownTimer } from '@/components/CountdownTimer'
import { useEyeContact } from '@/hooks/useEyeContact'
import { getRandomQuestion, getFirmQuestions, getRandomFirmQuestion } from '@/lib/questions'
import { speak, preloadVoices, stop as stopTTS } from '@/lib/tts'
import { AIInterviewer } from '@/components/AIInterviewer'
import { getInterviewerVoiceIdForSession } from '@/lib/interviewer-voice'
import { buildFollowUpUtterance, buildMockInterviewUtterance, questionVoiceAgent } from '@/lib/interviewer-utterance'
import { resetInterviewerSessionIdentity } from '@/lib/interviewer-session'
import { mockStore } from '@/lib/mock-store'
import { sessionStore } from '@/lib/session-store'
import { fetchWithRetry, readJsonResponse } from '@/lib/api-client'
import { useUser } from '@/hooks/useUser'
import type { Question, AnalysisResult, GazeSample, GazeSegment, GazeTrackingSummary } from '@/lib/types'
import { computeGazeSessionDerived } from '@/lib/eye-tracking/gaze-interpretation'
import type { AnalysisDecisionResult } from '@/lib/schemas/api'
import { normalizeAnalysisResult } from '@/lib/format-analysis'

type Phase =
  | 'loading'
  | 'intro'
  | 'prep'
  | 'recording'
  | 'break'
  | 'processing'
  | 'processing_decision'
  | 'followup_prep'
  | 'followup_recording'
  | 'error'

type RecordedSlot = {
  blob: Blob
  transcript: string
  duration: number
  eyePct: number
  gazeTimeline: GazeSample[]
  gazeTrackingSummary?: GazeTrackingSummary
  gazeSegments?: GazeSegment[]
}

function mergeGazeTimelines(a: GazeSample[], b: GazeSample[], offsetSec: number): GazeSample[] {
  return [...a, ...b.map((s) => ({ ...s, t: s.t + offsetSec }))]
}

function getSupportedMimeType(): string {
  const types = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4']
  return types.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
}

function speakText(
  text: string,
  voiceId?: string,
  onEnd?: () => void,
  onError?: (error: string) => void
): () => void {
  return speak({ text, voiceId, preferProvider: false, onEnd, onError })
}

function MockSession() {
  const router = useRouter()
  const params = useSearchParams()
  const { user: authUser } = useUser()

  const type = params.get('type') as Parameters<typeof getRandomQuestion>[0]
  const count = parseInt(params.get('count') ?? '5', 10)
  const rawCat = params.get('category')
  const firm = params.get('firm') ?? undefined

  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>('loading')
  const [errorMsg, setErrorMsg] = useState('')
  const [processingIndex, setProcessingIndex] = useState(0)
  const [cameraReady, setCameraReady] = useState(false)
  const [micMuted, setMicMuted] = useState(false)
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [prepDone, setPrepDone] = useState(false)
  const [followUpPrepDone, setFollowUpPrepDone] = useState(false)
  const [showEyePrompt, setShowEyePrompt] = useState(false)
  const [aiSpeaking, setAiSpeaking] = useState(false)
  const [voiceWarning, setVoiceWarning] = useState('')
  const [followUpLine, setFollowUpLine] = useState<string | null>(null)

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const slotsRef = useRef<RecordedSlot[]>([])
  const pendingFollowUpRef = useRef<{
    mainTranscript: string
    mainBlob: Blob
    mainDuration: number
    mainGaze: GazeSample[]
    followUpQuestion: string
  } | null>(null)
  const durationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const recordingStartRef = useRef(0)
  const cameraStartedRef = useRef(false)
  const notLookingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ttsStopRef = useRef<(() => void) | null>(null)
  const processingRef = useRef(false)
  const processingAllRef = useRef(false)
  const recordingKindRef = useRef<'main' | 'followup'>('main')

  const isRecording = phase === 'recording' || phase === 'followup_recording'
  const isEyeTrackingActive =
    phase === 'prep' || phase === 'recording' || phase === 'followup_prep' || phase === 'followup_recording'
  const {
    modelsLoaded,
    loadError: eyeLoadError,
    liveAttentionLabel,
    trackingQuality,
    eyeContactPercent,
    reset: resetEyeContact,
    getGazeDerived,
    getGazeTimeline,
  } = useEyeContact(videoRef, isEyeTrackingActive, {
    calibrationActive: phase === 'prep' || phase === 'followup_prep',
  })

  const currentQuestion = questions[currentIndex]
  const agent = currentQuestion ? questionVoiceAgent(currentQuestion) : null

  useEffect(() => {
    preloadVoices()
  }, [])

  useEffect(() => {
    resetInterviewerSessionIdentity()
  }, [])

  // ── Eye prompt: sustained off-camera only (see interview session)
  useEffect(() => {
    if (!isEyeTrackingActive || !modelsLoaded) {
      if (notLookingTimerRef.current) clearTimeout(notLookingTimerRef.current)
      setShowEyePrompt(false)
      return
    }
    const shouldNudge = liveAttentionLabel === 'off_camera'
    if (!shouldNudge) {
      if (notLookingTimerRef.current) clearTimeout(notLookingTimerRef.current)
      notLookingTimerRef.current = null
      setShowEyePrompt(false)
      return
    }
    if (!notLookingTimerRef.current) {
      notLookingTimerRef.current = setTimeout(() => setShowEyePrompt(true), 1500)
    }
    return () => { if (notLookingTimerRef.current) clearTimeout(notLookingTimerRef.current) }
  }, [liveAttentionLabel, isEyeTrackingActive, modelsLoaded])

  // ── Build question list ───────────────────────────────────────────────────
  useEffect(() => {
    const used = new Set<string>()
    const list: Question[] = []
    const cat =
      rawCat === 'Mixed' ? undefined : (rawCat as Parameters<typeof getRandomQuestion>[1]) ?? undefined

    // If firm specified, weight towards firm-specific questions
    if (firm) {
      const firmPool = getFirmQuestions(firm)
      const firmShuffle = [...firmPool].sort(() => Math.random() - 0.5)
      for (const q of firmShuffle) {
        if (list.length >= Math.min(count, firmPool.length)) break
        if (!used.has(q.id)) { used.add(q.id); list.push(q) }
      }
    }

    // Fill remaining from general pool
    for (let i = 0; i < count * 10 && list.length < count; i++) {
      const q = getRandomQuestion(type, cat)
      if (q && !used.has(q.id)) { used.add(q.id); list.push(q) }
    }

    if (list.length === 0) {
      setErrorMsg('Could not find enough questions. Try a different type.')
      setPhase('error')
      return
    }

    setQuestions(list.slice(0, count))
    mockStore.startSession(Date.now().toString())
    slotsRef.current = []
    pendingFollowUpRef.current = null
    setPhase('intro')
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Camera ────────────────────────────────────────────────────────────────
  const requestCamera = useCallback(async (): Promise<boolean> => {
    if (cameraStartedRef.current && streamRef.current) return true
    cameraStartedRef.current = true
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: true,
      })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        videoRef.current.play().catch(() => {})
      }
      setCameraReady(true)
      return true
    } catch (err) {
      cameraStartedRef.current = false
      const error = err as DOMException
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setErrorMsg('Camera access was denied. Please allow camera and microphone permissions in your browser settings, then refresh the page.')
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        setErrorMsg('No camera or microphone found. Please connect a camera and refresh the page.')
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        setErrorMsg('Your camera is in use by another application. Close other apps using the camera and try again.')
      } else {
        setErrorMsg('Could not access your camera. Please check your permissions and try again.')
      }
      setPhase('error')
      return false
    }
  }, [])

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop())
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop()
      }
      if (durationTimerRef.current) clearInterval(durationTimerRef.current)
      ttsStopRef.current?.()
      ttsStopRef.current = null
      stopTTS()
    }
  }, [])

  function toggleMic() {
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = !t.enabled))
    setMicMuted((m) => !m)
  }

  // ── Start session (intro → prep with TTS) ─────────────────────────────────
  async function beginSession() {
    const ok = await requestCamera()
    if (!ok) return
    speakQuestionAloud(questions[0], true, 0)
    setPhase('prep')
  }

  function stopInterview() {
    const confirmed = window.confirm('Stop this mock interview and return to setup? Your current progress in this session will be discarded.')
    if (!confirmed) return
    setFollowUpLine(null)
    pendingFollowUpRef.current = null
    ttsStopRef.current?.()
    ttsStopRef.current = null
    stopTTS()
    if (durationTimerRef.current) clearInterval(durationTimerRef.current)
    if (notLookingTimerRef.current) clearTimeout(notLookingTimerRef.current)
    setShowEyePrompt(false)
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    streamRef.current?.getTracks().forEach((t) => t.stop())
    router.push('/mock')
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key !== 'Escape') return
      if (!(phase === 'prep' || phase === 'recording')) return
      e.preventDefault()
      stopInterview()
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [phase])

  function speakQuestionAloud(q: Question, isFirst = false, questionIndex = 0) {
    if (!q) return
    setPrepDone(false)
    setAiSpeaking(true)
    const text = buildMockInterviewUtterance(q, questionVoiceAgent(q), isFirst, questionIndex)
    const voiceId = getInterviewerVoiceIdForSession()
    ttsStopRef.current = speakText(
      text,
      voiceId,
      () => setAiSpeaking(false),
      (err) => {
        if (err.toLowerCase().includes('fallback')) {
          setVoiceWarning('Using browser voice fallback.')
          return
        }
        setAiSpeaking(false)
      }
    )
  }

  function speakFollowUpAloud(q: Question, followUpQuestion: string) {
    if (!q) return
    setFollowUpPrepDone(false)
    setAiSpeaking(true)
    const text = buildFollowUpUtterance(q, questionVoiceAgent(q), followUpQuestion)
    const voiceId = getInterviewerVoiceIdForSession()
    ttsStopRef.current = speakText(
      text,
      voiceId,
      () => setAiSpeaking(false),
      (err) => {
        if (err.toLowerCase().includes('fallback')) {
          setVoiceWarning('Using browser voice fallback.')
          return
        }
        setAiSpeaking(false)
      }
    )
  }

  function buildMemoryForIndex(idx: number): string {
    let s = ''
    for (let j = 0; j < idx; j++) {
      const t = slotsRef.current[j]?.transcript
      if (t)
        s += `Earlier Q${j + 1}: ${t.slice(0, 240)}${t.length > 240 ? '...' : ''}\n`
    }
    return s.trim()
  }

  // ── Start recording ───────────────────────────────────────────────────────
  const startRecording = useCallback(async () => {
    const hasLiveVideoTrack =
      !!streamRef.current &&
      streamRef.current.getVideoTracks().some((t) => t.readyState === 'live')
    if (!hasLiveVideoTrack || !cameraReady) {
      const ok = await requestCamera()
      if (!ok) return
    }
    if (!streamRef.current) return
    if (mediaRecorderRef.current?.state === 'recording') return

    resetEyeContact()
    chunksRef.current = []
    const mr = new MediaRecorder(streamRef.current, {
      mimeType: getSupportedMimeType(),
      videoBitsPerSecond: 500_000,
      audioBitsPerSecond: 128_000,
    } as MediaRecorderOptions)
    mr.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
    mediaRecorderRef.current = mr
    mr.start(250)
    recordingKindRef.current = 'main'
    recordingStartRef.current = Date.now()
    setRecordingDuration(0)
    setPhase('recording')
    ttsStopRef.current?.()
    ttsStopRef.current = null
    stopTTS()

    durationTimerRef.current = setInterval(() => {
      setRecordingDuration(Math.floor((Date.now() - recordingStartRef.current) / 1000))
    }, 1000)
  }, [cameraReady, resetEyeContact, requestCamera])

  const startFollowUpRecording = useCallback(async () => {
    const hasLiveVideoTrack =
      !!streamRef.current &&
      streamRef.current.getVideoTracks().some((t) => t.readyState === 'live')
    if (!hasLiveVideoTrack || !cameraReady) {
      const ok = await requestCamera()
      if (!ok) return
    }
    if (!streamRef.current) return
    if (mediaRecorderRef.current?.state === 'recording') return

    resetEyeContact()
    chunksRef.current = []
    const mr = new MediaRecorder(streamRef.current, {
      mimeType: getSupportedMimeType(),
      videoBitsPerSecond: 500_000,
      audioBitsPerSecond: 128_000,
    } as MediaRecorderOptions)
    mr.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }
    mediaRecorderRef.current = mr
    mr.start(250)
    recordingKindRef.current = 'followup'
    recordingStartRef.current = Date.now()
    setRecordingDuration(0)
    setPhase('followup_recording')
    ttsStopRef.current?.()
    ttsStopRef.current = null
    stopTTS()

    durationTimerRef.current = setInterval(() => {
      setRecordingDuration(Math.floor((Date.now() - recordingStartRef.current) / 1000))
    }, 1000)
  }, [cameraReady, resetEyeContact, requestCamera])

  // ── Stop recording (main or follow-up) ────────────────────────────────────
  const stopRecording = useCallback(async () => {
    if (!mediaRecorderRef.current) return
    if (processingRef.current) return
    if (processingAllRef.current) return
    processingRef.current = true

    try {
      if (durationTimerRef.current) clearInterval(durationTimerRef.current)

      const elapsedSec = (Date.now() - recordingStartRef.current) / 1000
      const duration = Math.max(1, Math.ceil(elapsedSec))
      const gazeTimeline = getGazeTimeline()
      const gazeDerived = getGazeDerived(duration)
      const eyePct = gazeDerived.eyeContactPercent

      const mr = mediaRecorderRef.current
      if (mr.state !== 'recording') return
      try {
        mr.requestData()
      } catch {
        /* ignore */
      }
      mr.stop()
      await new Promise<void>((r) => {
        mr.onstop = () => r()
      })

      const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type ?? 'video/webm' })
      if (blob.size > 24 * 1024 * 1024) {
        setErrorMsg('Recording is too large for transcription. Please keep answers under 90 seconds.')
        setPhase('error')
        return
      }
      if (blob.size === 0) {
        setErrorMsg('No camera data was captured. Record for at least one second, then stop.')
        setPhase('error')
        return
      }

      const q = questions[currentIndex]
      if (!q) return

      const isLast = currentIndex >= questions.length - 1
      const kind = recordingKindRef.current

      const runProcessAll = async () => {
        setPhase('processing')
        setProcessingIndex(0)
        processingAllRef.current = true
        try {
          await processAll()
        } finally {
          processingAllRef.current = false
        }
      }

      if (kind === 'followup') {
        setPhase('processing_decision')
        const pending = pendingFollowUpRef.current
        if (!pending) {
          setPhase('error')
          return
        }

        const fd = new FormData()
        fd.append('video', blob, 'recording.webm')
        const tRes = await fetchWithRetry('/api/transcribe', { method: 'POST', body: fd }, 1, 90000)
        const tData = await readJsonResponse<{ transcript: string }>(tRes)
        const followTranscript = tData.transcript?.trim() ?? ''

        const durTotal = pending.mainDuration + duration
        const mergedGaze = mergeGazeTimelines(pending.mainGaze, gazeTimeline, pending.mainDuration)
        const mergedDerived = computeGazeSessionDerived(mergedGaze, durTotal)
        const mergedTranscript = `${pending.mainTranscript}\n\n---\nInterviewer: ${pending.followUpQuestion}\n\nCandidate: ${followTranscript}`

        slotsRef.current.push({
          blob: pending.mainBlob,
          transcript: mergedTranscript,
          duration: durTotal,
          eyePct: mergedDerived.eyeContactPercent,
          gazeTimeline: mergedGaze,
          gazeTrackingSummary: mergedDerived.gazeTrackingSummary,
          gazeSegments: mergedDerived.gazeSegments,
        })
        pendingFollowUpRef.current = null

        if (isLast) await runProcessAll()
        else setPhase('break')
        return
      }

      // Main answer
      setPhase('processing_decision')
      const fd = new FormData()
      fd.append('video', blob, 'recording.webm')
      const tRes = await fetchWithRetry('/api/transcribe', { method: 'POST', body: fd }, 1, 90000)
      const tData = await readJsonResponse<{ transcript: string }>(tRes)
      const transcript = tData.transcript?.trim() ?? ''

      if (!transcript) {
        slotsRef.current.push({
          blob,
          transcript: '',
          duration,
          eyePct,
          gazeTimeline,
          gazeTrackingSummary: gazeDerived.gazeTrackingSummary,
          gazeSegments: gazeDerived.gazeSegments,
        })
        if (isLast) await runProcessAll()
        else setPhase('break')
        return
      }

      let decision: AnalysisDecisionResult | null = null
      try {
        const dRes = await fetchWithRetry(
          '/api/analyze',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              question: q.text,
              transcript,
              duration,
              modelAnswer: '',
              keyPoints: [],
              eyeContactPercent: eyePct,
              interviewType: q.type,
              questionCategory: q.category,
              firm: q.firm || firm || undefined,
              interactionPhase: 'decision_only',
              interviewMemory: buildMemoryForIndex(currentIndex),
            }),
          },
          1,
          60000
        )
        decision = await readJsonResponse<AnalysisDecisionResult>(dRes)
      } catch {
        decision = null
      }

      const fq = decision?.followUpQuestion?.trim()
      const wantFollowUp =
        !!decision && decision.followUpRecommended && !!fq && !decision.wouldMoveOn

      if (wantFollowUp && fq) {
        pendingFollowUpRef.current = {
          mainTranscript: transcript,
          mainBlob: blob,
          mainDuration: duration,
          mainGaze: gazeTimeline,
          followUpQuestion: fq,
        }
        setFollowUpLine(fq)
        setPhase('followup_prep')
        speakFollowUpAloud(q, fq)
        return
      }

      slotsRef.current.push({
        blob,
        transcript,
        duration,
        eyePct,
        gazeTimeline,
        gazeTrackingSummary: gazeDerived.gazeTrackingSummary,
        gazeSegments: gazeDerived.gazeSegments,
      })

      if (isLast) await runProcessAll()
      else setPhase('break')
    } finally {
      processingRef.current = false
    }
  }, [currentIndex, questions, firm, getGazeDerived, getGazeTimeline]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Break → next question with TTS ────────────────────────────────────────
  const onBreakComplete = useCallback(() => {
    setTimeout(() => {
      const nextIndex = currentIndex + 1
      setCurrentIndex(nextIndex)
      setPrepDone(false)
      setFollowUpLine(null)
      const nextQ = questions[nextIndex]
      if (nextQ) speakQuestionAloud(nextQ, false, nextIndex)
      setPhase('prep')
    }, 0)
  }, [currentIndex, questions]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Process all recordings (uses pre-transcribed slots when available) ───
  const processAll = useCallback(async () => {
    const qs = questions
    const slots = slotsRef.current

    for (let i = 0; i < qs.length; i++) {
      setProcessingIndex(i)
      const slot = slots[i]
      const q = qs[i]
      const blob = slot?.blob
      const eyePct = slot?.eyePct
      const gazeTimeline = slot?.gazeTimeline
      const gazeTrackingSummary = slot?.gazeTrackingSummary
      const gazeSegments = slot?.gazeSegments
      const dur = slot?.duration
      if (!slot?.blob || !q) {
        // If we somehow have a missing blob/question entry, record a failed analysis instead of crashing the loop.
        mockStore.addResponse({
          id: `${Date.now()}_${i}_missing`,
          question: q ?? qs[i] ?? {
            id: `missing_${i}`,
            type: 'IB',
            category: 'Technical',
            difficulty: 'Medium',
            text: 'Recording missing for this question.',
            modelAnswer: '',
            keyPoints: [],
            prepTime: 30,
            answerTime: 120,
          },
          transcript: '',
          analysis: {
            contentScore: 0,
            structureScore: 0,
            communicationScore: 0,
            overallScore: 0,
            strengths: [],
            improvements: ['This answer could not be processed due to a recording error.'],
            fillerWords: {},
            fillerCount: 0,
            wordsPerMinute: 0,
            keyPointsCovered: [],
            keyPointsMissed: q?.keyPoints || [],
            timestampedFeedback: [],
            summary: 'This mock question could not be processed because the recording data was missing.',
            modelComparison: '',
          },
          eyeContactPercent: typeof eyePct === 'number' ? eyePct : 0,
          duration: typeof dur === 'number' && isFinite(dur) ? dur : 0,
          createdAt: new Date().toISOString(),
        })
        continue
      }

      const safeDuration = typeof dur === 'number' && isFinite(dur) ? dur : 0
      const safeEyePct = typeof eyePct === 'number' && isFinite(eyePct) ? eyePct : 0

      try {
        let transcript = slot?.transcript ?? ''

        if (!transcript.trim()) {
          const fd = new FormData()
          fd.append('video', blob, 'recording.webm')
          const tRes = await fetchWithRetry('/api/transcribe', { method: 'POST', body: fd }, 1, 90000)
          const tData = await readJsonResponse<{ transcript: string }>(tRes)
          transcript = tData.transcript
        }

        if (!transcript || !transcript.trim()) {
          const analysis: AnalysisResult = {
            contentScore: 0,
            structureScore: 0,
            communicationScore: 0,
            overallScore: 0,
            strengths: [],
            improvements: ['No audible response was detected. Speak clearly for at least 20-30 seconds and answer in a structured way.'],
            fillerWords: {},
            fillerCount: 0,
            wordsPerMinute: 0,
            keyPointsCovered: [],
            keyPointsMissed: q.keyPoints,
            timestampedFeedback: [],
            summary: 'No speech was detected in this recording, so this answer could not be evaluated.',
            modelComparison: 'A top candidate would provide a clear, structured verbal response that addresses the key points directly.',
          }

          const videoUrl = URL.createObjectURL(blob)
          mockStore.addResponse({
            id: `${Date.now()}_${i}`,
            question: q,
            videoUrl,
            transcript: '',
            analysis,
            eyeContactPercent: safeEyePct,
            duration: safeDuration,
            ...(gazeTimeline?.length ? { gazeTimeline } : {}),
            ...(gazeTrackingSummary ? { gazeTrackingSummary } : {}),
            ...(gazeSegments?.length ? { gazeSegments } : {}),
            createdAt: new Date().toISOString(),
          })
          continue
        }

        const aRes = await fetchWithRetry('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: q.text,
            transcript,
            duration: safeDuration,
            modelAnswer: q.modelAnswer,
            keyPoints: q.keyPoints,
            eyeContactPercent: safeEyePct,
            interviewType: q.type,
            questionCategory: q.category,
            firm: q.firm || firm || undefined,
            interactionPhase: 'full',
            interviewMemory: (() => {
              let s = ''
              for (let j = 0; j < i; j++) {
                const t = slotsRef.current[j]?.transcript
                if (t) s += `Earlier Q${j + 1}: ${t.slice(0, 240)}${t.length > 240 ? '...' : ''}\n`
              }
              return s.trim()
            })(),
          }),
        }, 1, 60000)
        const analysisRaw = await readJsonResponse<unknown>(aRes)
        const analysis = normalizeAnalysisResult(analysisRaw)

        const videoUrl = URL.createObjectURL(blob)
        mockStore.addResponse({
          id: `${Date.now()}_${i}`,
          question: q,
          videoUrl,
          transcript,
          analysis,
          eyeContactPercent: safeEyePct,
          duration: safeDuration,
          ...(gazeTimeline?.length ? { gazeTimeline } : {}),
          ...(gazeTrackingSummary ? { gazeTrackingSummary } : {}),
          ...(gazeSegments?.length ? { gazeSegments } : {}),
          createdAt: new Date().toISOString(),
        })
      } catch {
        mockStore.addResponse({
          id: `${Date.now()}_${i}_err`,
          question: q,
          transcript: '',
          ...(gazeTimeline?.length ? { gazeTimeline } : {}),
          ...(gazeTrackingSummary ? { gazeTrackingSummary } : {}),
          ...(gazeSegments?.length ? { gazeSegments } : {}),
          analysis: {
            contentScore: 0,
            structureScore: 0,
            communicationScore: 0,
            overallScore: 0,
            strengths: [],
            improvements: ['Processing failed for this question. Try again with clearer audio.'],
            fillerWords: {},
            fillerCount: 0,
            wordsPerMinute: 0,
            keyPointsCovered: [],
            keyPointsMissed: q.keyPoints || [],
            timestampedFeedback: [],
            summary: 'This question could not be processed. Check your microphone is working and try speaking more clearly.',
            modelComparison: '',
          },
          eyeContactPercent: typeof eyePct === 'number' ? eyePct : 0,
          duration: typeof dur === 'number' ? dur : 0,
          createdAt: new Date().toISOString(),
        })
      }
    }

    mockStore.persist(authUser?.id ?? null)
    const responses = mockStore.getResponses()
    if (responses[0]) sessionStore.setResponse(responses[0], authUser?.id ?? null)
    router.push(`/mock/results?sessionId=${mockStore.getSession().sessionId}`)
  }, [questions, router, authUser?.id, firm])

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  if (phase === 'loading') return (
    <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-studio">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )

  if (phase === 'error') return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-5 bg-studio px-4 text-center">
      <AlertCircle className="h-12 w-12 text-danger" />
      <p className="text-xl font-bold text-white">Something went wrong</p>
      <p className="text-slate-400">{errorMsg}</p>
      <div className="flex items-center gap-3">
        <button onClick={() => router.push('/mock')} className="rounded-xl bg-primary px-6 py-3 font-bold text-white">Back</button>
        <button
          onClick={async () => {
            setErrorMsg('')
            setPhase('intro')
            await requestCamera()
          }}
          className="rounded-xl border border-white/20 px-6 py-3 font-semibold text-slate-300 hover:text-white"
        >
          Retry Camera
        </button>
      </div>
    </div>
  )

  if (phase === 'intro') return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-6 overflow-y-auto bg-studio px-4 py-8 text-center sm:gap-8">
      <div>
        <p className="mb-2 text-sm font-bold uppercase tracking-widest text-slate-500">Mock Interview</p>
        <h1 className="text-3xl font-black text-white">
          {firm ? `${firm} —` : ''} {type} Interview
        </h1>
        <p className="mt-2 text-slate-400">{questions.length} questions · No mid-session feedback</p>
      </div>
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-5">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-slate-500">Your questions</p>
        <div className="flex flex-col gap-2">
          {questions.map((q, i) => (
            <div key={q.id} className="flex items-start gap-3 text-sm">
              <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-surface text-[10px] font-bold text-slate-500">
                {i + 1}
              </span>
              <span className="line-clamp-2 text-left text-slate-600">{q.text}</span>
            </div>
          ))}
        </div>
      </div>
      <button
        onClick={beginSession}
        className="flex items-center gap-2 rounded-2xl bg-primary px-8 py-4 text-lg font-bold text-white shadow-lg shadow-primary/30 hover:bg-primary-light transition"
      >
        Begin Interview
      </button>
    </div>
  )

  if (phase === 'processing_decision') return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-4 bg-studio px-4 py-8 text-center">
      <Loader2 className="h-12 w-12 animate-spin text-primary" />
      <p className="text-lg font-bold text-white">Listening back…</p>
      <p className="max-w-sm text-sm text-slate-400">Deciding whether to ask a quick follow-up</p>
    </div>
  )

  if (phase === 'processing') return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-6 overflow-y-auto bg-studio px-4 py-8 text-center sm:gap-8">
      <Loader2 className="h-14 w-14 animate-spin text-primary" />
      <div>
        <h2 className="mb-2 text-2xl font-black text-white">Reviewing your answers…</h2>
        <p className="text-slate-400">Working on answer {processingIndex + 1} of {questions.length}</p>
      </div>
      <div className="flex flex-col gap-2 w-full max-w-xs">
        {questions.map((q, i) => (
          <div key={q.id} className={clsx(
            'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition',
            i < processingIndex ? 'text-steel' : i === processingIndex ? 'bg-primary/10 text-primary-light' : 'text-slate-500'
          )}>
            {i < processingIndex
              ? <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
              : i === processingIndex
              ? <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin" />
              : <div className="h-4 w-4 flex-shrink-0 rounded-full border border-slate-700" />}
            Prompt {i + 1}: {q.text.slice(0, 45)}…
          </div>
        ))}
      </div>
    </div>
  )

  if (phase === 'break') return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-6 bg-studio px-4 text-center">
      <CheckCircle2 className="h-16 w-16 text-steel" />
      <div>
        <h2 className="text-2xl font-black text-white">Got it — saved</h2>
        <p className="mt-2 text-slate-400">
          {questions.length - currentIndex - 1} question{questions.length - currentIndex - 1 !== 1 ? 's' : ''} remaining
        </p>
      </div>
      <CountdownTimer
        key={`break-${currentIndex}`}
        duration={5}
        onComplete={onBreakComplete}
        phase="prep"
        label="NEXT IN"
        size={110}
      />
    </div>
  )

  // ── Main: Zoom-call layout ─────────────────────────────────────────────────
  return (
    <div className="flex h-[calc(100dvh-4rem)] max-h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-studio">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-studio-elevated/70 px-2 py-1.5 backdrop-blur-sm sm:px-3 sm:py-2">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-400">
            <span className="hidden sm:inline">Prompt </span>{currentIndex + 1}/{questions.length}
          </span>
          {voiceWarning && (
            <span className="rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[10px] font-semibold text-warning">
              {voiceWarning}
            </span>
          )}
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            {(phase === 'prep' ||
              phase === 'recording' ||
              phase === 'followup_prep' ||
              phase === 'followup_recording') && (
              <button
                onClick={stopInterview}
                className="rounded-full border border-danger/50 bg-danger/20 px-2.5 py-1 sm:px-3 text-xs font-bold text-danger hover:bg-danger/30"
              >
                Stop Interview
              </button>
            )}
            {(phase === 'recording' || phase === 'followup_recording') && (
              <span className="flex items-center gap-1.5 rounded-full bg-danger/20 px-3 py-1 text-xs font-bold text-danger">
                <span className="h-1.5 w-1.5 rounded-full bg-danger animate-pulse" />
                {String(Math.floor(recordingDuration / 60)).padStart(2, '0')}:
                {String(recordingDuration % 60).padStart(2, '0')}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Video grid */}
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 p-1.5 sm:gap-2 sm:p-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:p-3">
        {/* AI panel */}
        <div className="relative overflow-hidden rounded-xl border border-white/8 bg-slate-900/50 h-28 shrink-0 sm:h-36 lg:h-auto lg:min-h-0 lg:flex-1">
          <AIInterviewer
            speaking={aiSpeaking}
            listening={phase === 'recording' || phase === 'followup_recording'}
            idle={phase !== 'recording' && phase !== 'followup_recording' && !aiSpeaking}
            firm={firm}
            agentName={agent?.name}
          />
          {(phase === 'prep' ||
            phase === 'recording' ||
            phase === 'followup_prep' ||
            phase === 'followup_recording') &&
            currentQuestion && (
            <div className={clsx(
              'absolute bottom-0 left-0 right-0 overflow-y-auto bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3 sm:p-4 hidden lg:block',
              currentQuestion.dealBrief ? 'max-h-[70%]' : 'max-h-[45%]'
            )}>
              {aiSpeaking && (
                <div className="mb-1.5 flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-primary-light animate-pulse" />
                  <span className="text-xs font-medium text-primary-light">Speaking…</span>
                </div>
              )}
              {(phase === 'followup_prep' || phase === 'followup_recording') && followUpLine ? (
                <p className="text-sm font-medium leading-snug text-white line-clamp-5 sm:line-clamp-4">
                  <span className="mb-1 block text-[10px] font-bold uppercase tracking-widest text-steel-light">
                    Follow-up
                  </span>
                  {followUpLine}
                </p>
              ) : (
                <p className="text-sm font-medium leading-snug text-white line-clamp-4 sm:line-clamp-3">
                  {currentQuestion.text}
                </p>
              )}
              {currentQuestion.dealBrief && phase === 'prep' && (
                <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3 backdrop-blur-sm">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">Deal Brief</p>
                  <div className="space-y-1.5 text-sm text-slate-300">
                    <p><span className="text-slate-500">Target:</span> {currentQuestion.dealBrief.target}</p>
                    <p><span className="text-slate-500">Acquirer:</span> {currentQuestion.dealBrief.acquirer}</p>
                    <p><span className="text-slate-500">Size:</span> {currentQuestion.dealBrief.dealSize}</p>
                    <p><span className="text-slate-500">Sector:</span> {currentQuestion.dealBrief.sector}</p>
                    <p><span className="text-slate-500">Structure:</span> {currentQuestion.dealBrief.structure}</p>
                    <p><span className="text-slate-500">Multiples:</span> {currentQuestion.dealBrief.multiplesPaid}</p>
                  </div>
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <p className="mb-1.5 text-xs font-semibold text-slate-400">Key facts</p>
                    <ul className="space-y-1">
                      {currentQuestion.dealBrief.keyFacts.map((f, i) => (
                        <li key={i} className="flex gap-2 text-xs text-slate-400">
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-slate-600" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
          <div className="absolute top-3 left-3 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-sm">
            Interviewer
          </div>
        </div>

        {/* Deal brief — mobile only, shown during prep */}
        {currentQuestion?.dealBrief && phase === 'prep' && (
          <div className="shrink-0 max-h-48 overflow-y-auto rounded-lg border border-white/10 bg-white/5 p-3 lg:hidden">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">Deal Brief</p>
            <div className="space-y-1 text-xs text-slate-300">
              <p><span className="text-slate-500">Target:</span> {currentQuestion.dealBrief.target}</p>
              <p><span className="text-slate-500">Acquirer:</span> {currentQuestion.dealBrief.acquirer}</p>
              <p><span className="text-slate-500">Size:</span> {currentQuestion.dealBrief.dealSize}</p>
              <p><span className="text-slate-500">Sector:</span> {currentQuestion.dealBrief.sector}</p>
              <p><span className="text-slate-500">Multiples:</span> {currentQuestion.dealBrief.multiplesPaid}</p>
            </div>
            <div className="mt-2 border-t border-white/10 pt-2">
              <p className="mb-1 text-[10px] font-semibold text-slate-400">Key facts</p>
              <ul className="space-y-0.5">
                {currentQuestion.dealBrief.keyFacts.map((f, i) => (
                  <li key={i} className="flex gap-1.5 text-[10px] text-slate-400">
                    <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-slate-600" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {/* Mobile question bar — visible below lg only */}
        {(phase === 'prep' || phase === 'recording' || phase === 'followup_prep' || phase === 'followup_recording') && currentQuestion && (
          <div className="shrink-0 rounded-lg bg-slate-900/60 px-3 py-2 lg:hidden">
            <p className="text-xs leading-snug text-white/80 line-clamp-2">
              {(phase === 'followup_prep' || phase === 'followup_recording') && followUpLine
                ? followUpLine
                : currentQuestion.text}
            </p>
          </div>
        )}

        {/* User camera panel */}
        <div className={clsx(
          'relative min-h-0 flex-1 overflow-hidden rounded-xl lg:rounded-2xl transition-all duration-200',
          showEyePrompt
            ? 'border-2 border-warning shadow-[0_0_30px_rgba(245,158,11,0.35)]'
            : 'border border-white/10'
        )}>
          <video ref={videoRef} className="mirrored h-full w-full object-cover bg-slate-900" muted playsInline autoPlay />
          {!cameraReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900">
              <Loader2 className="mb-3 h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-slate-400">Requesting camera…</p>
            </div>
          )}

          {showEyePrompt && (
            <div className="absolute inset-x-0 bottom-0 max-h-[50%] lg:max-h-[40%] pointer-events-none flex flex-col items-center justify-end pb-10">
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="relative flex items-center gap-3 rounded-2xl border border-warning/60 bg-black/85 px-5 py-3 backdrop-blur-sm animate-fade-in">
                <Eye className="h-5 w-5 flex-shrink-0 text-warning animate-pulse" />
                <div>
                  <p className="text-sm font-black text-white leading-tight">Look at the camera lens</p>
                  <p className="text-xs text-warning/80">Not the screen — aim for the dot above your display</p>
                </div>
              </div>
            </div>
          )}

          {(phase === 'recording' || phase === 'followup_recording') && (
            <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1.5 rounded-full bg-danger/90 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              {phase === 'followup_recording' ? 'FOLLOW-UP' : 'REC'}
            </div>
          )}
          {(phase === 'prep' ||
            phase === 'recording' ||
            phase === 'followup_prep' ||
            phase === 'followup_recording') &&
            modelsLoaded && (
            <div
              className={clsx(
                'absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold backdrop-blur-sm',
                liveAttentionLabel === 'on_camera' && 'bg-steel/85 text-white',
                liveAttentionLabel === 'off_camera' && 'bg-warning/90 text-foreground',
                liveAttentionLabel === 'drifting' && 'border border-white/20 bg-white/15 text-slate-100',
                liveAttentionLabel === 'uncertain' && 'border border-white/15 bg-black/50 text-slate-400'
              )}
              title={
                trackingQuality === 'weak'
                  ? 'Tracking is shaky — score is approximate'
                  : trackingQuality === 'moderate'
                    ? 'Moderate tracking quality'
                    : 'Strong face lock'
              }
            >
              <Eye className="h-3 w-3" />
              {liveAttentionLabel === 'uncertain' && trackingQuality !== 'unavailable' ? '—' : `${eyeContactPercent}%`}
            </div>
          )}
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-sm">
            You
          </div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="flex shrink-0 flex-col items-center gap-1.5 border-t border-white/8 bg-[#0b0f18]/80 px-3 py-2 backdrop-blur-md sm:gap-2 sm:px-6 sm:py-3">
        <div className="flex w-full max-w-2xl items-center justify-center">
          {phase === 'prep' && currentQuestion && (
            <div className="flex flex-col items-center gap-1.5 sm:gap-2">
              <div className="scale-[0.8] sm:scale-100 origin-center">
                <CountdownTimer
                  key={`prep-${currentIndex}`}
                  duration={currentQuestion.prepTime}
                  onComplete={() => setTimeout(() => { setPrepDone(true); startRecording() }, 0)}
                  phase="prep"
                  label="PREPARE"
                  paused={prepDone}
                  size={96}
                />
              </div>
              <button
                onClick={() => { setPrepDone(true); startRecording() }}
                className="rounded-lg border border-white/10 px-4 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-white/30 hover:text-white sm:px-5 sm:py-2"
              >
                Start answering now
              </button>
            </div>
          )}

          {phase === 'followup_prep' && currentQuestion && (
            <div className="flex flex-col items-center gap-1.5 sm:gap-2">
              <div className="scale-[0.8] sm:scale-100 origin-center">
                <CountdownTimer
                  key={`fuprep-${currentIndex}`}
                  duration={10}
                  onComplete={() => setTimeout(() => { setFollowUpPrepDone(true); startFollowUpRecording() }, 0)}
                  phase="prep"
                  label="PREP"
                  paused={followUpPrepDone}
                  size={96}
                />
              </div>
              <button
                onClick={() => { setFollowUpPrepDone(true); startFollowUpRecording() }}
                className="rounded-lg border border-white/10 px-4 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-white/30 hover:text-white sm:px-5 sm:py-2"
              >
                Answer follow-up now
              </button>
            </div>
          )}

          {(phase === 'recording' || phase === 'followup_recording') && currentQuestion && (
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
              <div className="scale-[0.8] sm:scale-100 origin-center">
                <CountdownTimer
                  key={`answer-${currentIndex}-${phase}`}
                  duration={
                    phase === 'followup_recording'
                      ? Math.min(60, currentQuestion.answerTime)
                      : currentQuestion.answerTime
                  }
                  onComplete={() => setTimeout(() => stopRecording(), 0)}
                  phase="recording"
                  label={phase === 'followup_recording' ? 'FOLLOW-UP' : 'ANSWER'}
                  size={96}
                />
              </div>
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 rounded-xl bg-danger px-4 py-2 text-xs font-bold text-white transition hover:bg-red-400 sm:px-5 sm:text-sm sm:py-2.5"
              >
                <Square className="h-3.5 w-3.5 fill-white" />
                {phase === 'followup_recording'
                  ? 'Submit follow-up'
                  : currentIndex < questions.length - 1
                    ? 'Record answer and continue'
                    : 'Finish interview'}
              </button>
            </div>
          )}
        </div>

        {(phase === 'prep' ||
          phase === 'recording' ||
          phase === 'followup_prep' ||
          phase === 'followup_recording') && (
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <button
              onClick={toggleMic}
              className={clsx(
                'flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition sm:px-4 sm:py-2 sm:text-sm',
                micMuted
                  ? 'border-danger/50 bg-danger/10 text-danger'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20'
              )}
            >
              {micMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {micMuted ? 'Unmute' : 'Mute'}
            </button>

            <div className={clsx(
              'flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition sm:px-4 sm:py-2 sm:text-sm',
              !modelsLoaded
                ? 'border-white/5 text-slate-500'
                : liveAttentionLabel === 'on_camera'
                ? 'border-white/10 bg-transparent text-slate-400'
                : liveAttentionLabel === 'uncertain'
                ? 'border-white/10 bg-white/5 text-slate-500'
                : liveAttentionLabel === 'drifting'
                ? 'border-white/15 bg-white/5 text-slate-400'
                : 'border-warning/30 bg-warning/10 text-warning'
            )}>
              {!modelsLoaded ? (
                <><EyeOff className="h-4 w-4" /><span className="text-xs">{eyeLoadError ? 'Eye tracking unavailable' : 'Loading…'}</span></>
              ) : (
                <>
                  {liveAttentionLabel === 'on_camera' ? (
                    <span className="h-2 w-2 rounded-full bg-steel" />
                  ) : liveAttentionLabel === 'uncertain' ? (
                    <span className="h-2 w-2 rounded-full bg-slate-500/80" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                  <span className="text-xs">
                    {liveAttentionLabel === 'on_camera'
                      ? `${eyeContactPercent}% · On lens`
                      : liveAttentionLabel === 'uncertain'
                        ? 'Finding your face…'
                        : liveAttentionLabel === 'drifting'
                          ? 'Settling…'
                          : 'Eyes on camera lens'}
                  </span>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function MockSessionWrapper() {
  return (
    <Suspense fallback={
      <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-studio">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <MockSession />
    </Suspense>
  )
}
