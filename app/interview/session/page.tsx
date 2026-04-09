'use client'

import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff, Mic, MicOff, Square, AlertCircle, Loader2, CheckCircle2, Volume2 } from 'lucide-react'
import clsx from 'clsx'
import { CountdownTimer } from '@/components/CountdownTimer'
import { useEyeContact } from '@/hooks/useEyeContact'
import { getQuestion, getRandomQuestion } from '@/lib/questions'
import { getCVQuestion } from '@/lib/cv-questions-store'
import { speak, preloadVoices, stop as stopTTS } from '@/lib/tts'
import { AIInterviewer } from '@/components/AIInterviewer'
import { getInterviewerVoiceIdForSession } from '@/lib/interviewer-voice'
import { buildLiveInterviewUtterance, questionVoiceAgent } from '@/lib/interviewer-utterance'
import { resetInterviewerSessionIdentity } from '@/lib/interviewer-session'
import { sessionStore } from '@/lib/session-store'
import { fetchWithRetry, readJsonResponse } from '@/lib/api-client'
import { useUser } from '@/hooks/useUser'
import type { Question, AnalysisResult } from '@/lib/types'
import { normalizeAnalysisResult } from '@/lib/format-analysis'

type Phase = 'loading' | 'idle' | 'prep' | 'recording' | 'processing' | 'error'
type ProcessingStep = 'uploading' | 'transcribing' | 'analysing' | 'done'

function getSupportedMimeType(): string {
  const types = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
    'video/mp4',
  ]
  return types.find((t) => MediaRecorder.isTypeSupported(t)) ?? ''
}

// ── TTS helper ───────────────────────────────────────────────────────────────
function speakText(
  text: string,
  voiceId?: string,
  onEnd?: () => void,
  onError?: (error: string) => void
): () => void {
  return speak({ text, voiceId, preferProvider: false, onEnd, onError })
}

