'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import * as tf from '@tensorflow/tfjs'
import '@tensorflow/tfjs-backend-webgl'
import {
  createDetector,
  SupportedModels,
} from '@tensorflow-models/face-landmarks-detection'
import type { FaceLandmarksDetector } from '@tensorflow-models/face-landmarks-detection'
import {
  computeIrisGazeMetrics,
  isCameraAlignedGaze,
} from '@/lib/eye-tracking/iris-gaze'
import type { GazeSample } from '@/lib/types'

export interface EyeContactState {
  modelsLoaded: boolean
  modelsLoading: boolean
  loadError: string | null
  isLooking: boolean
  eyeContactPercent: number
  frameCount: number
  reset: () => void
  getPercent: () => number
  /** Snapshot of iris samples for this recording (call when stopping) */
  getGazeTimeline: () => GazeSample[]
}

/** Slightly faster sampling than legacy 500ms — iris mesh is stable enough */
const DETECTION_INTERVAL_MS = 220

/** EMA smoothing — higher = snappier alignment signal (less lag when you find the lens) */
const EMA_ALPHA = 0.38

/** Cap stored samples (~45s at 220ms) to keep localStorage small */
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
  isActive: boolean
): EyeContactState {
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [modelsLoading, setModelsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isLooking, setIsLooking] = useState(false)
  const [eyeContactPercent, setEyeContactPercent] = useState(0)
  const [frameCount, setFrameCount] = useState(0)

  const frameCountRef = useRef(0)
  const lookingCountRef = useRef(0)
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
  const gazeSamplesRef = useRef<GazeSample[]>([])
  const recordStartMsRef = useRef<number>(0)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setModelsLoading(true)
      setLoadError(null)
      try {
        try {
          await tf.setBackend('webgl')
        } catch {
          await tf.setBackend('cpu')
        }
        await tf.ready()

        const detector = await createDetector(SupportedModels.MediaPipeFaceMesh, {
          runtime: 'tfjs',
          refineLandmarks: true,
          maxFaces: 1,
        })

        if (cancelled) {
          detector.dispose()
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
    lookingCountRef.current = 0
    gazeSamplesRef.current = []
    recordStartMsRef.current = performance.now()
    setEyeContactPercent(0)
    setFrameCount(0)
    setIsLooking(false)
    smoothRef.current = { vl: 0.5, vr: 0.5, hl: 0.5, hr: 0.5, yaw: 0, ready: false }
    try {
      detectorRef.current?.reset()
    } catch {
      /* optional */
    }
  }, [])

  const getPercent = useCallback(() => {
    return frameCountRef.current > 0
      ? Math.round((lookingCountRef.current / frameCountRef.current) * 100)
      : 0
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
        // Raw getUserMedia frames are not mirrored; CSS may mirror the preview only.
        // flipHorizontal:true can misalign iris vs eye box on some setups — use false for webcam.
        const faces = await detector.estimateFaces(video, {
          flipHorizontal: false,
          staticImageMode: false,
        })

        frameCountRef.current++
        setFrameCount(frameCountRef.current)

        let looking = false

        if (faces.length > 0) {
          const face = faces[0]
          const metrics = computeIrisGazeMetrics(face.keypoints, face.box)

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

            looking = isCameraAlignedGaze({
              verticalLeft: s.vl,
              verticalRight: s.vr,
              horizontalLeft: s.hl,
              horizontalRight: s.hr,
              headYawNorm: s.yaw,
            })

            if (gazeSamplesRef.current.length < MAX_GAZE_SAMPLES) {
              const t = (performance.now() - recordStartMsRef.current) / 1000
              gazeSamplesRef.current.push({
                t,
                avgV: (s.vl + s.vr) / 2,
                avgH: (s.hl + s.hr) / 2,
                yaw: s.yaw,
                aligned: looking,
              })
            }
          }
        }

        if (looking) lookingCountRef.current++
        setIsLooking(looking)

        const pct =
          frameCountRef.current > 0
            ? Math.round((lookingCountRef.current / frameCountRef.current) * 100)
            : 0
        setEyeContactPercent(pct)
      } catch {
        // WebGL hiccup / frame dropped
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
  }, [isActive, modelsLoaded, videoRef])

  return {
    modelsLoaded,
    modelsLoading,
    loadError,
    isLooking,
    eyeContactPercent,
    frameCount,
    reset,
    getPercent,
    getGazeTimeline,
  }
}
