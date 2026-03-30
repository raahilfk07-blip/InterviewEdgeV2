/**
 * Text-to-speech: ElevenLabs AI voice with browser SpeechSynthesis fallback.
 * Caches audio blobs in memory so the same question text is only fetched once.
 */

export interface TTSOptions {
  text: string
  voiceId?: string
  preferProvider?: boolean
  rate?: number   // only used for browser fallback
  onStart?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
}

const audioCache = new Map<string, string>()
let currentAudio: HTMLAudioElement | null = null

export function speak(options: TTSOptions): () => void {
  const { text, voiceId, preferProvider = false, rate = 0.92, onStart, onEnd, onError } = options

  stop()

  const cacheKey = `${voiceId ?? 'default'}::${text.trim().toLowerCase()}`
  const cached = audioCache.get(cacheKey)

  if (cached) {
    return playAudioUrl(cached, onStart, onEnd, onError)
  }

  let cancelled = false
  onStart?.()

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 5000)

  fetch('/api/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voiceId }),
    signal: controller.signal,
  })
    .then(async (res) => {
      clearTimeout(timeout)
      if (cancelled) return
      if (!res.ok) {
        let detail = `TTS API returned ${res.status}`
        try {
          const body = (await res.json()) as { error?: string }
          if (body?.error) detail = `${detail}: ${body.error}`
        } catch {
          /* ignore */
        }
        throw new Error(detail)
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      audioCache.set(cacheKey, url)
      if (cancelled) { onEnd?.(); return }
      playAudioUrl(url, undefined, onEnd, onError)
    })
    .catch((err) => {
      clearTimeout(timeout)
      if (cancelled) return
      if (preferProvider) {
        onError?.(`ElevenLabs failed: ${err.message}`)
        onEnd?.()
        return
      }
      onError?.('ElevenLabs unavailable. Using browser fallback voice.')
      console.warn('[TTS] ElevenLabs failed, falling back to browser:', err.message)
      fallbackBrowserTTS(text, rate, undefined, onEnd, onError)
    })

  return () => {
    cancelled = true
    stop()
  }
}

export function stop(): void {
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.currentTime = 0
    currentAudio = null
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel()
  }
}

function playAudioUrl(
  url: string,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (error: string) => void
): () => void {
  const audio = new Audio(url)
  currentAudio = audio
  audio.onplay = () => onStart?.()
  audio.onended = () => { currentAudio = null; onEnd?.() }
  audio.onerror = () => { currentAudio = null; onError?.('Audio playback failed'); onEnd?.() }
  audio.play().catch((err) => { onError?.(err.message); onEnd?.() })
  return () => stop()
}

function fallbackBrowserTTS(
  text: string,
  rate: number,
  onStart?: () => void,
  onEnd?: () => void,
  onError?: (error: string) => void
): void {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    onError?.('No TTS available')
    onEnd?.()
    return
  }

  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.rate = rate
  utterance.lang = 'en-GB'

  const voices = window.speechSynthesis.getVoices()
  const voice =
    voices.find((v) => v.name.includes('Daniel')) ??
    voices.find((v) => v.lang === 'en-GB' && !v.name.includes('Female')) ??
    voices.find((v) => v.lang === 'en-GB') ??
    voices.find((v) => v.lang.startsWith('en')) ??
    voices[0]
  if (voice) utterance.voice = voice

  utterance.onstart = () => onStart?.()
  utterance.onend = () => onEnd?.()
  utterance.onerror = (e) => {
    if (e.error !== 'canceled') onError?.(e.error)
    onEnd?.()
  }

  window.speechSynthesis.speak(utterance)
}

/** Call early so browser voices are cached before first use. */
export function preloadVoices(): void {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.getVoices()
  }
}