function SessionPage() {
  const router = useRouter()
  const params = useSearchParams()
  const { user: authUser, loading: authLoading } = useUser()

  const [phase, setPhase] = useState<Phase>('loading')
  const [showEyePrompt, setShowEyePrompt] = useState(false)
  const notLookingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [question, setQuestion] = useState<Question | null>(null)
  const [processingStep, setProcessingStep] = useState<ProcessingStep>('uploading')
  const [processingLong, setProcessingLong] = useState(false)
  const [partialScores, setPartialScores] = useState<{ contentScore: number; structureScore: number; communicationScore: number; overallScore: number } | null>(null)
  const [partialJudgement, setPartialJudgement] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string>('')
  const [recordingDuration, setRecordingDuration] = useState(0)
  const [cameraReady, setCameraReady] = useState(false)
  const [micMuted, setMicMuted] = useState(false)
  const [prepDone, setPrepDone] = useState(false)
  const [aiSpeaking, setAiSpeaking] = useState(false)
  const [ttsComplete, setTtsComplete] = useState(false)
  const [voiceWarning, setVoiceWarning] = useState('')

  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const durationTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const recordingStartRef = useRef<number>(0)
  const ttsStopRef = useRef<(() => void) | null>(null)  // kept for cleanup
  const processingRef = useRef(false)

  const isRecording = phase === 'recording'
  /** Track gaze during prep too so the badge and bottom status reflect reality before you hit Record. */
  const isEyeTrackingActive = phase === 'prep' || phase === 'recording'
  const agent = question ? questionVoiceAgent(question) : null

  const {
    modelsLoaded,
    loadError: eyeLoadError,
    liveAttentionLabel,
    trackingQuality,
    eyeContactPercent,
    reset,
    getGazeDerived,
    getGazeTimeline,
  } = useEyeContact(videoRef, isEyeTrackingActive, { calibrationActive: phase === 'prep' })

  // Preload TTS voices early so they're ready when prep phase starts
  useEffect(() => {
    preloadVoices()
  }, [])

  // New interview run → fresh 50/50 gender + random display name for the AI interviewer
  useEffect(() => {
    resetInterviewerSessionIdentity()
  }, [])

  // ── Eye prompt: only after latched off-camera (not uncertain/drifting) — avoids nagging on weak tracking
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

    return () => {
      if (notLookingTimerRef.current) clearTimeout(notLookingTimerRef.current)
    }
  }, [liveAttentionLabel, isEyeTrackingActive, modelsLoaded])

  // ── Load question ──────────────────────────────────────────────────────────
  useEffect(() => {
    const qId = params.get('questionId')
    const type = params.get('type') as Parameters<typeof getRandomQuestion>[0]
    const rawCategory = params.get('category')

    const cat =
      rawCategory && rawCategory !== 'Any'
        ? (rawCategory as Parameters<typeof getRandomQuestion>[1])
        : undefined
    let q = qId ? getQuestion(qId) : getRandomQuestion(type ?? undefined, cat)
    if (!q && qId) {
      q = getCVQuestion(qId, authUser?.id ?? null) ?? undefined
    }

    if (!q) {
      setErrorMsg('Could not find a question. Please go back and try again.')
      setPhase('error')
      return
    }

    setQuestion(q)
    setPhase('idle')
  }, [params, authUser?.id])

  // ── Request camera ─────────────────────────────────────────────────────────
  const requestCamera = useCallback(async (): Promise<boolean> => {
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

  function stopInterview() {
    const confirmed = window.confirm('Stop this interview and return to setup? Your current recording will be discarded.')
    if (!confirmed) return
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
    router.push('/interview')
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

  const cameraRequestedRef = useRef(false)
  useEffect(() => {
    if (!question || cameraRequestedRef.current) return
    cameraRequestedRef.current = true
    requestCamera()
  }, [question, requestCamera])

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

  // ── Mute / unmute mic ──────────────────────────────────────────────────────
  function toggleMic() {
    streamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !t.enabled
    })
    setMicMuted((m) => !m)
  }

  // ── Start prep — AI speaks the question ───────────────────────────────────
  async function startPrep() {
    if (!question) return
    if (!streamRef.current || streamRef.current.getVideoTracks().every((t) => t.readyState !== 'live')) {
      const ok = await requestCamera()
      if (!ok) return
    }
    setPhase('prep')
    setPrepDone(false)
    setTtsComplete(false)
    setAiSpeaking(true)

    const intro = buildLiveInterviewUtterance(question, questionVoiceAgent(question))
    const voiceId = getInterviewerVoiceIdForSession()
    ttsStopRef.current = speakText(
      intro,
      voiceId,
      () => {
        setAiSpeaking(false)
        setTtsComplete(true)
      },
      (err) => {
        if (err.toLowerCase().includes('fallback')) {
          setVoiceWarning('Using browser voice fallback.')
          return
        }
        setAiSpeaking(false)
      }
    )
    // also wire into the module-level stop so cleanup always works
  }

  // ── Prep complete → begin recording ───────────────────────────────────────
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

    reset() // reset eye contact counters for this new recording

    chunksRef.current = []
    const mimeType = getSupportedMimeType()
    const mr = new MediaRecorder(streamRef.current, {
      mimeType,
      videoBitsPerSecond: 500_000,
      audioBitsPerSecond: 128_000,
    } as MediaRecorderOptions)

    mr.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    mediaRecorderRef.current = mr
    // Short timeslice so the first chunk arrives well before 1s — avoids empty chunks if user stops early
    mr.start(250)
    recordingStartRef.current = Date.now()
    setPhase('recording')
    setRecordingDuration(0)
    ttsStopRef.current?.()
    ttsStopRef.current = null
    stopTTS()

    durationTimerRef.current = setInterval(() => {
      setRecordingDuration(Math.floor((Date.now() - recordingStartRef.current) / 1000))
    }, 1000)
  }, [cameraReady, reset, requestCamera])

  const handlePrepComplete = useCallback(() => {
    setTimeout(() => {
      setPrepDone(true)
      startRecording()
    }, 0)
  }, [startRecording])

  // ── Stop recording → process ───────────────────────────────────────────────
  const stopAndProcess = useCallback(async () => {
    if (!mediaRecorderRef.current || !question) return
    if (processingRef.current) return
    processingRef.current = true

    try {
    if (durationTimerRef.current) clearInterval(durationTimerRef.current)
    const elapsedSec = (Date.now() - recordingStartRef.current) / 1000
    // Never send 0s — breaks WPM and analyse prompts; sub-second answers still count as 1s minimum
    const duration = Math.max(1, Math.ceil(elapsedSec))
    // Use ref-based percent to avoid stale closure
    const gazeDerived = getGazeDerived(duration)
    const finalEyeContactPercent = gazeDerived.eyeContactPercent
    const gazeTimeline = getGazeTimeline()

    setPhase('processing')
    setProcessingStep('uploading')
    setProcessingLong(false)
    setPartialScores(null)
    setPartialJudgement(null)
    const longTimer = setTimeout(() => setProcessingLong(true), 15000)

    const mr = mediaRecorderRef.current
    if (mr.state === 'recording') {
      try {
        mr.requestData()
      } catch {
        /* ignore */
      }
    }
    mr.stop()
    await new Promise<void>((resolve) => {
      mr.onstop = () => resolve()
    })

    const blob = new Blob(chunksRef.current, { type: chunksRef.current[0]?.type ?? 'video/webm' })

    // Whisper file size guard (25MB limit)
    if (blob.size > 24 * 1024 * 1024) {
      clearTimeout(longTimer)
      setErrorMsg('Recording is too large for transcription. Please keep answers under 90 seconds.')
      setPhase('error')
      return
    }

    if (blob.size === 0) {
      clearTimeout(longTimer)
      setErrorMsg('No camera data was captured. Record for at least one second, then stop.')
      setPhase('error')
      return
    }

    sessionStore.setVideoBlob(blob)
    const videoUrl = URL.createObjectURL(blob)
    const responseId = typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`

    // Upload to R2 in background — non-blocking, parallel with transcription (requires sign-in + R2 CORS)
    let videoKey: string | undefined
    const uploadPromise = (async () => {
      try {
        const res = await fetchWithRetry(
          '/api/upload-video',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ responseId, contentType: blob.type }),
            credentials: 'same-origin',
          },
          1,
          45_000
        )
        // Not signed in — skip R2 quietly (401 is expected, not an error)
        if (res.status === 401) return
        const { uploadUrl, videoKey: key } = await readJsonResponse<{ uploadUrl: string; videoKey: string }>(res)
        const putRes = await fetch(uploadUrl, {
          method: 'PUT',
          body: blob,
          headers: { 'Content-Type': blob.type || 'video/webm' },
        })
        if (!putRes.ok) {
          const hint = putRes.status === 0 ? 'network/CORS' : await putRes.text().catch(() => '')
          console.warn(
            '[Interview Standard] R2 upload (PUT) failed:',
            putRes.status,
            hint.slice(0, 300),
            '— Add a CORS rule on the R2 bucket (PUT, your site origin, Content-Type).'
          )
          return
        }
        videoKey = key
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        console.warn(
          '[Interview Standard] Cloud upload failed:',
          msg,
          '— Sign in for presigned URLs; set R2_* on the host; configure R2 CORS for browser PUT.'
        )
      }
    })()

    try {
      setProcessingStep('transcribing')
      const formData = new FormData()
      formData.append('video', blob, 'recording.webm')
      const tRes = await fetchWithRetry('/api/transcribe', { method: 'POST', body: formData }, 1, 90000)
      const tData = await readJsonResponse<{ transcript: string }>(tRes)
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
          keyPointsMissed: question.keyPoints,
          timestampedFeedback: [],
          summary: 'No speech was detected in your recording, so we could not evaluate your answer.',
          modelComparison: 'A top candidate would provide a clear, structured verbal response that addresses the key points directly.',
        }

        clearTimeout(longTimer)
        setProcessingStep('done')
        await uploadPromise
        sessionStore.setResponse(
          {
            id: responseId,
            question,
            videoUrl,
            transcript: '',
            analysis,
            eyeContactPercent: finalEyeContactPercent,
            duration,
            gazeTimeline,
            gazeTrackingSummary: gazeDerived.gazeTrackingSummary,
            gazeSegments: gazeDerived.gazeSegments,
            ...(videoKey ? { videoKey } : {}),
            createdAt: new Date().toISOString(),
          } as Parameters<typeof sessionStore.setResponse>[0],
          authUser?.id ?? null
        )
        await new Promise((r) => setTimeout(r, 600))
        router.push(`/feedback?id=${responseId}`)
        return
      }

      setProcessingStep('analysing')

      const analysis = await new Promise<ReturnType<typeof normalizeAnalysisResult>>((resolve, reject) => {
        const abortController = new AbortController()
        const timeout = setTimeout(() => { abortController.abort(); reject(new Error('Analysis timed out')) }, 90000)

        fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: question.text,
            transcript,
            duration,
            modelAnswer: question.modelAnswer || 'No model answer available for CV-based questions. Evaluate based on the key points and general quality of the answer.',
            keyPoints: question.keyPoints,
            eyeContactPercent: finalEyeContactPercent,
            interviewType: question.type,
            questionCategory: question.category,
            firm: question.firm || undefined,
            interactionPhase: 'full',
            interviewMemory: '',
            stream: true,
          }),
          signal: abortController.signal,
        }).then(async (res) => {
          if (!res.ok) {
            const text = await res.text()
            clearTimeout(timeout)
            reject(new Error(text || `Analysis failed (${res.status})`))
            return
          }

          const contentType = res.headers.get('content-type') ?? ''

          // If the server returns SSE (streaming)
          if (contentType.includes('text/event-stream') && res.body) {
            const reader = res.body.getReader()
            const decoder = new TextDecoder()
            let buffer = ''

            // eslint-disable-next-line no-constant-condition
            while (true) {
              const { done, value } = await reader.read()
              if (done) break

              buffer += decoder.decode(value, { stream: true })
              const lines = buffer.split('\n\n')
              buffer = lines.pop() ?? ''

              for (const line of lines) {
                if (!line.startsWith('data: ')) continue
                try {
                  const event = JSON.parse(line.slice(6))

                  if (event.type === 'scores') {
                    setPartialScores(event.data)
                  }

                  if (event.type === 'judgement') {
                    setPartialJudgement(event.data)
                  }

                  if (event.type === 'complete') {
                    clearTimeout(timeout)
                    resolve(normalizeAnalysisResult(event.data))
                    return
                  }

                  if (event.type === 'error') {
                    clearTimeout(timeout)
                    reject(new Error(event.data))
                    return
                  }
                } catch {
                  // Partial SSE line, keep buffering
                }
              }
            }

            clearTimeout(timeout)
            reject(new Error('Stream ended without complete response'))
          } else {
            // Fallback: non-streaming JSON response (backward compat)
            const data = await res.json()
            clearTimeout(timeout)
            resolve(normalizeAnalysisResult(data))
          }
        }).catch((err) => {
          clearTimeout(timeout)
          reject(err)
        })
      })

      clearTimeout(longTimer)
      setProcessingStep('done')

      // Wait for the R2 upload (ran in parallel — usually already done by now)
      await uploadPromise

      sessionStore.setResponse(
        {
          id: responseId,
          question,
          videoUrl,
          transcript,
          analysis,
          eyeContactPercent: finalEyeContactPercent,
          duration,
          gazeTimeline,
          gazeTrackingSummary: gazeDerived.gazeTrackingSummary,
          gazeSegments: gazeDerived.gazeSegments,
          ...(videoKey ? { videoKey } : {}),
          createdAt: new Date().toISOString(),
        } as Parameters<typeof sessionStore.setResponse>[0],
        authUser?.id ?? null
      )

      await new Promise((r) => setTimeout(r, 600))
      router.push(`/feedback?id=${responseId}`)
    } catch (err) {
      clearTimeout(longTimer)
      const msg = err instanceof Error ? err.message : 'Processing failed'
      setErrorMsg(msg)
      setPhase('error')
    }
    } finally {
      processingRef.current = false
    }
  }, [question, getGazeDerived, getGazeTimeline, router])

  const handleAnswerTimerComplete = useCallback(() => {
    if (phase === 'recording') stopAndProcess()
  }, [phase, stopAndProcess])

  // ═══════════════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════════════

  if (phase === 'loading') {
    return (
      <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-studio">
        <Loader2 className="h-8 w-8 animate-spin text-steel-light" />
      </div>
    )
  }

  if (phase === 'error') {
    return (
      <div className="flex h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-6 bg-studio px-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-danger/15">
          <AlertCircle className="h-8 w-8 text-danger" />
        </div>
        <div className="text-center">
          <h2 className="mb-2 text-xl font-bold text-white">Something went wrong</h2>
          <p className="max-w-md text-slate-400">{errorMsg}</p>
        </div>
        <button
          onClick={() => router.push('/interview')}
          className="rounded-xl bg-primary px-6 py-3 font-semibold text-white hover:bg-primary-light"
        >
          Back to Setup
        </button>
        <button
          onClick={async () => {
            setErrorMsg('')
            setPhase('idle')
            await requestCamera()
          }}
          className="rounded-xl border border-white/20 px-6 py-3 font-semibold text-slate-300 hover:text-white"
        >
          Retry Camera
        </button>
      </div>
    )
  }

  if (phase === 'processing') {
    return (
      <div className="flex h-[calc(100dvh-4rem)] flex-col items-center justify-center gap-6 overflow-hidden bg-studio px-4">
        <div className="h-20 w-20 rounded-2xl bg-primary/15 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-steel-light" />
        </div>
        <div className="text-center">
          <h2 className="mb-8 text-2xl font-black text-white">Analysing your answer…</h2>
          <div className="flex flex-col gap-3 text-left min-w-[240px]">
            {PROCESSING_STEPS.map((s) => (
              <ProcessingRow
                key={s.key}
                label={s.label}
                state={
                  processingStep === s.key
                    ? 'active'
                    : PROCESSING_ORDER.indexOf(processingStep) > PROCESSING_ORDER.indexOf(s.key)
                    ? 'done'
                    : 'pending'
                }
              />
            ))}
          </div>
          {partialScores && (
            <div className="mt-6 animate-fade-in">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-400">Early scores</p>
              <div className="flex items-center justify-center gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-white">{partialScores.overallScore.toFixed(1)}</div>
                  <div className="text-[10px] text-slate-500">Overall</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-slate-300">{partialScores.contentScore}</div>
                  <div className="text-[10px] text-slate-500">Content</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-slate-300">{partialScores.structureScore}</div>
                  <div className="text-[10px] text-slate-500">Structure</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-slate-300">{partialScores.communicationScore}</div>
                  <div className="text-[10px] text-slate-500">Communication</div>
                </div>
              </div>
            </div>
          )}

          {partialJudgement && (
            <p className="mt-4 max-w-sm text-center text-sm font-medium text-slate-300 animate-fade-in">
              &ldquo;{partialJudgement}&rdquo;
            </p>
          )}

          {processingLong && (
            <p className="mt-4 max-w-xs text-center text-xs text-slate-400 animate-fade-in">
              This is taking longer than usual. The AI is still processing your answer...
            </p>
          )}
        </div>
      </div>
    )
  }

  // ── Main: Zoom-call layout ─────────────────────────────────────────────────
  return (
    <div className="flex h-[calc(100dvh-4rem)] max-h-[calc(100dvh-4rem)] flex-col overflow-hidden bg-studio">
      {!authLoading && !authUser && (
        <div className="shrink-0 border-b border-white/10 bg-studio-elevated/90 px-3 py-2 text-center text-[11px] leading-snug text-slate-300 sm:text-xs">
          <span className="hidden sm:inline"><span className="font-semibold text-steel-light">Cloud video backup</span> uses Cloudflare R2 after you sign in.
          Without an account, analysis still runs, but nothing is stored in your bucket.{' '}</span>
          <span className="sm:hidden">Sign in for cloud backup.{' '}</span>
          <Link href="/auth/login" className="font-semibold text-steel-light underline underline-offset-2 hover:text-white">
            Sign in
          </Link>
        </div>
      )}
      {/* Top bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-studio-elevated/70 px-2 py-1.5 backdrop-blur-sm sm:px-3 sm:py-2">
        <div className="flex items-center gap-3">
          <span className="hidden sm:inline text-xs font-semibold text-slate-400">Live interview</span>
          {voiceWarning && (
            <span className="rounded-full border border-warning/40 bg-warning/10 px-2 py-0.5 text-[10px] font-semibold text-warning">
              {voiceWarning}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {(phase === 'prep' || phase === 'recording') && (
            <button
              onClick={stopInterview}
              className="rounded-full border border-danger/50 bg-danger/20 px-2.5 py-1 sm:px-3 text-xs font-bold text-danger hover:bg-danger/30"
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

      {/* Video grid — equal split, no page scroll */}
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 p-1.5 sm:gap-2 sm:p-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:p-3">
        {/* AI Interviewer panel */}
        <div className={clsx(
          'relative overflow-hidden rounded-xl border border-white/8 bg-slate-900/80',
          'h-28 shrink-0 sm:h-36 lg:h-auto lg:min-h-0 lg:flex-1'
        )}>
          <AIInterviewer
            speaking={aiSpeaking}
            listening={phase === 'recording'}
            idle={phase === 'idle' || phase === 'prep'}
            firm={question?.firm}
            agentName={agent?.name}
          />

          {/* Question subtitle — shown during prep (desktop only; mobile gets separate bar) */}
          {(phase === 'prep' || phase === 'recording') && question && (
            <div className={clsx(
              'absolute bottom-0 left-0 right-0 overflow-y-auto bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3 sm:p-4 hidden lg:block',
              question.dealBrief ? 'max-h-[70%]' : 'max-h-[45%]'
            )}>
              {aiSpeaking && (
                <div className="mb-1.5 flex items-center gap-1.5">
                  <Volume2 className="h-3.5 w-3.5 text-steel-light animate-pulse" />
                  <span className="text-xs font-medium text-steel-light">Speaking…</span>
                </div>
              )}
              <p className="text-sm font-medium leading-snug text-white line-clamp-4 sm:line-clamp-3">
                {question.text}
              </p>
              {question.dealBrief && phase === 'prep' && (
                <div className="mt-3 rounded-lg border border-white/10 bg-white/5 p-3 backdrop-blur-sm">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">Deal Brief</p>
                  <div className="space-y-1.5 text-sm text-slate-300">
                    <p><span className="text-slate-500">Target:</span> {question.dealBrief.target}</p>
                    <p><span className="text-slate-500">Acquirer:</span> {question.dealBrief.acquirer}</p>
                    <p><span className="text-slate-500">Size:</span> {question.dealBrief.dealSize}</p>
                    <p><span className="text-slate-500">Sector:</span> {question.dealBrief.sector}</p>
                    <p><span className="text-slate-500">Structure:</span> {question.dealBrief.structure}</p>
                    <p><span className="text-slate-500">Multiples:</span> {question.dealBrief.multiplesPaid}</p>
                  </div>
                  <div className="mt-3 border-t border-white/10 pt-3">
                    <p className="mb-1.5 text-xs font-semibold text-slate-400">Key facts</p>
                    <ul className="space-y-1">
                      {question.dealBrief.keyFacts.map((f, i) => (
                        <li key={i} className="flex gap-2 text-xs text-slate-400">
                          <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-slate-600" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
              {question.tips && phase === 'prep' && ttsComplete && (
                <ul className="mt-2 space-y-0.5">
                  {question.tips.map((t) => (
                    <li key={t} className="flex gap-1.5 text-xs text-slate-300">
                      <span className="flex-shrink-0 text-steel-light">—</span>
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {/* Label */}
          <div className="absolute top-3 left-3 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-sm">
            Interviewer
          </div>
        </div>

        {/* Deal brief — mobile only, shown during prep */}
        {question?.dealBrief && (phase === 'idle' || phase === 'prep') && (
          <div className="shrink-0 max-h-48 overflow-y-auto rounded-lg border border-white/10 bg-white/5 p-3 lg:hidden">
            <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-slate-400">Deal Brief</p>
            <div className="space-y-1 text-xs text-slate-300">
              <p><span className="text-slate-500">Target:</span> {question.dealBrief.target}</p>
              <p><span className="text-slate-500">Acquirer:</span> {question.dealBrief.acquirer}</p>
              <p><span className="text-slate-500">Size:</span> {question.dealBrief.dealSize}</p>
              <p><span className="text-slate-500">Sector:</span> {question.dealBrief.sector}</p>
              <p><span className="text-slate-500">Multiples:</span> {question.dealBrief.multiplesPaid}</p>
            </div>
            <div className="mt-2 border-t border-white/10 pt-2">
              <p className="mb-1 text-[10px] font-semibold text-slate-400">Key facts</p>
              <ul className="space-y-0.5">
                {question.dealBrief.keyFacts.map((f, i) => (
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
        {(phase === 'prep' || phase === 'recording') && question && (
          <div className="shrink-0 rounded-lg bg-slate-900/60 px-3 py-2 lg:hidden">
            <p className="text-xs leading-snug text-white/80 line-clamp-2">
              {question.text}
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
          <video
            ref={videoRef}
            className="mirrored h-full w-full object-cover bg-slate-900"
            muted
            playsInline
            autoPlay
          />

          {/* Camera not ready */}
          {!cameraReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900">
              <Loader2 className="mb-3 h-8 w-8 animate-spin text-steel-light" />
              <p className="text-sm text-slate-400">Requesting camera…</p>
            </div>
          )}

          {/* Eye contact prompt overlay */}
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

          {/* Recording badge */}
          {phase === 'recording' && (
            <div className="absolute top-2 left-2 sm:top-3 sm:left-3 flex items-center gap-1.5 rounded-full bg-danger/90 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
              REC
            </div>
          )}

          {/* Eye contact badge — live during prep + recording (score uses recording only after reset) */}
          {(phase === 'prep' || phase === 'recording') && modelsLoaded && (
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

          {/* Label */}
          <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 rounded-lg bg-black/50 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-sm">
            You
          </div>
        </div>
      </div>

      {/* Bottom controls */}
      <div className="flex shrink-0 flex-col items-center gap-1.5 border-t border-white/8 bg-[#0b0f18]/80 px-3 py-2 backdrop-blur-md sm:gap-2 sm:px-6 sm:py-3">
        {/* Timer row */}
        <div className="flex w-full max-w-2xl items-center justify-center">
          {phase === 'idle' && question && (
            <div className="text-center">
              <button
                disabled={!cameraReady}
                onClick={startPrep}
                className={clsx(
                  'rounded-2xl px-8 py-2.5 text-base font-bold transition sm:px-10 sm:py-3 lg:px-14 lg:py-4 sm:text-lg',
                  cameraReady
                    ? 'bg-gradient-to-r from-steel to-primary-light text-white hover:opacity-90 shadow-lg shadow-steel/25'
                    : 'cursor-wait bg-surface text-slate-500'
                )}
              >
                {cameraReady ? "I'm Ready" : 'Starting camera…'}
              </button>
              <p className="mt-2 text-xs text-slate-400">
                {question.prepTime}s prep · {question.answerTime}s to answer
              </p>
            </div>
          )}

          {phase === 'prep' && question && (
            <div className="flex flex-col items-center gap-1.5 sm:gap-2">
              <div className="scale-[0.8] sm:scale-100 origin-center">
                <CountdownTimer
                  key="prep"
                  duration={question.prepTime}
                  onComplete={handlePrepComplete}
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

          {phase === 'recording' && question && (
            <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
              <div className="scale-[0.8] sm:scale-100 origin-center">
                <CountdownTimer
                  key="answer"
                  duration={question.answerTime}
                  onComplete={handleAnswerTimerComplete}
                  phase="recording"
                  label="ANSWER"
                  size={96}
                />
              </div>
              <button
                onClick={stopAndProcess}
                className="flex items-center gap-2 rounded-xl bg-danger px-4 py-2 text-xs font-bold text-white hover:bg-red-400 sm:px-5 sm:text-sm sm:py-2.5"
              >
                <Square className="h-3.5 w-3.5 fill-white" />
                Finish Answer
              </button>
            </div>
          )}
        </div>

        {/* Mic control + eye contact */}
        {(phase === 'prep' || phase === 'recording') && (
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

            {/* Eye contact status */}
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
                <>
                  <EyeOff className="h-4 w-4" />
                  <span className="text-xs">
                    {eyeLoadError ? 'Eye tracking unavailable' : 'Loading eye tracking…'}
                  </span>
                </>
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

export default function SessionPageWrapper() {
  return (
    <Suspense
      fallback={
        <div className="flex h-[calc(100dvh-4rem)] items-center justify-center bg-studio">
          <Loader2 className="h-8 w-8 animate-spin text-steel-light" />
        </div>
      }
    >
      <SessionPage />
    </Suspense>
  )
}

// ─── Processing UI helpers ─────────────────────────────────────────────────

const PROCESSING_STEPS: { key: ProcessingStep; label: string }[] = [
  { key: 'uploading', label: 'Saving your take…' },
  { key: 'transcribing', label: 'Turning your answer into text…' },
  { key: 'analysing', label: 'Reviewing what you said…' },
  { key: 'done', label: 'Here is your feedback.' },
]

const PROCESSING_ORDER: ProcessingStep[] = ['uploading', 'transcribing', 'analysing', 'done']

function ProcessingRow({ label, state }: { label: string; state: 'pending' | 'active' | 'done' }) {
  return (
    <div
      className={clsx(
        'flex items-center gap-3 rounded-xl px-4 py-3 text-sm transition',
        state === 'active' && 'bg-steel/15 text-steel-light',
        state === 'done' && 'text-steel',
        state === 'pending' && 'text-slate-500'
      )}
    >
      {state === 'active' && <Loader2 className="h-4 w-4 animate-spin flex-shrink-0" />}
      {state === 'done' && <CheckCircle2 className="h-4 w-4 flex-shrink-0" />}
      {state === 'pending' && (
        <div className="h-4 w-4 flex-shrink-0 rounded-full border border-slate-700" />
      )}
      {label}
    </div>
  )
}
