'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import type { FaceLandmarksDetector } from '@tensorflow-models/face-landmarks-detection'
import { computeIrisGazeMetrics } from '@/lib/eye-tracking/iris-gaze'
import { createEmptyCalibration, updatePrepCalibration, type GazeCalibration } from '@/lib/eye-tracking/gaze-calibration'
import { computeTrackingConfidence } from '@/lib/eye-tracking/gaze-confidence'
import { computeSoftAttentionScore } from '@/lib/eye-tracking/gaze-soft-score'
import {
  createLiveStateMachine,
  stepLiveAttention,
  trackingQualityFromConfidence,
  type LiveAttentionLabel,
  type TrackingQualityLabel,
} from '@/lib/eye-tracking/gaze-live-state'
import {
  computeWeightedEyeContactPercent,
  computeGazeSessionDerived,
  type GazeSessionDerived,
} from '@/lib/eye-tracking/gaze-interpretation'
import type { GazeSample } from '@/lib/types'

export type { GazeSessionDerived }

export interface EyeContactState {
  modelsLoaded: boolean
  modelsLoading: boolean
  loadError: string | null
  /** Latched “on lens” after hysteresis (back-compat) */
  isLooking: boolean
  liveAttentionLabel: LiveAttentionLabel
  trackingQuality: TrackingQualityLabel
  eyeContactPercent: number
  frameCount: number
  reset: () => void
  /** Final weighted percent for APIs (0 if insufficient data) */
  getPercent: () => number
  getGazeDerived: (durationSec: number) => GazeSessionDerived
  getGazeTimeline: () => GazeSample[]
}

const DETECTION_INTERVAL_MS = 220

/** EMA on raw iris metrics */
const EMA_ALPHA = 0.45

const MAX_GAZE_SAMPLES = 220

type SmoothState = {
  vl: number
  vr: number
  hl: number
  hr: number
  yaw: number
  ready: boolean
}

