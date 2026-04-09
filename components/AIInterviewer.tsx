'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { hashToIndex } from '@/lib/hash'
import { generateRandomInterviewerName } from '@/lib/interviewer-names'
import { BRAND_NAME } from '@/lib/brand'

type InterviewerTemplate = {
  id: string
  role: string
  gradient: string
  accent: string
  voice: 'male' | 'female'
}

/** Visual + role templates only — display name is randomised per session. */
/** Navy-forward gradients + steel-blue accents (no purple / pink / bright green / gold) */
const INTERVIEWER_TEMPLATES: InterviewerTemplate[] = [
  { id: 'ib_f', role: 'VP, Investment Banking', gradient: 'from-[#1e2d42] via-[#152238] to-[#0f1828]', accent: '#6B8EAE', voice: 'female' },
  { id: 'pe_m', role: 'Principal, Private Equity', gradient: 'from-[#252838] via-[#1a1d2e] to-[#121524]', accent: '#7A8BA8', voice: 'male' },
  { id: 'am_f', role: 'Portfolio Manager, Asset Management', gradient: 'from-[#1a3040] via-[#142a38] to-[#0f222e]', accent: '#5B7A9C', voice: 'female' },
  { id: 'co_m', role: 'Partner, Strategy Consulting', gradient: 'from-[#242a32] via-[#1a2028] to-[#121820]', accent: '#8A9AAC', voice: 'male' },
  { id: 'hf_f', role: 'Senior Analyst, Hedge Fund', gradient: 'from-[#1c2838] via-[#162030] to-[#101828]', accent: '#5E8A9E', voice: 'female' },
]

type InterviewerProfile = InterviewerTemplate & { name: string }

export interface AIInterviewerProps {
  speaking: boolean
  listening: boolean
  idle: boolean
  firm?: string
  interviewerName?: string
  agentName?: string
}

const SPEAKING_STATES = [
  'Speaking — take this in',
  'Talking through the prompt',
  'On the mic — listen for the ask',
]
const LISTENING_STATES = [
  'Listening — go ahead',
  'With you — take your time',
  'All yours — I am following',
]
const IDLE_STATES = [
  'Ready when you are',
  'Whenever you want to start',
  'Hit record when it feels right',
]
const COACH_SPEAK = [
  'Let the logic lead, then land on a clear takeaway.',
  'Think out loud if it helps — then tighten the conclusion.',
  'Start with the point, then back it with one solid example.',
]
const COACH_LISTEN = [
  'No rush — I care about clarity and honest detail.',
  'Say it the way you would to a colleague, then tighten.',
  'If you lose the thread, pause, breathe, pick it back up.',
]
const COACH_IDLE = [
  'When you are ready, answer like you are in the room — not reading a script.',
  'One clear structure beats a long ramble. You have got this.',
  'Ground it in something real — numbers, trade-offs, what you actually did.',
]

function selectBalancedProfile(): InterviewerProfile {
  const first = INTERVIEWER_TEMPLATES[0]
  const fallbackName = generateRandomInterviewerName(first.voice)
  if (typeof window === 'undefined') return { ...first, name: fallbackName }

  // 50/50 split first, then random template within that gender bucket.
  const targetVoice: 'male' | 'female' = Math.random() < 0.5 ? 'male' : 'female'
  const bucket = INTERVIEWER_TEMPLATES.filter((p) => p.voice === targetVoice)
  const selected = bucket[Math.floor(Math.random() * bucket.length)] ?? INTERVIEWER_TEMPLATES[0]
  const idx = INTERVIEWER_TEMPLATES.findIndex((p) => p.id === selected.id)

  const name = generateRandomInterviewerName(selected.voice)
  sessionStorage.setItem('ai_profile', String(Math.max(idx, 0)))
  sessionStorage.setItem('ai_profile_gender', selected.voice)
  sessionStorage.setItem('ai_interviewer_name', name)

  return { ...selected, name }
}

