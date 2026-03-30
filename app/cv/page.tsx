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
} from '@/lib/cv-store'
import { AppPageShell } from '@/components/AppPageShell'
import { fetchWithRetry } from '@/lib/api-client'

type PageState = 'checking' | 'empty' | 'uploading' | 'loaded' | 'error'

const EXPERIENCE_TYPE_COLORS: Record<string, string> = {
  'Investment Banking': 'text-primary-light bg-primary/10 border-primary/20',
  'Private Equity': 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  'Asset Management': 'text-success bg-success/10 border-success/20',
  'Hedge Fund': 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20',
  'Consulting': 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  'Law': 'text-slate-700 bg-slate-200/80 border-slate-400/40',
  'default': 'text-slate-700 bg-muted border-border',
}

function ExperienceCard({ exp }: { exp: CVExperience }) {
  const [open, setOpen] = useState(false)
  const typeColor = EXPERIENCE_TYPE_COLORS[exp.type] || EXPERIENCE_TYPE_COLORS.default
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
              <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-success">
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
            <ul className="mb-3 space-y-1.5">
              {exp.bullets.map((b, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-700">
                  <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-slate-500" />
                  {b}
                </li>
              ))}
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
          <div className="mb-1 font-bold text-foreground">{proj.name}</div>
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
          {proj.context && <p className="mb-3 text-sm text-slate-700">{proj.context}</p>}
          {proj.bullets.length > 0 && (
            <ul className="mb-3 space-y-1.5">
              {proj.bullets.map((b, i) => (
                <li key={i} className="flex gap-2 text-sm text-slate-700">
                  <span className="mt-1.5 h-1 w-1 flex-shrink-0 rounded-full bg-slate-500" />
                  {b}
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

function ScreeningPanel({ screening }: { screening: CVScreening }) {
  return (
    <div className="mb-8 rounded-2xl border-2 border-foreground bg-card p-5 shadow-pop">
      <div className="mb-3 flex items-center gap-2">
        <ClipboardList className="h-5 w-5 text-accent" />
        <h2 className="font-heading text-sm font-bold uppercase tracking-widest text-muted-fg">
          Firm-style screen
        </h2>
      </div>
      <p className="mb-4 text-sm leading-relaxed text-slate-800">{screening.oneLineSummary}</p>
      {screening.candidateArchetype && (
        <p className="mb-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
          {screening.candidateArchetype}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {screening.strengths.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-bold text-success">Strengths</p>
            <ul className="space-y-1 text-sm text-slate-700">
              {screening.strengths.map((s) => (
                <li key={s}>· {s}</li>
              ))}
            </ul>
          </div>
        )}
        {screening.gapsOrConcerns.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-bold text-amber-700">To probe</p>
            <ul className="space-y-1 text-sm text-slate-700">
              {screening.gapsOrConcerns.map((s) => (
                <li key={s}>· {s}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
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
  const [state, setState] = useState<PageState>('checking')
  const [cvData, setCVData] = useState<CVData | null>(null)
  const [uploadingMsg, setUploadingMsg] = useState('Reading your CV…')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const existing = getCV()
    if (existing) {
      setCVData(existing)
      setState('loaded')
    } else {
      setState('empty')
    }
  }, [])

  const handleFile = useCallback(async (file: File) => {
    setState('uploading')
    setUploadingMsg('Reading your CV…')

    const timer = setTimeout(() => setUploadingMsg('Extracting your experiences…'), 2500)

    try {
      const formData = new FormData()
      formData.append('cv', file)
      const res = await fetchWithRetry('/api/parse-cv', { method: 'POST', body: formData }, 2, 120_000)
      clearTimeout(timer)

      if (!res.ok) {
        const { error } = await res.json()
        throw new Error(error || 'Upload failed')
      }

      const parsed = await res.json()
      const cv = normalizeCVData({ ...parsed, uploadedAt: new Date().toISOString() })
      saveCV(cv)
      setCVData(cv)
      setState('loaded')
    } catch (err) {
      clearTimeout(timer)
      setErrorMsg(err instanceof Error ? err.message : 'Failed to process CV')
      setState('error')
    }
  }, [])

  function handleDelete() {
    if (!confirm('Remove your CV data? This cannot be undone.')) return
    clearCV()
    setCVData(null)
    setState('empty')
  }

  if (state === 'checking') {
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

        <div className="mt-8 rounded-2xl border-2 border-foreground bg-card p-5 text-sm text-slate-700 shadow-pop">
          <p className="mb-2 font-heading font-semibold text-foreground">How it works</p>
          <ul className="space-y-1.5">
            <li>· We read your CV like a campus recruiter: experiences, projects, and a firm-style screen</li>
            <li>· You select your target interview type (IB, PE, AM, HF, or Consulting)</li>
            <li>· The AI generates questions referencing your specific roles and bullet points</li>
            <li>· Practice as you would in a real first-round interview</li>
          </ul>
          <p className="mt-3 text-xs text-slate-600">
            Your CV data is stored locally in your browser only. It is not permanently stored on our servers.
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
          <div className="mb-2 flex w-fit items-center gap-2 rounded-full border border-success/40 bg-success/10 px-3 py-1">
            <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            <span className="text-xs font-semibold text-emerald-800">CV uploaded</span>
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
          <div className="font-heading text-2xl font-extrabold text-success">{interviewableCount}</div>
          <div className="text-xs text-muted-fg">Interviewable roles</div>
        </div>
        <div className="rounded-xl border-2 border-foreground bg-card p-4 text-center shadow-soft">
          <div className="font-heading text-2xl font-extrabold text-foreground">{cvData!.skills?.length ?? 0}</div>
          <div className="text-xs text-muted-fg">Skills</div>
        </div>
      </div>

      {cvData!.screening && <ScreeningPanel screening={cvData!.screening} />}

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