export function useEyeContact(
  videoRef: React.RefObject<HTMLVideoElement | null>,
  isActive: boolean,
  options?: { calibrationActive?: boolean }
): EyeContactState {
  const calibrationActive = options?.calibrationActive ?? false

  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [modelsLoading, setModelsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isLooking, setIsLooking] = useState(false)
  const [liveAttentionLabel, setLiveAttentionLabel] = useState<LiveAttentionLabel>('uncertain')
  const [trackingQuality, setTrackingQuality] = useState<TrackingQualityLabel>('unavailable')
  const [eyeContactPercent, setEyeContactPercent] = useState(0)
  const [frameCount, setFrameCount] = useState(0)

  const frameCountRef = useRef(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const detectingRef = useRef(false)
  const detectorRef = useRef<FaceLandmarksDetector | null>(null)
  const smoothRef = useRef<SmoothState>({
    vl: 0.5,
    vr: 0.5,
    hl: 0.5,
    hr: 0.5,
    yaw: 0,
    ready: false,
  })
  const calibrationRef = useRef<GazeCalibration>(createEmptyCalibration())
  const liveRef = useRef(createLiveStateMachine())
  const prevFaceCenterRef = useRef<{ x: number; y: number } | null>(null)
  const lastGoodRef = useRef({ avgV: 0.5, avgH: 0.5, yaw: 0 })
  const gazeSamplesRef = useRef<GazeSample[]>([])
  const recordStartMsRef = useRef<number>(0)
  const confRollingRef = useRef({ sum: 0, n: 0 })
  const prevCalActiveRef = useRef(false)

  useEffect(() => {
    if (calibrationActive && !prevCalActiveRef.current) {
      calibrationRef.current = createEmptyCalibration()
    }
    prevCalActiveRef.current = calibrationActive
  }, [calibrationActive])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setModelsLoading(true)
      setLoadError(null)
      try {
        const tf = await import('@tensorflow/tfjs')
        await import('@tensorflow/tfjs-backend-webgl')
        const { createDetector, SupportedModels } = await import('@tensorflow-models/face-landmarks-detection')

        let detector: FaceLandmarksDetector | null = null

        try {
          try {
            await tf.setBackend('webgl')
          } catch {
            await tf.setBackend('cpu')
          }
          await tf.ready()
          detector = await createDetector(SupportedModels.MediaPipeFaceMesh, {
            runtime: 'tfjs',
            refineLandmarks: true,
            maxFaces: 1,
          })
        } catch {
          detector = await createDetector(SupportedModels.MediaPipeFaceMesh, {
            runtime: 'mediapipe',
            solutionPath: 'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh',
            refineLandmarks: true,
            maxFaces: 1,
          })
        }

        if (cancelled) {
          detector?.dispose()
          return
        }

        detectorRef.current = detector
        setModelsLoaded(true)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error'
        console.warn('[useEyeContact] Failed to load MediaPipe Face Mesh:', msg)
        if (!cancelled) {
          setLoadError('Eye tracking could not load. Your answer will still be recorded and analysed.')
        }
      } finally {
        if (!cancelled) setModelsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
      detectorRef.current?.dispose()
      detectorRef.current = null
      smoothRef.current.ready = false
    }
  }, [])

  const reset = useCallback(() => {
    frameCountRef.current = 0
    gazeSamplesRef.current = []
    recordStartMsRef.current = performance.now()
    confRollingRef.current = { sum: 0, n: 0 }
    prevFaceCenterRef.current = null
    liveRef.current = createLiveStateMachine()
    setEyeContactPercent(0)
    setFrameCount(0)
    setIsLooking(false)
    setLiveAttentionLabel('uncertain')
    smoothRef.current = { vl: 0.5, vr: 0.5, hl: 0.5, hr: 0.5, yaw: 0, ready: false }
    try {
      detectorRef.current?.reset()
    } catch {
      /* optional */
    }
  }, [])

  const getPercent = useCallback(() => {
    const w = computeWeightedEyeContactPercent(gazeSamplesRef.current)
    return w.percent ?? 0
  }, [])

  const getGazeDerived = useCallback((durationSec: number) => {
    return computeGazeSessionDerived(gazeSamplesRef.current, durationSec)
  }, [])

  const getGazeTimeline = useCallback(() => [...gazeSamplesRef.current], [])

  useEffect(() => {
    if (isActive) {
      recordStartMsRef.current = performance.now()
    }
  }, [isActive])

  useEffect(() => {
    if (!isActive || !modelsLoaded || !detectorRef.current) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
      return
    }

    const detector = detectorRef.current

    intervalRef.current = setInterval(async () => {
      const video = videoRef.current
      if (!video || video.readyState < 2) return
      if (video.videoWidth < 16 || video.videoHeight < 16) return
      if (detectingRef.current) return
      detectingRef.current = true

      try {
        const faces = await detector.estimateFaces(video, {
          flipHorizontal: false,
          staticImageMode: false,
        })

        frameCountRef.current++
        setFrameCount(frameCountRef.current)

        const vw = video.videoWidth
        const vh = video.videoHeight
        let confidence = 0
        let rawAttention = 0.2
        let metrics = null as ReturnType<typeof computeIrisGazeMetrics>
        let faceBox = { xMin: 0, yMin: 0, xMax: vw, yMax: vh, width: vw, height: vh }

        if (faces.length > 0) {
          const face = faces[0]
          faceBox = face.box
          metrics = computeIrisGazeMetrics(face.keypoints, face.box)

          if (metrics) {
            const s = smoothRef.current
            if (!s.ready) {
              s.vl = metrics.verticalLeft
              s.vr = metrics.verticalRight
              s.hl = metrics.horizontalLeft
              s.hr = metrics.horizontalRight
              s.yaw = metrics.headYawNorm
              s.ready = true
            } else {
              const a = EMA_ALPHA
              s.vl = a * s.vl + (1 - a) * metrics.verticalLeft
              s.vr = a * s.vr + (1 - a) * metrics.verticalRight
              s.hl = a * s.hl + (1 - a) * metrics.horizontalLeft
              s.hr = a * s.hr + (1 - a) * metrics.horizontalRight
              s.yaw = a * s.yaw + (1 - a) * metrics.headYawNorm
            }

            const smoothed = {
              verticalLeft: s.vl,
              verticalRight: s.vr,
              horizontalLeft: s.hl,
              horizontalRight: s.hr,
              headYawNorm: s.yaw,
            }

            confidence = computeTrackingConfidence({
              metrics: smoothed,
              faceBox,
              videoWidth: vw,
              videoHeight: vh,
              prevFaceCenter: prevFaceCenterRef.current,
            })
            const cx = faceBox.xMin + faceBox.width / 2
            const cy = faceBox.yMin + faceBox.height / 2
            prevFaceCenterRef.current = { x: cx, y: cy }

            if (calibrationActive) {
              updatePrepCalibration(calibrationRef.current, smoothed, confidence)
            }

            rawAttention = computeSoftAttentionScore(smoothed, undefined, calibrationRef.current)

            lastGoodRef.current = {
              avgV: (s.vl + s.vr) / 2,
              avgH: (s.hl + s.hr) / 2,
              yaw: s.yaw,
            }
          } else {
            rawAttention = 0.18
          }
        } else {
          prevFaceCenterRef.current = null
          rawAttention = 0.12
        }

        const label = stepLiveAttention(liveRef.current, rawAttention, confidence)
        setLiveAttentionLabel(label)
        const onLens = label === 'on_camera'
        setIsLooking(onLens)

        confRollingRef.current.sum += confidence
        confRollingRef.current.n += 1
        const meanConf =
          confRollingRef.current.n > 0 ? confRollingRef.current.sum / confRollingRef.current.n : 0
        setTrackingQuality(trackingQualityFromConfidence(meanConf, modelsLoaded, !!loadError))

        const attScore = confidence < 0.08 ? 0.35 : rawAttention
        const aligned =
          confidence >= 0.12 ? attScore >= 0.5 : false

        if (gazeSamplesRef.current.length < MAX_GAZE_SAMPLES) {
          const lg = lastGoodRef.current
          gazeSamplesRef.current.push({
            t: (performance.now() - recordStartMsRef.current) / 1000,
            avgV: lg.avgV,
            avgH: lg.avgH,
            yaw: lg.yaw,
            aligned,
            confidence,
            attentionScore: attScore,
          })
        }

        const w = computeWeightedEyeContactPercent(gazeSamplesRef.current)
        setEyeContactPercent(w.percent ?? (meanConf < 0.2 ? 0 : Math.round(liveRef.current.smooth * 100)))
      } catch {
        /* WebGL hiccup */
      } finally {
        detectingRef.current = false
      }
    }, DETECTION_INTERVAL_MS)

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [isActive, modelsLoaded, videoRef, calibrationActive, loadError])

  const hasErr = !!loadError

  return {
    modelsLoaded,
    modelsLoading,
    loadError,
    isLooking,
    liveAttentionLabel,
    trackingQuality: modelsLoaded && !hasErr ? trackingQuality : 'unavailable',
    eyeContactPercent,
    frameCount,
    reset,
    getPercent,
    getGazeDerived,
    getGazeTimeline,
  }
}
