import { Factory } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Repository } from '@/data/repository'
import { CONTENT_CATEGORIES, categoryTitle } from '@/data/curriculum'
import type { BrainInput } from '@/features/brain/brain'
import { loadBrainInput } from '@/features/brain/load'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import {
  addBatch, coverage, DAILY_OPTIONS, droppedTotal, failedBatch, perTarget, pipelineTotals, PREF_KEY, readPipeline, runBatch, targetsFor,
  type PipelineBatch, type PipelineState, type TargetReason,
} from './pipeline'

async function load(r: Repository): Promise<{ brain: BrainInput; state: PipelineState }> {
  const [brain, profile] = await Promise.all([loadBrainInput(r), r.getProfile()])
  return { brain, state: readPipeline(profile?.preferences) }
}

const REASON: Record<TargetReason, { label: string; tint: string }> = {
  gap: { label: '🧠 Brain Model gap', tint: 'bg-tint-12-soft border-tint-12' },
  low: { label: '📉 Low accuracy', tint: 'bg-tint-2-soft border-tint-2' },
  thin: { label: '🧭 Not enough evidence yet', tint: 'bg-tint-5-soft border-tint-5' },
}

const SKILL = ['', 'Knowledge', 'Reasoning', 'Research design', 'Data & stats']

/** Question Pipeline: steady batches of checked AI questions aimed at your weak spots. */
export function PipelinePage() {
  const q = useRepoQuery('question-pipeline', load)
  if (q.loading && !q.data) return <Spinner label="Loading the Question Pipeline" />
  if (q.error && !q.data) return <Alert tone="error" title="Couldn't load the Question Pipeline">{q.error.message}</Alert>
  if (!q.data) return null
  return (
    <>
      <PageHeader
        title="🏭 Question Pipeline"
        description="A steady supply of original practice questions, written by AI for the concepts your Brain Model says you need most. Each one is checked by a second, independent AI pass before it is saved, and your answers feed straight back into the Brain Model."
      />
      <Pipeline brain={q.data.brain} state={q.data.state} />
    </>
  )
}