export function AIInterviewer({ speaking, listening, idle, firm, interviewerName, agentName }: AIInterviewerProps) {
  const [mounted, setMounted] = useState(false)
  const [profile, setProfile] = useState<InterviewerProfile>(() => ({
    ...INTERVIEWER_TEMPLATES[0],
    name: 'Interviewer',
  }))
  const [name, setName] = useState('Interviewer')
  const [blinking, setBlinking] = useState(false)
  const [presencePulse, setPresencePulse] = useState(false)
  const blinkTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    setMounted(true)
    const selected = selectBalancedProfile()
    setProfile(selected)
    setName(interviewerName || selected.name)
  }, [interviewerName])

  useEffect(() => {
    const interval = setInterval(() => setPresencePulse((p) => !p), 1100)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    function scheduleBlink() {
      const delay = 3000 + Math.random() * 4000
      blinkTimerRef.current = setTimeout(() => {
        setBlinking(true)
        setTimeout(() => {
          setBlinking(false)
          scheduleBlink()
        }, 140)
      }, delay)
    }
    scheduleBlink()
    return () => {
      if (blinkTimerRef.current) clearTimeout(blinkTimerRef.current)
    }
  }, [])

  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')

  const stateSeed = `${name}:${speaking}:${listening}:${idle}`
  const stateText = useMemo(() => {
    if (speaking) return SPEAKING_STATES[hashToIndex(stateSeed, SPEAKING_STATES.length)]
    if (listening) return LISTENING_STATES[hashToIndex(stateSeed, LISTENING_STATES.length)]
    if (idle) return IDLE_STATES[hashToIndex(stateSeed, IDLE_STATES.length)]
    return 'Present'
  }, [stateSeed, speaking, listening, idle])

  const coachingText = useMemo(() => {
    if (speaking) return COACH_SPEAK[hashToIndex(`${stateSeed}:cs`, COACH_SPEAK.length)]
    if (listening) return COACH_LISTEN[hashToIndex(`${stateSeed}:cl`, COACH_LISTEN.length)]
    return COACH_IDLE[hashToIndex(`${stateSeed}:ci`, COACH_IDLE.length)]
  }, [stateSeed, speaking, listening, idle])

  if (!mounted) {
    return <div className="h-full w-full bg-gradient-to-b from-studio-elevated to-studio" />
  }

  return (
    <div className={`relative h-full w-full overflow-hidden bg-gradient-to-br ${profile.gradient}`}>
      <style>{`
        @keyframes interviewerFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-3px); }
        }
        @keyframes badgePulse {
          0%, 100% { transform: scale(1); opacity: 0.95; }
          50% { transform: scale(1.03); opacity: 1; }
        }
        @keyframes voiceCorePulse {
          0%, 100% { transform: scale(0.92); opacity: 0.75; }
          50% { transform: scale(1.06); opacity: 1; }
        }
        @keyframes jarvisRingA {
          0% { transform: scale(0.82); opacity: 0.7; }
          70% { opacity: 0.25; }
          100% { transform: scale(1.22); opacity: 0; }
        }
        @keyframes jarvisRingB {
          0% { transform: scale(0.9); opacity: 0.55; }
          100% { transform: scale(1.34); opacity: 0; }
        }
        @keyframes jarvisHaloSpin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes jarvisListen {
          0%, 100% { transform: scale(0.95); opacity: 0.32; }
          50% { transform: scale(1.03); opacity: 0.52; }
        }
        @keyframes ab1 { 0%, 100% { height: 4px; } 50% { height: 18px; } }
        @keyframes ab2 { 0%, 100% { height: 6px; } 50% { height: 24px; } }
        @keyframes ab3 { 0%, 100% { height: 5px; } 50% { height: 20px; } }
        @keyframes ab4 { 0%, 100% { height: 4px; } 50% { height: 16px; } }
        @keyframes ab5 { 0%, 100% { height: 5px; } 50% { height: 22px; } }
        .interviewer-float { animation: interviewerFloat 5s ease-in-out infinite; }
        .state-pulse { animation: badgePulse 1.6s ease-in-out infinite; }
        .voice-core { animation: voiceCorePulse 0.9s ease-in-out infinite; }
        .jarvis-ring-a { animation: jarvisRingA 1.25s ease-out infinite; }
        .jarvis-ring-b { animation: jarvisRingB 1.55s ease-out infinite; }
        .jarvis-spin { animation: jarvisHaloSpin 4.5s linear infinite; }
        .jarvis-listen { animation: jarvisListen 1.8s ease-in-out infinite; }
      `}</style>

      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-black/28" />
        <div className="absolute -left-10 top-10 h-36 w-36 rounded-full bg-white/8 blur-xl" />
        <div className="absolute -right-12 bottom-12 h-44 w-44 rounded-full bg-black/25 blur-xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.16),transparent_35%),radial-gradient(circle_at_80%_70%,rgba(255,255,255,0.10),transparent_40%)]" />
      </div>

      {(speaking || listening) && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center scale-[0.55] sm:scale-[0.65] lg:scale-100">
          {speaking ? (
            <div className="relative flex h-48 w-48 items-center justify-center">
              <div
                className="jarvis-ring-a absolute h-32 w-32 rounded-full border"
                style={{ borderColor: `${profile.accent}aa`, boxShadow: `0 0 20px ${profile.accent}55` }}
              />
              <div
                className="jarvis-ring-b absolute h-28 w-28 rounded-full border"
                style={{ borderColor: `${profile.accent}77` }}
              />
              <div
                className="jarvis-spin absolute h-40 w-40 rounded-full border-2 border-transparent"
                style={{
                  borderTopColor: `${profile.accent}cc`,
                  borderBottomColor: `${profile.accent}66`,
                  filter: 'drop-shadow(0 0 8px rgba(91,122,156,0.35))',
                }}
              />
              <div
                className="voice-core absolute h-16 w-16 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${profile.accent}ff 0%, ${profile.accent}a8 45%, ${profile.accent}35 70%, transparent 100%)`,
                  boxShadow: `0 0 28px ${profile.accent}99`,
                  transform: `scale(${presencePulse ? 1.18 : 0.96})`,
                  transition: 'transform 180ms ease-out',
                }}
              />
            </div>
          ) : (
            <div
              className="jarvis-listen h-36 w-36 rounded-full"
              style={{
                background: `radial-gradient(circle, ${profile.accent}66 0%, ${profile.accent}22 42%, transparent 72%)`,
                boxShadow: `0 0 18px ${profile.accent}55`,
              }}
            />
          )}
        </div>
      )}

      <div className="absolute left-2 top-2 lg:left-3 lg:top-3 flex items-center gap-2 rounded-full border border-white/20 bg-black/35 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-white/90 backdrop-blur-sm">
        <span className={`h-2 w-2 rounded-full ${speaking || listening ? 'bg-red-400 state-pulse' : 'bg-slate-400'}`} />
        Live Interview
      </div>

      <div className="interviewer-float absolute inset-x-0 top-1/2 -translate-y-1/2 px-3 sm:px-4 lg:px-6">
        <div className="mx-auto max-w-[280px] rounded-xl border border-white/15 bg-black/28 p-2.5 sm:p-3 lg:p-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div
              className="relative flex h-10 w-10 lg:h-16 lg:w-16 items-center justify-center rounded-full border border-white/20 bg-black/30 text-lg font-bold text-white"
              style={{
                boxShadow: `0 0 0 3px ${profile.accent}40`,
                transform: blinking ? 'scaleY(0.9)' : 'scaleY(1)',
                transition: 'transform 140ms ease',
              }}
            >
              <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${profile.gradient} opacity-80`} />
              <span className="relative z-10">{initials}</span>
              {(speaking || listening) && (
                <span
                  className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full border border-black/40"
                  style={{ background: profile.accent }}
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs lg:text-sm font-semibold text-white">{name}</p>
              <p className="truncate text-[10px] lg:text-xs text-slate-200/85">{profile.role}</p>
              <p className="mt-0.5 truncate text-[10px] uppercase tracking-widest text-slate-300/80">{stateText}</p>
            </div>
          </div>
          <p className="mt-3 hidden sm:block rounded-lg bg-black/25 px-2.5 py-2 text-xs leading-relaxed text-slate-100/90">
            {coachingText}
          </p>
        </div>
      </div>

      <div className="absolute bottom-1.5 left-1.5 lg:bottom-3 lg:left-3 rounded-lg border border-border bg-card/90 px-3 py-1.5 backdrop-blur-sm">
        <p className="font-heading text-xs font-semibold leading-tight text-foreground">
          {name}{firm ? ` · ${firm}` : ''}
        </p>
        <p className="text-[10px] leading-tight text-muted-fg">
          {agentName
            ? `${agentName}${firm ? ` · ${firm}` : ''}`
            : firm
              ? 'Senior Interviewer'
              : `Interviewer · ${BRAND_NAME}`}
        </p>
      </div>

      {speaking && (
        <div className="absolute bottom-1.5 right-1.5 lg:bottom-4 lg:right-3 flex items-end gap-[3px]" style={{ height: '26px' }}>
          {(
            [
              ['ab1', '0ms'],
              ['ab2', '100ms'],
              ['ab3', '50ms'],
              ['ab4', '160ms'],
              ['ab5', '75ms'],
            ] as [string, string][]
          ).map(([anim, delay], i) => (
            <div
              key={i}
              className="w-[3px] rounded-full"
              style={{
                height: '4px',
                animation: `${anim} 0.75s ease-in-out infinite`,
                animationDelay: delay,
                background: profile.accent,
                opacity: presencePulse ? 1 : 0.8,
              }}
            />
          ))}
        </div>
      )}

      {listening && !speaking && (
        <div className="absolute bottom-1.5 right-1.5 lg:bottom-4 lg:right-3 flex items-center gap-1.5">
          <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-quaternary" />
          <span className="text-[10px] font-medium text-quaternary">Listening</span>
        </div>
      )}
    </div>
  )
}
