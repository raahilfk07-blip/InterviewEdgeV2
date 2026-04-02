'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Upload, FileText, Briefcase, GraduationCap, Trash2, RefreshCw,
  CheckCircle2, ArrowRight, Loader2, AlertCircle, X, ChevronDown, ChevronUp,
  FolderKanban, ClipboardList,
} from 'lucide-react'
import clsx from 'clsx'
import {
  saveCV,
  getCV,
  clearCV,
  normalizeCVData,
  type CVData,
  type CVExperience,
  type CVProject,
  type CVScreening,
  type CVRoleScreenMemo,
  type CVParseQuality,
} from '@/lib/cv-store'
import { clearCVQuestions, clearCVMockQueue } from '@/lib/cv-questions-store'
import type { InterviewType } from '@/lib/types'
import type { CVBulletInsight } from '@/lib/cv-store'
import { AppPageShell } from '@/components/AppPageShell'
import { fetchWithRetry, readJsonResponse } from '@/lib/api-client'
import { useUser } from '@/hooks/useUser'
import { memo, callout } from '@/lib/content-emphasis'

type PageState = 'checking' | 'empty' | 'uploading' | 'loaded' | 'error'

const MEMO_TRACKS: { value: InterviewType; label: string; short: string }[] = [
  { value: 'IB', label: 'Investment Banking', short: 'IB' },
  { value: 'PE', label: 'Private Equity', short: 'PE' },
  { value: 'AM', label: 'Asset Management', short: 'AM' },
  { value: 'HF', label: 'Hedge Fund', short: 'HF' },
  { value: 'Consulting', label: 'Consulting', short: 'Cons' },
]

const PROJECT_TIER_STYLES: Record<string, string> = {
  standout: 'bg-accent/15 text-accent border-accent/30',
  solid: 'bg-steel/10 text-steel border-steel/25',
  thin: 'bg-warning/10 text-warning border-warning/25',
  superficial: 'bg-muted text-muted-fg border-border',
}

const EXPERIENCE_TYPE_COLORS: Record<string, string> = {
  'Investment Banking': 'text-foreground bg-muted border-border',
  'Private Equity': 'text-primary-light bg-primary/8 border-primary/15',
  'Asset Management': 'text-steel bg-steel/10 border-steel/25',
  'Hedge Fund': 'text-primary-light bg-surface border-border',
  'Consulting': 'text-steel-light bg-steel/8 border-steel/20',
  'Law': 'text-muted-fg bg-muted border-border',
  'default': 'text-muted-fg bg-muted border-border',
}

function insightForIndex(insights: CVBulletInsight[] | undefined, i: number) {
  return insights?.find((x) => x.bulletIndex === i)
}