export function Pipeline({ brain, state }: { brain: BrainInput; state: PipelineState }) {
  const { repo, invalidate } = useData()
  const { mode } = useAuth()
  const targets = useMemo(() => targetsFor(brain, state), [brain, state])
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [last, setLast] = useState<PipelineBatch | null>(null)
  const totals = pipelineTotals(state.log)
  const cov = coverage(state.log)
  const today = todayKey()
  const n = perTarget(state.daily, targets.length) * targets.length

  async function save(next: PipelineState) {
    await savePreference(repo, PREF_KEY, next)
    invalidate()
  }

  async function run() {
    setBusy('Starting…')
    setError(null)
    setLast(null)
    try {
      const out = await runBatch(repo, targets, state.daily, setBusy, new Date(), today)
      setLast(out.batch)
      await save(addBatch(state, out.batch))
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      setError(msg)
      await save(addBatch(state, failedBatch(msg, new Date(), today))).catch(() => {})
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="🏭 Questions saved" value={totals.kept} sub={`from ${totals.batches} batch${totals.batches === 1 ? '' : 'es'}`} />
        <Stat label="✅ Passed the check" value={totals.passRate == null ? null : `${Math.round(totals.passRate * 100)}%`} sub={totals.written ? `${totals.kept} of ${totals.written} written` : 'No batches yet'} />
        <Stat label="🧩 Areas covered" value={CONTENT_CATEGORIES.filter((c) => (cov.get(c.code) ?? 0) > 0).length} sub={`of ${CONTENT_CATEGORIES.length} AAMC science categories`} />
        <Stat label="📅 Daily batch" value={state.daily} sub={state.auto ? 'Writes itself once a day' : 'When you press Write'} />
      </div>

      {mode === 'local' && <Alert tone="info" title="Needs the synced version">The Question Pipeline uses the AI, which needs MCAT OS signed in with Supabase.</Alert>}

      <Card>
        <CardHeader title="🎯 Next batch" description="Chosen for you: Brain Model gaps first, then areas where you get few right, then areas with too little evidence. One topic per AAMC area." />
        <CardBody className="space-y-3 pt-0">
          {targets.length === 0 ? (
            <EmptyState icon={<Factory className="size-5" />} title="Nothing to target">Every area has a solid record and no gaps right now. Check back after more practice.</EmptyState>
          ) : (
            <ul className="grid gap-2 md:grid-cols-3">
              {targets.map((t) => (
                <li key={t.code} className={cn('rounded-xl border-l-4 p-3 text-sm', REASON[t.reason].tint)}>
                  <p className="text-xs font-semibold text-muted">{REASON[t.reason].label}</p>
                  <p className="mt-1 font-semibold text-ink">
                    <Link to={`/content-map/${t.code}`} className="hover:underline">{t.code}</Link> {t.name}
                  </p>
                  <p className="mt-1 text-muted">{t.why}</p>
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Badge tone="primary">{t.format === 'passage' ? '📄 Passage' : '❓ Discrete'}</Badge>
                    {t.skill && <Badge>Skill {t.skill}: {SKILL[t.skill]}</Badge>}
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap items-center gap-3">
            <Button onClick={run} disabled={!!busy || !targets.length}>
              {busy ? 'Working…' : `🏭 Write ${n} questions now`}
            </Button>
            {busy && <span className="text-sm text-muted" role="status">{busy}</span>}
          </div>
          {error && <Alert tone="error" title="The batch didn't finish">{error}</Alert>}
          {last && <BatchResult b={last} />}
          <p className="text-xs text-muted">
            🤖 AI-written, original questions; not official AAMC or publisher material. Facts are checked against pages of your own read textbooks when one covers the topic. The check catches many mistakes but not all: if a question looks wrong, trust your book and skip it.
          </p>
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="⚙️ Pipeline settings" />
          <CardBody className="space-y-4 pt-0 text-sm">
            <div>
              <p className="mb-1.5 font-medium text-ink">Questions per batch</p>
              <div className="flex gap-2" role="group" aria-label="Questions per batch">
                {DAILY_OPTIONS.map((d) => (
                  <button key={d} type="button" aria-pressed={state.daily === d} onClick={() => save({ ...state, daily: d })}
                    className={cn('rounded-full border px-4 py-1.5', state.daily === d ? 'border-transparent bg-primary font-medium text-primary-ink' : 'border-line bg-surface text-ink hover:bg-surface-2')}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-start gap-3">
              <input type="checkbox" className="mt-1 size-4 accent-[var(--color-primary)]" checked={state.auto} onChange={(e) => save({ ...state, auto: e.target.checked })} />
              <span>
                <span className="font-medium text-ink">Write a batch automatically each day</span>
                <span className="block text-muted">The first time you open MCAT OS each day, one batch is written in the background. It uses your AI provider (Gemini by default), about two requests per batch.</span>
              </span>
            </label>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="🗺️ Coverage by AAMC area" description="Saved pipeline questions per content category." />
          <CardBody className="pt-0">
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
              {CONTENT_CATEGORIES.map((c) => {
                const k = cov.get(c.code) ?? 0
                return (
                  <Link key={c.code} to={`/content-map/${c.code}`} title={`${c.code} ${categoryTitle(c.code)}: ${k} question${k === 1 ? '' : 's'}`}
                    className={cn('rounded-lg border p-1.5 text-center text-xs', k === 0 ? 'border-line bg-surface text-muted' : k < 5 ? 'border-tint-5 bg-tint-5-soft text-ink' : 'border-tint-3 bg-tint-3-soft text-ink')}>
                    <span className="block font-semibold">{c.code}</span>{k}
                  </Link>
                )
              })}
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="📜 Batches" description="Every batch, with what the check threw away and why." />
        <CardBody className="pt-0">
          {state.log.length === 0 ? (
            <p className="text-sm text-muted">No batches yet.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {state.log.slice(0, 20).map((b) => (
                <li key={b.at} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <span className="text-muted">{new Date(b.at).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</span>
                  {b.error ? (
                    <span className="flex-1 text-danger">Didn't finish: {b.error}</span>
                  ) : (
                    <span className="flex-1 text-ink">
                      {b.kept} saved of {b.written} · {Object.keys(b.perCode).join(', ') || 'none passed'}
                    </span>
                  )}
                  {b.setId && <Link to={`/practice/${b.setId}`} className="font-medium text-primary hover:underline">Practise →</Link>}
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

function BatchResult({ b }: { b: PipelineBatch }) {
  const d = b.dropped
  const thrown = droppedTotal(d)
  const parts = [
    d.disagreed && `${d.disagreed} where the blind re-solve picked another answer`,
    d.flawed && `${d.flawed} the reviewer found a flaw in`,
    d.duplicate && `${d.duplicate} repeats of questions you have`,
    d.cited && `${d.cited} that claimed a real source`,
    d.invalid && `${d.invalid} malformed`,
  ].filter(Boolean)
  return (
    <Alert tone={b.kept ? 'success' : 'warning'} title={b.kept ? `🏭 ${b.kept} new question${b.kept === 1 ? '' : 's'} saved` : 'No question passed the check this time'}>
      {thrown > 0 && <p>Thrown away: {parts.join(', ')}.</p>}
      {b.issues.length > 0 && <p className="text-xs">Reviewer notes: {b.issues.join(' · ')}</p>}
      {b.setId && <Link to={`/practice/${b.setId}`} className="mt-1 inline-block font-medium text-primary hover:underline">Practise them now →</Link>}
    </Alert>
  )
}
