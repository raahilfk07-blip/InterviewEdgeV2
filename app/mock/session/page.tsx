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
import { buildMockInterviewUtterance, questionVoiceAgent } from '@/lib/interviewer-utterance'
import { resetInterviewerSessionIdentity } from '@/lib/interviewer-session'
import { mockStore } from '@/lib/mock-store'
import { sessionStore } from '@/lib/session-store'
import { fetchWithRetry } from '@/lib/api-client'
import type { Question, AnalysisResult, GazeSample } from '@/lib/types'

type Phase = 'loading' | 'intro' | 'prep' | 'recording' | 'break' | 'processing' | 'error'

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
  const [showEyePrompt, setShowEyePrompt] = useState(false)
  const [aiSpeaking, setAiSpeaking] = useState(false)
  const [voiceWarning, setVoiceWarning] = useState('')

  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const blobsRef = useRef<Blob[]>([])
  const eyeDataRef = useRef<number[]>([])
  const gazeTimelinesRef = useRef<GazeSample[][]>([])
  const durationsRef = useRef<number[]>([])
  const durationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const recordingStartRef = useRef(0)
  const cameraStartedRef = useRef(false)
  const notLookingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const ttsStopRef = useRef<(() => void) | null>(null)
  const processingRef = useRef(false)

  const isRecording = phase === 'recording'
  const isEyeTrackingActive = phase === 'prep' || phase === 'recording'
  const { modelsLoaded, loadError: eyeLoadError, isLooking, eyeContactPercent, reset: resetEyeContact, getPercent, getGazeTimeline } =
    useEyeContact(videoRef, isEyeTrackingActive)

  const currentQuestion = questions[currentIndex]
  const agent = currentQuestion ? questionVoiceAgent(currentQuestion) : null

  useEffect(() => {
    preloadVoices()
  }, [])

  useEffect(() => {
    resetInterviewerSessionIdentity()
  }, [])

  // ── Eye contact prompt (prep + recording)
  useEffect(() => {
    if (!isEyeTrackingActive || !modelsLoaded) {
      if (notLookingTimerRef.current) clearTimeout(notLookingTimerRef.current)
      setShowEyePrompt(false)
      return
    }
    if (isLooking) {
      if (notLookingTimerRef.current) clearTimeout(notLookingTimerRef.current)
      notLookingTimerRef.current = null
      setShowEyePrompt(false)
    } else {
      if (!notLookingTimerRef.current) {
        notLookingTimerRef.current = setTimeout(() => setShowEyePrompt(true), 1000)
      }
    }
    return () => { if (notLookingTimerRef.current) clearTimeout(notLookingTimerRef.current) }
  }, [isLooking, isEyeTrackingActive, modelsLoaded])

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
    recordingStartRef.current = Date.now()
    setRecordingDuration(0)
    setPhase('recording')
    stopTTS()

    durationTimerRef.current = setInterval(() => {
      setRecordingDuration(Math.floor((Date.now() - recordingStartRef.current) / 1000))
    }, 1000)
  }, [cameraReady, resetEyeContact, requestCamera])

  // ── Stop recording ────────────────────────────────────────────────────────
  const stopRecording = useCallback(async () => {
    if (!mediaRecorderRef.current) return
    if (processingRef.current) return
    processingRef.current = true

    try {
    if (durationTimerRef.current) clearInterval(durationTimerRef.current)

    const elapsedSec = (Date.now() - recordingStartRef.current) / 1000
    const duration = Math.max(1, Math.ceil(elapsedSec))
    const eyePct = getPercent()

    const mr = mediaRecorderRef.current
    if (mr.state === 'recording') {
      try {
        mr.requestData()
      } catch {
        /* ignore */
      }
    }
    mr.stop()
    await new Promise<void>((r) => { mr.onstop = () => r() })

    const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type ?? 'video/webm' })
    blobsRef.current.push(blob)
    eyeDataRef.current.push(eyePct)
    gazeTimelinesRef.current.push(getGazeTimeline())
    durationsRef.current.push(duration)

    const isLast = currentIndex >= questions.length - 1
    if (isLast) {
      setPhase('processing')
      setProcessingIndex(0)
      processAll()
    } else {
      setPhase('break')
    }
    } finally {
      processingRef.current = false
    }
  }, [currentIndex, questions.length, getPercent, getGazeTimeline]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Break → next question with TTS ────────────────────────────────────────
  const onBreakComplete = useCallback(() => {
    setTimeout(() => {
      const nextIndex = currentIndex + 1
      setCurrentIndex(nextIndex)
      setPrepDone(false)
      const nextQ = questions[nextIndex]
      if (nextQ) speakQuestionAloud(nextQ, false, nextIndex)
      setPhase('prep')
    }, 0)
  }, [currentIndex, questions]) // eslint-disable-line react-hooks/exhaustive-deps

  // ── Process all recordings ────────────────────────────────────────────────
  const processAll = useCallback(async () => {
    const qs = questions
    const blobs = blobsRef.current
    const eyes = eyeDataRef.current
    const gazeTimelines = gazeTimelinesRef.current
    const durations = durationsRef.current

    for (let i = 0; i < qs.length; i++) {
      setProcessingIndex(i)
      const blob = blobs[i]
      const q = qs[i]
      const eyePct = eyes[i]
      const gazeTimeline = gazeTimelines[i]
      const dur = durations[i]

      try {
        const fd = new FormData()
        fd.append('video', blob, 'recording.webm')
        const tRes = await fetchWithRetry('/api/transcribe', { method: 'POST', body: fd }, 1, 90000)
        const tData = await tRes.json()
        if (!tRes.ok || tData.error) throw new Error(tData.error || 'Transcription failed')
        const transcript: string = tData.transcript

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
            eyeContactPercent: eyePct,
            duration: dur,
            ...(gazeTimeline?.length ? { gazeTimeline } : {}),
            createdAt: new Date().toISOString(),
          })
          continue
        }

        const aRes = await fetchWithRetry('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: q.text, transcript, duration: dur,
            modelAnswer: q.modelAnswer, keyPoints: q.keyPoints, eyeContactPercent: eyePct,
            interviewType: q.type,
            questionCategory: q.category,
            firm: q.firm || firm || undefined,
          }),
        }, 1, 60000)
        const aData = await aRes.json()
        if (!aRes.ok || aData.error) throw new Error(aData.error || 'Analysis failed')
        const analysis: AnalysisResult = aData

        const videoUrl = URL.createObjectURL(blob)
        mockStore.addResponse({
          id: `${Date.now()}_${i}`,
          question: q,
          videoUrl,
          transcript,
          analysis,
          eyeContactPercent: eyePct,
          duration: dur,
          ...(gazeTimeline?.length ? { gazeTimeline } : {}),
          createdAt: new Date().toISOString(),
        })
      } catch {
        mockStore.addResponse({
          id: `${Date.now()}_${i}_err`,
          question: q,
          transcript: '',
          ...(gazeTimeline?.length ? { gazeTimeline } : {}),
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
          eyeContactPercent: eyes[i] ?? 0,
          duration: dur ?? 0,
          createdAt: new Date().toISOString(),
        })
      }
    }

    mockStore.persist()
    const responses = mockStore.getResponses()
    if (responses[0]) sessionStore.setResponse(responses[0])
    router.push(`/mock/results?sessionId=${mockStore.getSession().sessionId}`)
  }, [questions, router])

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  if (phase === 'loading') return (
    <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-[#07090f]">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
    </div>
  )

  if (phase === 'error') return (
    <div className="flex h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-5 bg-[#07090f] px-4 text-center">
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
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-6 overflow-y-auto bg-[#07090f] px-4 py-8 text-center sm:gap-8">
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

  if (phase === 'processing') return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-6 overflow-y-auto bg-[#07090f] px-4 py-8 text-center sm:gap-8">
      <Loader2 className="h-14 w-14 animate-spin text-primary" />
      <div>
        <h2 className="mb-2 text-2xl font-black text-white">Reviewing your answers…</h2>
        <p className="text-slate-400">Working on answer {processingIndex + 1} of {questions.length}</p>
      </div>
      <div className="flex flex-col gap-2 w-full max-w-xs">
        {questions.map((q, i) => (
          <div key={q.id} className={clsx(
            'flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition',
            i < processingIndex ? 'text-success' : i === processingIndex ? 'bg-primary/10 text-primary-light' : 'text-slate-500'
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
    <div className="flex h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-6 bg-[#07090f] px-4 text-center">
      <CheckCircle2 className="h-16 w-16 text-success" />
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
    <div className="flex h-[calc(100dvh-4rem)] max-h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-[#07090f]">
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-[#0b0f18]/70 px-3 py-2 backdrop-blur-sm sm:px-6 sm:py-2.5">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-slate-400">
            Prompt {currentIndex + 1} of {questions.length}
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
            {(phase === 'prep' || phase === 'recording') && (
              <button
                onClick={stopInterview}
                className="rounded-full border border-danger/50 bg-danger/20 px-3 py-1 text-xs font-bold text-danger hover:bg-danger/30"
              >
                Stop Interview
              </button>
            )}
            {phase === 'recording' && (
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
      <div className="grid min-h-0 flex-1 grid-rows-2 gap-2 p-2 sm:gap-3 sm:p-3 lg:grid-cols-2 lg:grid-rows-1">
        {/* AI panel */}
        <div className="relative min-h-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/50">
          <AIInterviewer
            speaking={aiSpeaking}
            listening={phase === 'recording'}
            idle={phase !== 'recording' && !aiSpeaking}
            firm={firm}
            agentName={agent?.name}
          />
          {(phase === 'prep' || phase === 'recording') && currentQuestion && (
            <div className="absolute bottom-0 left-0 right-0 max-h-[45%] overflow-y-auto bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3 sm:p-4">
              {aiSpeaking && (
                <div className="mb-1.5 flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-primary-light animate-pulse" />
                  <span className="text-xs font-medium text-primary-light">Speaking…</span>
                </div>
              )}
              <p className="text-sm font-medium leading-snug text-white line-clamp-4 sm:line-clamp-3">
                {currentQuestion.text}
              </p>
            </div>
          )}
          <div className="absolute top-3 left-3 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-sm">
            Interviewer
          </div>
        </div>

        {/* User camera panel */}
        <div className={clsx(
          'relative min-h-0 overflow-hidden rounded-2xl transition-all duration-200',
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
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-end pb-10">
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

          {phase === 'recording' && (
            <div className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-danger/90 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              REC
            </div>
          )}
          {(phase === 'prep' || phase === 'recording') && modelsLoaded && (
            <div className={clsx(
              'absolute top-3 right-3 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold backdrop-blur-sm',
              isLooking ? 'bg-success/80 text-white' : 'bg-warning/90 text-black'
            )}>
              <Eye className="h-3 w-3" />
              {eyeContactPercent}%
            </div>
          )}
          <div className="absolute bottom-3 left-3 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-sm">
            You
          </div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="flex shrink-0 flex-col items-center gap-2 border-t border-white/5 px-3 py-2 sm:gap-3 sm:px-6 sm:py-3">
        <div className="flex w-full max-w-2xl items-center justify-center">
          {phase === 'prep' && currentQuestion && (
            <div className="flex flex-col items-center gap-1.5 sm:gap-2">
              <CountdownTimer
                key={`prep-${currentIndex}`}
                duration={currentQuestion.prepTime}
                onComplete={() => setTimeout(() => { setPrepDone(true); startRecording() }, 0)}
                phase="prep"
                label="PREPARE"
                paused={prepDone}
                size={96}
              />
              <button
                onClick={() => { setPrepDone(true); startRecording() }}
                className="rounded-lg border border-white/10 px-4 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-white/30 hover:text-white sm:px-5 sm:py-2"
              >
                Start answering now
              </button>
            </div>
          )}

          {phase === 'recording' && currentQuestion && (
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
              <CountdownTimer
                key={`answer-${currentIndex}`}
                duration={currentQuestion.answerTime}
                onComplete={() => setTimeout(() => stopRecording(), 0)}
                phase="recording"
                label="ANSWER"
                size={96}
              />
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 rounded-xl bg-danger px-5 py-2 text-center text-sm font-bold text-white transition hover:bg-red-400 sm:px-6 sm:py-2.5"
              >
                <Square className="h-3.5 w-3.5 fill-white" />
                {currentIndex < questions.length - 1 ? 'Record answer and continue' : 'Finish interview'}
              </button>
            </div>
          )}
        </div>

        {(phase === 'prep' || phase === 'recording') && (
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <button
              onClick={toggleMic}
              className={clsx(
                'flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition',
                micMuted
                  ? 'border-danger/50 bg-danger/10 text-danger'
                  : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20'
              )}
            >
              {micMuted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
              {micMuted ? 'Unmute' : 'Mute'}
            </button>

            <div className={clsx(
              'flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition',
              !modelsLoaded
                ? 'border-white/5 text-slate-500'
                : isLooking
                ? 'border-white/10 bg-transparent text-slate-500'
                : 'border-warning/30 bg-warning/10 text-warning'
            )}>
              {!modelsLoaded ? (
                <><EyeOff className="h-4 w-4" /><span className="text-xs">{eyeLoadError ? 'Eye tracking unavailable' : 'Loading…'}</span></>
              ) : (
                <>
                  {isLooking
                    ? <span className="h-2 w-2 rounded-full bg-success" />
                    : <Eye className="h-4 w-4" />}
                  <span className="text-xs">{isLooking ? `${eyeContactPercent}%` : 'Eyes on camera lens'}</span>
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
      <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-[#07090f]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    }>
      <MockSession />
    </Suspense>
  )
}