function ExperienceCard({ exp }: { exp: CVExperience }) {
  const [open, setOpen] = useState(false)
  const typeColor = EXPERIENCE_TYPE_COLORS[exp.type] || EXPERIENCE_TYPE_COLORS.default
  const sig = exp.experienceSignal
  return (
    <div className={clsx(
      'rounded-2xl border-2 border-foreground/20 bg-card shadow-soft transition-all',
      exp.interviewable ? '' : 'opacity-70'
    )}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-3 p-4 text-left"
      >
        <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-surface">
          <Briefcase className="h-4 w-4 text-slate-400" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-bold text-foreground">{exp.role}</span>
            {exp.interviewable && (
              <span className="rounded-full bg-steel/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-steel">
                Interviewable
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="font-medium text-slate-800">{exp.company}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-600">{exp.startDate} — {exp.endDate}</span>
          </div>
            <span className={clsx(
            'mt-1.5 inline-block rounded-full border px-2 py-0.5 text-[10px] font-semibold',
            typeColor
          )}>
            {exp.type}
          </span>
          {sig && (
            <span className="mt-1.5 ml-1 inline-block rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-fg">
              {sig === 'anchor' ? 'Anchor role' : sig === 'solid' ? 'Solid' : 'Thin signal'}
            </span>
          )}
          {exp.dateOverlapNote && (
            <span className="mt-1.5 block text-[11px] text-warning">{exp.dateOverlapNote}</span>
          )}
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 flex-shrink-0 text-slate-500 mt-1" />
        ) : (
          <ChevronDown className="h-4 w-4 flex-shrink-0 text-slate-500 mt-1" />
        )}
      </button>

      {open && (
        <div className="border-t border-border px-4 pb-4 pt-3">
          {exp.bullets.length > 0 && (
            <ul className="mb-3 space-y-3">
              {exp.bullets.map((b, i) => {
                const ins = insightForIndex(exp.bulletInsights, i)
                return (
                  <li key={i} className="text-sm leading-relaxed text-foreground">
                    <div className="flex gap-2.5">
                      <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-steel/70" aria-hidden />
                      <span>{b}</span>
                    </div>
                    {ins && (
                      <div className="ml-4 mt-1.5 flex flex-wrap gap-1.5 text-[11px] text-muted-fg">
                        {ins.hasQuant && (
                          <span className="rounded bg-steel/10 px-1.5 py-0.5 font-medium text-steel">Quant</span>
                        )}
                        {ins.vagueOrThin && (
                          <span className="rounded bg-warning/10 px-1.5 py-0.5 font-medium text-warning">Verify</span>
                        )}
                        <span
                          className={clsx(
                            'rounded px-1.5 py-0.5 font-medium',
                            ins.signal === 'high' && 'bg-steel/10 text-steel',
                            ins.signal === 'medium' && 'bg-muted text-muted-fg',
                            ins.signal === 'low' && 'bg-muted/80 text-muted-fg'
                          )}
                        >
                          Signal: {ins.signal}
                        </span>
                        {ins.pressurePoint && (
                          <span className="text-foreground">Probe: {ins.pressurePoint}</span>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
          {exp.skills.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {exp.skills.map((s) => (
                <span key={s} className="rounded-lg bg-muted px-2 py-0.5 text-xs text-slate-600">
                  {s}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function ProjectCard({ proj }: { proj: CVProject }) {
  const [open, setOpen] = useState(false)
  const sig = proj.interviewSignal
  const tierStyle =
    sig?.tier && PROJECT_TIER_STYLES[sig.tier] ? PROJECT_TIER_STYLES[sig.tier] : PROJECT_TIER_STYLES.solid
  return (
    <div className="rounded-2xl border-2 border-foreground/20 bg-card shadow-soft transition-all">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start gap-3 p-4 text-left"
      >
        <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-accent/10">
          <FolderKanban className="h-4 w-4 text-accent" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="font-bold text-foreground">{proj.name}</span>
            {sig?.tier && (
              <span
                className={clsx(
                  'rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide',
                  tierStyle
                )}
              >
                {sig.tier}
              </span>
            )}
          </div>
          {sig?.oneLine && (
            <p className="mb-1.5 text-xs leading-snug text-muted-fg">{sig.oneLine}</p>
          )}
          <div className="text-sm text-slate-600">
            {proj.kind}
            {proj.orgOrCourse ? ` · ${proj.orgOrCourse}` : ''}
            {proj.dateRange ? ` · ${proj.dateRange}` : ''}
          </div>
        </div>
        {open ? (
          <ChevronUp className="mt-1 h-4 w-4 flex-shrink-0 text-slate-500" />
        ) : (
          <ChevronDown className="mt-1 h-4 w-4 flex-shrink-0 text-slate-500" />
        )}
      </button>
      {open && (
        <div className="border-t border-border px-4 pb-4 pt-2">
          {sig?.impresses && (
            <p className="mb-2 text-sm text-steel">
              <span className="font-semibold text-foreground">Strong: </span>
              {sig.impresses}
            </p>
          )}
          {sig?.thinOrRisky && (
            <p className="mb-2 text-sm text-warning">
              <span className="font-semibold text-foreground">Thin / verify: </span>
              {sig.thinOrRisky}
            </p>
          )}
          {sig?.independentThinking && (
            <p className="mb-3 text-sm text-muted-fg">
              <span className="font-semibold text-foreground">Independent thinking: </span>
              {sig.independentThinking}
            </p>
          )}
          {sig?.stressTests && sig.stressTests.length > 0 && (
            <ul className="mb-3 space-y-1 rounded-lg border border-border bg-muted/40 p-3 text-xs text-foreground">
              <li className={`${memo.kicker} mb-3 text-muted-fg`}>Stress-test in interview</li>
              {sig.stressTests.map((t, i) => (
                <li key={i} className="flex gap-2 leading-relaxed">
                  <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-steel/70" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          )}
          {proj.context && <p className="mb-3 text-sm leading-relaxed text-foreground">{proj.context}</p>}
          {proj.bullets.length > 0 && (
            <ul className="mb-3 space-y-2">
              {proj.bullets.map((b, i) => (
                <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
                  <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-steel/70" aria-hidden />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            {(proj.technologies ?? []).map((t) => (
              <span key={t} className="rounded-lg bg-muted px-2 py-0.5 text-xs text-slate-600">
                {t}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function MemoList({ items, icon }: { items: string[]; icon: 'dot' | 'arrow' }) {
  if (items.length === 0) return null
  return (
    <ul className="space-y-2.5">
      {items.map((s, i) => (
        <li key={`${i}-${s.slice(0, 48)}`} className="flex gap-2.5 text-sm leading-relaxed text-foreground">
          {icon === 'dot' ? (
            <span className="mt-2 h-1 w-1 flex-shrink-0 rounded-full bg-steel" aria-hidden />
          ) : (
            <span className="mt-1.5 font-semibold text-warning" aria-hidden>
              →
            </span>
          )}
          <span>{s}</span>
        </li>
      ))}
    </ul>
  )
}

function RoleMemoSection({ memo: m }: { memo: CVRoleScreenMemo }) {
  return (
    <div className="space-y-4 rounded-xl border border-border bg-muted/30 p-4">
      <div>
        <p className={`${memo.kicker} mb-2 text-muted-fg`}>{m.screenLabel}</p>
        <p className={`${memo.body} text-foreground`}>{m.narrative}</p>
      </div>
      {m.weightedSignals.length > 0 && (
        <div>
          <p className={`${memo.kicker} mb-2 text-steel`}>This track weights</p>
          <MemoList items={m.weightedSignals} icon="dot" />
        </div>
      )}
      {m.trackConcerns.length > 0 && (
        <div>
          <p className={`${memo.kicker} mb-2 text-warning`}>Track concerns</p>
          <MemoList items={m.trackConcerns} icon="arrow" />
        </div>
      )}
      {m.firstRoundPriorities.length > 0 && (
        <div>
          <p className={`${memo.kicker} mb-2 text-accent`}>First-round priorities</p>
          <MemoList items={m.firstRoundPriorities} icon="dot" />
        </div>
      )}
    </div>
  )
}

function ScreeningPanel({
  screening,
  parseQuality,
}: {
  screening: CVScreening
  parseQuality?: CVParseQuality | null
}) {
  const [track, setTrack] = useState<InterviewType>('IB')
  const roleMemo = screening.roleMemos?.[track]
  const signalList =
    screening.strongestSignals.length > 0 ? screening.strongestSignals : screening.strengths
  const hasFiv =
    screening.explicitFacts.length > 0 ||
    screening.reasonableInferences.length > 0 ||
    screening.verificationPoints.length > 0

  const hasExec =
    screening.overallProfile ||
    screening.firstImpressionHiringRead ||
    screening.trajectoryStrength ||
    screening.overclaimRisk
  const hasPressureBlock =
    (screening.selectiveFirmObjections?.length ?? 0) > 0 ||
    (screening.interviewPressurePoints?.length ?? 0) > 0 ||
    (screening.scepticalInterviewerWorries?.length ?? 0) > 0
  const hasAngles =
    (screening.anglesToLeanInto?.length ?? 0) > 0 || (screening.areasToDefend?.length ?? 0) > 0
  const hasPrepHooks =
    (screening.topInterviewStories?.length ?? 0) > 0 ||
    (screening.bulletsProbingRisk?.length ?? 0) > 0 ||
    (screening.whereNeedNumbers?.length ?? 0) > 0 ||
    screening.mostDefensibleExperience ||
    screening.leastConvincingLine ||
    screening.narrativeStrengthNote ||
    screening.differentiationNote

  return (
    <div className="mb-8 rounded-2xl border-2 border-foreground bg-card p-5 shadow-pop sm:p-6">
      {parseQuality && parseQuality.confidence !== 'high' && (
        <div
          className={clsx(
            'mb-4 rounded-xl border px-4 py-3 text-sm',
            parseQuality.confidence === 'low'
              ? 'border-warning/40 bg-warning/10 text-foreground'
              : 'border-border bg-muted/60 text-foreground'
          )}
        >
          <p className={`${memo.kicker} mb-1 text-muted-fg`}>
            Extraction confidence: {parseQuality.confidence}
          </p>
          {parseQuality.note && <p className="leading-relaxed">{parseQuality.note}</p>}
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-accent" aria-hidden />
            <h2 className="font-heading text-sm font-bold uppercase tracking-widest text-muted-fg">
              Screening memo
            </h2>
          </div>
          <p className="text-xs text-muted-fg">
            First-pass notes — facts, inferences, and what to verify in interview.
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          {screening.candidateArchetype && (
            <span className="inline-flex w-fit rounded-full border border-steel/25 bg-steel/5 px-3 py-1 text-xs font-semibold text-steel">
              {screening.candidateArchetype}
            </span>
          )}
          {screening.interviewReadiness && screening.interviewReadiness.level && (
            <span
              className="inline-flex w-fit rounded-full border border-foreground/20 bg-muted px-3 py-1 text-[11px] font-semibold text-foreground"
              title={screening.interviewReadiness.rationale}
            >
              Readiness: {screening.interviewReadiness.level}
            </span>
          )}
        </div>
      </div>

      <p className={`${memo.body} mb-4 max-w-prose border-l-2 border-steel/30 pl-4`}>{screening.oneLineSummary}</p>

      {hasExec && (
        <div className="mb-6 grid gap-4 lg:grid-cols-2">
          {screening.overallProfile && (
            <div className={callout.neutral}>
              <p className={`${memo.kicker} mb-2 text-foreground`}>Overall profile</p>
              <p className={`${memo.body} text-foreground`}>{screening.overallProfile}</p>
            </div>
          )}
          {screening.firstImpressionHiringRead && (
            <div className={callout.neutral}>
              <p className={`${memo.kicker} mb-2 text-muted-fg`}>First-pass hiring read</p>
              <p className={`${memo.body} text-foreground`}>{screening.firstImpressionHiringRead}</p>
            </div>
          )}
          {screening.trajectoryStrength && (
            <div className={callout.neutral}>
              <p className={`${memo.kicker} mb-2 text-steel`}>Trajectory</p>
              <p className={`${memo.body} text-foreground`}>{screening.trajectoryStrength}</p>
            </div>
          )}
          {screening.overclaimRisk && (
            <div className={callout.caution}>
              <p className={`${memo.kicker} mb-2 text-warning`}>Overclaim / evidence risk</p>
              <p className={`${memo.body} text-foreground`}>{screening.overclaimRisk}</p>
            </div>
          )}
        </div>
      )}

      {screening.interviewReadiness?.rationale && (
        <p className={`${memo.bodySecondary} mb-6 max-w-prose`}>{screening.interviewReadiness.rationale}</p>
      )}

      {(screening.biggestInterviewRisk ||
        screening.mostDifferentiatedAsset ||
        screening.weakestClaimToProbe ||
        screening.strongestBullet) && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {screening.mostDifferentiatedAsset && (
            <div className={callout.positive}>
              <p className={`${memo.kicker} mb-2 text-steel`}>Differentiated asset</p>
              <p className="text-sm leading-relaxed text-foreground">{screening.mostDifferentiatedAsset}</p>
            </div>
          )}
          {screening.biggestInterviewRisk && (
            <div className={callout.caution}>
              <p className={`${memo.kicker} mb-2 text-warning`}>Biggest interview risk</p>
              <p className="text-sm leading-relaxed text-foreground">{screening.biggestInterviewRisk}</p>
            </div>
          )}
          {screening.strongestBullet && (
            <div className={callout.neutral}>
              <p className={`${memo.kicker} mb-2 text-muted-fg`}>Strongest bullet</p>
              <p className="text-sm leading-relaxed text-foreground">{screening.strongestBullet}</p>
            </div>
          )}
          {screening.weakestClaimToProbe && (
            <div className={callout.caution}>
              <p className={`${memo.kicker} mb-2 text-warning`}>Weakest claim</p>
              <p className="text-sm leading-relaxed text-foreground">{screening.weakestClaimToProbe}</p>
            </div>
          )}
        </div>
      )}

      {screening.evidenceStrengthNote && (
        <div className={`${callout.neutral} mb-6`}>
          <p className={`${memo.kicker} mb-2 text-muted-fg`}>Evidence strength</p>
          <p className="text-sm leading-relaxed text-foreground">{screening.evidenceStrengthNote}</p>
        </div>
      )}

      {(screening.unusuallyStrong || screening.inflatedThinUnderEvidenced) && (
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {screening.unusuallyStrong && (
            <div className={callout.positive}>
              <p className={`${memo.kicker} mb-2 text-steel`}>Unusually strong on paper</p>
              <p className="text-sm leading-relaxed text-foreground">{screening.unusuallyStrong}</p>
            </div>
          )}
          {screening.inflatedThinUnderEvidenced && (
            <div className={callout.caution}>
              <p className={`${memo.kicker} mb-2 text-warning`}>Thin, inflated, or under-evidenced</p>
              <p className="text-sm leading-relaxed text-foreground">{screening.inflatedThinUnderEvidenced}</p>
            </div>
          )}
        </div>
      )}

      {hasPressureBlock && (
        <div className="mb-6 grid gap-4 lg:grid-cols-3">
          {(screening.selectiveFirmObjections?.length ?? 0) > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className={`${memo.kicker} mb-3 text-warning`}>Selective-firm objections</p>
              <MemoList items={screening.selectiveFirmObjections ?? []} icon="arrow" />
            </div>
          )}
          {(screening.interviewPressurePoints?.length ?? 0) > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className={`${memo.kicker} mb-3 text-foreground`}>Interview pressure points</p>
              <MemoList items={screening.interviewPressurePoints ?? []} icon="arrow" />
            </div>
          )}
          {(screening.scepticalInterviewerWorries?.length ?? 0) > 0 && (
            <div className="rounded-xl border border-border bg-card p-4">
              <p className={`${memo.kicker} mb-3 text-muted-fg`}>Sceptical interviewer worries</p>
              <MemoList items={screening.scepticalInterviewerWorries ?? []} icon="arrow" />
            </div>
          )}
        </div>
      )}

      {hasAngles && (
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          {(screening.anglesToLeanInto?.length ?? 0) > 0 && (
            <div className={callout.positive}>
              <p className={`${memo.kicker} mb-3 text-steel`}>Strongest angles to lean into</p>
              <MemoList items={screening.anglesToLeanInto ?? []} icon="dot" />
            </div>
          )}
          {(screening.areasToDefend?.length ?? 0) > 0 && (
            <div className={callout.caution}>
              <p className={`${memo.kicker} mb-3 text-warning`}>Weakest areas to defend</p>
              <MemoList items={screening.areasToDefend ?? []} icon="arrow" />
            </div>
          )}
        </div>
      )}

      {hasPrepHooks && (
        <div className="mb-6 rounded-2xl border border-steel/20 bg-steel/[0.04] p-5">
          <p className={`${memo.kicker} mb-4 text-steel`}>Interview prep hooks</p>
          <div className="grid gap-4 lg:grid-cols-2">
            {(screening.topInterviewStories?.length ?? 0) > 0 && (
              <div>
                <p className={`${memo.kicker} mb-2 text-muted-fg`}>Strongest 3 stories on your CV</p>
                <ol className="list-decimal space-y-2 pl-4 text-sm leading-relaxed text-foreground">
                  {(screening.topInterviewStories ?? []).map((t, i) => (
                    <li key={`${i}-${t.slice(0, 24)}`}>{t}</li>
                  ))}
                </ol>
              </div>
            )}
            {(screening.bulletsProbingRisk?.length ?? 0) > 0 && (
              <div>
                <p className={`${memo.kicker} mb-2 text-warning`}>Lines most likely to attract probing</p>
                <MemoList items={screening.bulletsProbingRisk ?? []} icon="arrow" />
              </div>
            )}
            {(screening.whereNeedNumbers?.length ?? 0) > 0 && (
              <div>
                <p className={`${memo.kicker} mb-2 text-muted-fg`}>Where you need numbers</p>
                <MemoList items={screening.whereNeedNumbers ?? []} icon="dot" />
              </div>
            )}
            {(screening.mostDefensibleExperience || screening.leastConvincingLine) && (
              <div className="space-y-3">
                {screening.mostDefensibleExperience && (
                  <div className={callout.positive}>
                    <p className={`${memo.kicker} mb-2 text-steel`}>Most defensible experience</p>
                    <p className="text-sm text-foreground">{screening.mostDefensibleExperience}</p>
                  </div>
                )}
                {screening.leastConvincingLine && (
                  <div className={callout.caution}>
                    <p className={`${memo.kicker} mb-2 text-warning`}>Least convincing line</p>
                    <p className="text-sm text-foreground">{screening.leastConvincingLine}</p>
                  </div>
                )}
              </div>
            )}
            {(screening.narrativeStrengthNote || screening.differentiationNote) && (
              <div className="space-y-3 lg:col-span-2">
                {screening.narrativeStrengthNote && (
                  <p className={`${memo.bodySecondary}`}>
                    <span className="font-semibold text-foreground">Narrative: </span>
                    {screening.narrativeStrengthNote}
                  </p>
                )}
                {screening.differentiationNote && (
                  <p className={`${memo.bodySecondary}`}>
                    <span className="font-semibold text-foreground">Differentiation: </span>
                    {screening.differentiationNote}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {hasFiv && (
        <div className="mb-6 grid gap-3 lg:grid-cols-3">
          <div className="rounded-xl border border-border bg-card p-4">
            <p className={`${memo.kicker} mb-3 text-foreground`}>Explicit facts</p>
            <MemoList items={screening.explicitFacts} icon="dot" />
            {screening.explicitFacts.length === 0 && (
              <p className="text-xs text-muted-fg">Re-upload CV for full fact layer.</p>
            )}
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className={`${memo.kicker} mb-3 text-steel`}>Reasonable inferences</p>
            <MemoList items={screening.reasonableInferences} icon="dot" />
            {screening.reasonableInferences.length === 0 && (
              <p className="text-xs text-muted-fg">Re-upload CV for inference layer.</p>
            )}
          </div>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className={`${memo.kicker} mb-3 text-warning`}>Verify / challenge</p>
            <MemoList items={screening.verificationPoints} icon="arrow" />
            {screening.verificationPoints.length === 0 && (
              <p className="text-xs text-muted-fg">Re-upload CV for verification layer.</p>
            )}
          </div>
        </div>
      )}

      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {signalList.length > 0 && (
          <div className={callout.positive}>
            <p className={`${memo.kicker} mb-3 text-steel`}>Strongest signals</p>
            <MemoList items={signalList} icon="dot" />
          </div>
        )}
        {screening.gapsOrConcerns.length > 0 && (
          <div className={callout.caution}>
            <p className={`${memo.kicker} mb-3 text-warning`}>To probe</p>
            <MemoList items={screening.gapsOrConcerns} icon="arrow" />
          </div>
        )}
      </div>

      <div className="mb-6">
        <p className={`${memo.kicker} mb-3 text-muted-fg`}>By interview track</p>
        <p className="mb-3 text-xs text-muted-fg">
          Same CV — how a screener in each track reads it.
        </p>
        <div className="flex flex-wrap gap-1.5">
          {MEMO_TRACKS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setTrack(t.value)}
              className={clsx(
                'rounded-full border px-3 py-1.5 text-xs font-semibold transition',
                track === t.value
                  ? 'border-foreground bg-accent/15 text-foreground'
                  : 'border-border bg-muted/50 text-muted-fg hover:border-foreground/40'
              )}
            >
              {t.short}
            </button>
          ))}
        </div>
        <div className="mt-4">
          {roleMemo ? (
            <RoleMemoSection memo={roleMemo} />
          ) : (
            <p className="rounded-xl border border-dashed border-border bg-muted/20 p-4 text-sm text-muted-fg">
              No role-specific memo for this track yet. Re-upload your CV to refresh screening, or use CV practice
              — questions still use your {track} track selection.
            </p>
          )}
        </div>
      </div>

      {(screening.credibilityChecks.length > 0 ||
        screening.topicsToStressTest.length > 0 ||
        screening.likelyQuestionThemes.length > 0) && (
        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          {screening.credibilityChecks.length > 0 && (
            <div className="rounded-xl border border-border p-4">
              <p className={`${memo.kicker} mb-2 text-muted-fg`}>Credibility checks</p>
              <MemoList items={screening.credibilityChecks} icon="dot" />
            </div>
          )}
          {screening.topicsToStressTest.length > 0 && (
            <div className="rounded-xl border border-border p-4">
              <p className={`${memo.kicker} mb-2 text-muted-fg`}>Stress-test topics</p>
              <MemoList items={screening.topicsToStressTest} icon="dot" />
            </div>
          )}
          {screening.likelyQuestionThemes.length > 0 && (
            <div className="rounded-xl border border-border p-4 sm:col-span-1">
              <p className={`${memo.kicker} mb-2 text-muted-fg`}>Likely themes</p>
              <ul className="flex flex-wrap gap-1.5">
                {screening.likelyQuestionThemes.map((th, i) => (
                  <li
                    key={`${i}-${th.slice(0, 32)}`}
                    className="rounded-lg border border-steel/20 bg-steel/[0.06] px-2 py-1 text-[11px] font-medium text-foreground"
                  >
                    {th}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function UploadZone({
  onFile,
  uploading,
}: {
  onFile: (file: File) => void
  uploading: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  const [pendingFile, setPendingFile] = useState<File | null>(null)

  function handleDrop(e: React.DragEvent) {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) setPendingFile(file)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (file) setPendingFile(file)
  }

  function handleUpload() {
    if (pendingFile) onFile(pendingFile)
  }

  const formatBytes = (n: number) =>
    n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`

  return (
    <div className="flex flex-col gap-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => !pendingFile && inputRef.current?.click()}
        className={clsx(
          'flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-12 text-center transition cursor-pointer',
          dragging ? 'border-accent bg-accent/10' : 'border-2 border-foreground/30 bg-card hover:border-foreground/60',
          pendingFile && 'pointer-events-none'
        )}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-foreground/20 bg-muted">
          <Upload className="h-6 w-6 text-accent" />
        </div>
        <div>
          <p className="font-heading font-semibold text-foreground">Drop your CV here</p>
          <p className="mt-1 text-sm text-slate-600">PDF, DOCX, or TXT · Max 5MB</p>
        </div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
          className="hidden"
          onChange={handleFileChange}
        />
      </div>

      {pendingFile && !uploading && (
        <div className="flex items-center gap-3 rounded-xl border-2 border-foreground bg-card p-4 shadow-soft">
          <FileText className="h-5 w-5 flex-shrink-0 text-accent" />
          <div className="flex-1 min-w-0">
            <p className="truncate font-medium text-foreground">{pendingFile.name}</p>
            <p className="text-xs text-slate-500">{formatBytes(pendingFile.size)}</p>
          </div>
          <button
            onClick={() => setPendingFile(null)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-surface hover:text-white transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {pendingFile && (
        <button
          onClick={handleUpload}
          disabled={uploading}
          className="btn-pop flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent py-3 font-heading font-bold text-white shadow-pop transition hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {uploading ? (
            <><Loader2 className="h-4 w-4 animate-spin" /> Analysing your CV…</>
          ) : (
            <><Upload className="h-4 w-4" /> Upload and Analyse</>
          )}
        </button>
      )}
    </div>
  )
}

export default function CVPage() {
  const router = useRouter()
  const { user, loading: authLoading } = useUser()
  const [state, setState] = useState<PageState>('checking')
  const [cvData, setCVData] = useState<CVData | null>(null)
  const [uploadingMsg, setUploadingMsg] = useState('Reading your CV…')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    if (authLoading) return

    async function load() {
      if (user) {
        try {
          const res = await fetch('/api/cv-data')
          if (res.ok) {
            const j = (await res.json()) as { cv: CVData | null }
            if (j.cv) {
              saveCV(j.cv, user.id)
              setCVData(j.cv)
              setState('loaded')
              return
            }
          }
        } catch {
          /* fall through to local */
        }
      }

      const existing = getCV(user?.id ?? null)
      if (existing) {
        setCVData(existing)
        setState('loaded')
      } else {
        setState('empty')
      }
    }

    void load()
  }, [authLoading, user])

  const handleFile = useCallback(async (file: File) => {
    setState('uploading')
    setUploadingMsg('Reading your CV…')
    setErrorMsg('')

    const timer = setTimeout(() => setUploadingMsg('Extracting your experiences…'), 2500)

    try {
      const formData = new FormData()
      formData.append('cv', file)
      const res = await fetchWithRetry('/api/parse-cv', { method: 'POST', body: formData }, 2, 120_000)
      clearTimeout(timer)

      const parsed = await readJsonResponse<CVData>(res)
      const cv = normalizeCVData({ ...parsed, uploadedAt: new Date().toISOString() })
      clearCVQuestions(user?.id ?? null)
      clearCVMockQueue(user?.id ?? null)
      saveCV(cv, user?.id ?? null)
      if (user) {
        const sync = await fetch('/api/cv-data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(cv),
        })
        if (!sync.ok) {
          setErrorMsg('CV was parsed but could not be saved to your account. It is stored on this device only.')
        }
      }
      setCVData(cv)
      setState('loaded')
    } catch (err) {
      clearTimeout(timer)
      setErrorMsg(err instanceof Error ? err.message : 'Failed to process CV')
      setState('error')
    }
  }, [user])

  async function handleDelete() {
    if (!confirm('Remove your CV data? This cannot be undone.')) return
    clearCVQuestions(user?.id ?? null)
    clearCVMockQueue(user?.id ?? null)
    clearCV(user?.id ?? null)
    if (user) {
      await fetch('/api/cv-data', { method: 'DELETE' })
    }
    setCVData(null)
    setState('empty')
  }

  if (state === 'checking' || authLoading) {
    return (
      <AppPageShell maxWidth="lg" className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
      </AppPageShell>
    )
  }

  if (state === 'uploading') {
    return (
      <AppPageShell maxWidth="lg" className="flex flex-col items-center justify-center gap-6 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-foreground bg-card shadow-pop">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
        <div>
          <h2 className="font-heading text-xl font-extrabold text-foreground">{uploadingMsg}</h2>
          <p className="mt-1 text-sm text-slate-700">We are reading your CV and extracting your experiences.</p>
        </div>
      </AppPageShell>
    )
  }

  if (state === 'error') {
    return (
      <AppPageShell maxWidth="lg" className="py-16 text-center">
        <div className="mb-5 flex h-14 w-14 mx-auto items-center justify-center rounded-2xl border-2 border-danger/40 bg-danger/10">
          <AlertCircle className="h-7 w-7 text-danger" />
        </div>
        <h2 className="font-heading mb-2 text-xl font-extrabold text-foreground">Upload failed</h2>
        <p className="mb-6 text-slate-700">{errorMsg}</p>
        <button
          type="button"
          onClick={() => setState('empty')}
          className="btn-pop rounded-full border-2 border-foreground bg-accent px-6 py-3 font-heading font-bold text-white shadow-pop"
        >
          Try again
        </button>
      </AppPageShell>
    )
  }

  if (state === 'empty') {
    return (
      <AppPageShell maxWidth="xl">
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-muted px-4 py-1.5 text-sm font-semibold text-foreground">
            CV-based interview practice
          </div>
          <h1 className="font-heading text-3xl font-extrabold text-foreground sm:text-4xl">Upload your CV</h1>
          <p className="mx-auto mt-3 max-w-md text-slate-700">
            Get questions based on your actual experience. The AI reads your CV and asks the
            questions a real interviewer would ask after reading it.
          </p>
        </div>

        <UploadZone onFile={handleFile} uploading={false} />

        <div className="mt-8 rounded-2xl border-2 border-foreground bg-card p-5 text-sm shadow-pop sm:p-6">
          <p className="mb-3 font-heading text-sm font-semibold text-foreground">How it works</p>
          <ol className="list-none space-y-3 border-l-2 border-steel/25 pl-4 text-slate-800">
            <li className="relative pl-1">
              <span className="absolute -left-[1.15rem] top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-steel/30 bg-steel/10 text-[10px] font-bold text-steel">
                1
              </span>
              We read your CV like a campus recruiter: experiences, projects, and a firm-style screen.
            </li>
            <li className="relative pl-1">
              <span className="absolute -left-[1.15rem] top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-steel/30 bg-steel/10 text-[10px] font-bold text-steel">
                2
              </span>
              You select your target interview type (IB, PE, AM, HF, or Consulting).
            </li>
            <li className="relative pl-1">
              <span className="absolute -left-[1.15rem] top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-steel/30 bg-steel/10 text-[10px] font-bold text-steel">
                3
              </span>
              The AI generates questions referencing your specific roles and bullet points.
            </li>
            <li className="relative pl-1">
              <span className="absolute -left-[1.15rem] top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-steel/30 bg-steel/10 text-[10px] font-bold text-steel">
                4
              </span>
              Practice as you would in a real first-round interview.
            </li>
          </ol>
          <p className="mt-4 text-xs leading-relaxed text-muted-fg">
            {user
              ? ' Signed-in users: your parsed CV is saved to your account so you can use it on any device.'
              : ' Without signing in, CV data stays in this browser only and is not synced to your account.'}
          </p>
        </div>
      </AppPageShell>
    )
  }

  // Loaded state
  const interviewableCount = cvData!.experiences.filter((e) => e.interviewable).length
  const projectCount = cvData!.projects.filter((p) => p.interviewable).length

  return (
    <AppPageShell maxWidth="3xl">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="mb-2 flex w-fit items-center gap-2 rounded-full border border-steel/30 bg-steel/10 px-3 py-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-steel" />
            <span className="text-xs font-semibold text-foreground">CV uploaded</span>
          </div>
          <h1 className="font-heading text-2xl font-extrabold text-foreground sm:text-3xl">{cvData!.name}</h1>
          {(cvData!.university || cvData!.degree) && (
            <div className="mt-1 flex items-center gap-2 text-sm text-slate-600">
              <GraduationCap className="h-4 w-4" />
              <span>
                {cvData!.degree && <>{cvData!.degree}</>}
                {cvData!.degree && cvData!.university && ' · '}
                {cvData!.university && <>{cvData!.university}</>}
                {cvData!.graduationYear && ` · ${cvData!.graduationYear}`}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDelete}
            className="flex items-center gap-1.5 rounded-xl border-2 border-foreground/30 px-3 py-2 text-xs font-semibold text-muted-fg transition hover:border-danger hover:text-danger"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete
          </button>
          <button
            type="button"
            onClick={() => setState('empty')}
            className="flex items-center gap-1.5 rounded-xl border-2 border-foreground/30 px-3 py-2 text-xs font-semibold text-muted-fg transition hover:border-foreground hover:text-foreground"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Re-upload
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border-2 border-foreground bg-card p-4 text-center shadow-soft">
          <div className="font-heading text-2xl font-extrabold text-foreground">{cvData!.experiences.length}</div>
          <div className="text-xs text-muted-fg">Experiences</div>
        </div>
        <div className="rounded-xl border-2 border-foreground bg-card p-4 text-center shadow-soft">
          <div className="font-heading text-2xl font-extrabold text-foreground">{cvData!.projects.length}</div>
          <div className="text-xs text-muted-fg">Projects</div>
        </div>
        <div className="rounded-xl border-2 border-foreground bg-card p-4 text-center shadow-soft">
          <div className="font-heading text-2xl font-extrabold text-foreground">{interviewableCount}</div>
          <div className="text-xs text-muted-fg">Interviewable roles</div>
        </div>
        <div className="rounded-xl border-2 border-foreground bg-card p-4 text-center shadow-soft">
          <div className="font-heading text-2xl font-extrabold text-foreground">{cvData!.skills?.length ?? 0}</div>
          <div className="text-xs text-muted-fg">Skills</div>
        </div>
      </div>

      {cvData!.screening && (
        <ScreeningPanel screening={cvData!.screening} parseQuality={cvData!.parseQuality} />
      )}

      {/* Start practice CTA */}
      <button
        type="button"
        onClick={() => router.push('/cv/practice')}
        className="btn-pop mb-8 flex w-full items-center justify-center gap-2 rounded-full border-2 border-foreground bg-accent px-6 py-4 font-heading text-lg font-bold text-white shadow-pop"
      >
        Start CV practice
        <ArrowRight className="h-5 w-5" />
      </button>

      {/* Projects */}
      {cvData!.projects.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-fg">
            Projects & builds
          </h2>
          <p className="mb-3 text-sm text-slate-600">
            Dissertations, coursework, hackathons, research — we use these for tailored technical and depth questions ({projectCount} flagged for deep interview).
          </p>
          <div className="flex flex-col gap-3">
            {cvData!.projects.map((proj) => (
              <ProjectCard key={proj.id} proj={proj} />
            ))}
          </div>
        </div>
      )}

      {/* Experiences */}
      <div className="mb-6">
        <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-fg">
          Work experience
        </h2>
        <div className="flex flex-col gap-3">
          {cvData!.experiences.map((exp) => (
            <ExperienceCard key={exp.id} exp={exp} />
          ))}
        </div>
      </div>

      {/* Skills */}
      {cvData!.skills && cvData!.skills.length > 0 && (
        <div className="mb-6">
          <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-fg">
            Skills identified
          </h2>
          <div className="flex flex-wrap gap-2">
            {cvData!.skills.map((s) => (
              <span key={s} className="rounded-lg border-2 border-foreground/20 bg-muted px-3 py-1 text-sm text-slate-800">
                {s}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Bottom CTA */}
      <div className="mt-6 rounded-2xl border-2 border-foreground bg-card p-5 text-center shadow-pop">
        <p className="mb-3 text-sm text-slate-700">
          {interviewableCount} interviewable role{interviewableCount !== 1 ? 's' : ''}
          {cvData!.projects.length > 0
            ? ` · ${cvData!.projects.length} project${cvData!.projects.length !== 1 ? 's' : ''} on file`
            : ''}
          . Questions mix experience, projects, and firm-style gaps — like a real first round.
        </p>
        <button
          type="button"
          onClick={() => router.push('/cv/practice')}
          className="btn-pop mx-auto flex items-center gap-2 rounded-full border-2 border-foreground bg-accent px-6 py-2.5 font-heading font-bold text-white shadow-pop"
        >
          Generate my questions
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </AppPageShell>
  )
}
