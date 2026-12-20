import { Brain, CalendarPlus, Check, ChevronDown, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, RateBar, Spinner, Stat } from '@/components/ui'
import type { Discipline } from '@/data/aamcOutline'
import { categoryTitle } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Repository } from '@/data/repository'
import { findTutorNotebook } from '@/features/tutor/tutor'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { pctOf, rangeText, type Proportion } from '@/lib/stats'
import {
  brainProfiles,
  categoriesOf,
  DIMENSION_INFO,
  DIMENSIONS,
  DISCIPLINES,
  explainChecks,
  findings,
  MAIN_DIMENSIONS,
  MIN_EVIDENCE,
  nextAssignments,
  observations,
  subtopicInDiscipline,
  type Assignment,
  type BrainInput,
  type CategoryProfile,
  type ConceptProfile,
  type Dimension,
} from './brain'

async function load(r: Repository): Promise<BrainInput> {
  const [answered, attempts, topics, cards, reviews, notebooks] = await Promise.all([
    r.listAnsweredPracticeQuestions(),
    r.listAttempts(),
    r.listTopics(),
    r.listFlashcards(),
    r.listFlashcardReviews(),
    r.listNotebooks(),
  ])
  const tutor = findTutorNotebook(notebooks)
  const explains = tutor ? explainChecks(await r.listNotebookItems(tutor.id)) : []
  return { answered, attempts, topics, cards, reviews, explains }
}

/** The digital brain model: a learning profile per concept, from real activity only. */
export function BrainPage() {
  const q = useRepoQuery('brain-model', load)
  if (q.loading && !q.data) return <Spinner label="Building your brain model" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  return (
    <>
      <PageHeader
        title="🧠 Brain Model"
        description="A learning profile for every AAMC concept, built only from what you did: answers, card reviews and explain-it-back checks. Every percentage shows how many observations it rests on, and nothing is shown until there is enough evidence."
      />
      <BrainModel input={q.data!} />
    </>
  )
}

export function BrainModel({ input, today = todayKey() }: { input: BrainInput; today?: string }) {
  const obs = useMemo(() => observations(input), [input])
  const profiles = useMemo(() => brainProfiles(obs), [obs])
  const found = useMemo(() => findings(profiles), [profiles])
  const assignments = nextAssignments(found, today)
  const withData = profiles.filter((p) => p.total > 0)
  const [disc, setDisc] = useState<Discipline>(() => bestDiscipline(profiles))

  if (!obs.length) {
    return (
      <Card>
        <CardBody className="pt-5">
          <EmptyState icon={<Brain className="size-6" />} title="No evidence yet" action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>
            Your brain model fills in from practice answers, logged questions and flashcard reviews that are tagged with an AAMC area, plus Explain it back checks. Answer some questions and it starts here.
          </EmptyState>
        </CardBody>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="🔎 Things counted" value={new Set(obs.map((o) => o.ref)).size} sub={`Answers, reviews and checks (${obs.length} observations)`} />
        <Stat label="🧩 Areas with evidence" value={withData.length} sub={`of ${profiles.length} AAMC science categories`} />
        <Stat label="🎯 Subtopics with evidence" value={withData.reduce((s, p) => s + p.subtopics.length, 0)} sub="Coded to a Content Map subtopic" />
        <Stat label="⚠️ Gaps found" value={found.length} sub={`${found.filter((f) => f.strength === 'clear').length} clear, the rest possible`} />
      </div>

      <NextAssignments list={assignments} />

      <Card>
        <CardHeader title="📊 Subject dashboard" description={`Rows are AAMC areas; tap one for all ten dimensions and its subtopics. A dimension needs ${MIN_EVIDENCE}+ observations before it gets a percentage.`} />
        <CardBody className="space-y-3 pt-0">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Subject">
            {DISCIPLINES.map((d) => {
              const n = categoriesOf(d.id).filter((c) => profiles.find((p) => p.code === c)!.total > 0).length
              return (
                <button
                  key={d.id}
                  role="tab"
                  aria-selected={disc === d.id}
                  onClick={() => setDisc(d.id)}
                  className={cn('rounded-full border px-3 py-1 text-sm', disc === d.id ? 'border-primary bg-primary text-primary-ink' : 'border-line bg-surface text-ink hover:bg-surface-2')}
                >
                  {d.emoji} {d.name} <span className={cn('text-xs', disc === d.id ? 'opacity-80' : 'text-muted')}>{n}</span>
                </button>
              )
            })}
          </div>
          <SubjectTable profiles={profiles} disc={disc} />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="📏 How each dimension is measured" description="Only from things you did in MCAT OS. If a dimension has no source for an area yet, it says so instead of guessing." />
        <CardBody className="pt-0">
          <ul className="grid gap-2 sm:grid-cols-2">
            {DIMENSIONS.map((d) => (
              <li key={d.id} className="rounded-lg border border-line bg-surface p-3 text-sm">
                <p className="font-semibold text-ink">{d.emoji} {d.label}</p>
                <p className="mt-0.5 text-muted">{d.how}</p>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  )
}

function bestDiscipline(profiles: CategoryProfile[]): Discipline {
  const total = (d: Discipline) => categoriesOf(d).reduce((s, c) => s + (profiles.find((p) => p.code === c)?.total ?? 0), 0)
  return [...DISCIPLINES].sort((a, b) => total(b.id) - total(a.id))[0].id
}

function NextAssignments({ list }: { list: Assignment[] }) {
  return (
    <Card className="border-tint-3 bg-tint-3-soft">
      <CardHeader title="🎯 Your next assignment" description="Picked from the biggest gaps in your profile: where one ability is clearly ahead of another in the same area." />
      <CardBody className="space-y-3 pt-0">
        {list.length === 0 ? (
          <p className="text-sm text-muted">No gap stands out yet. Gaps appear once two dimensions of the same area each have {MIN_EVIDENCE}+ observations and differ clearly. Keep answering tagged questions and reviewing cards.</p>
        ) : (
          list.map((a) => <AssignmentRow key={a.finding.code + a.finding.weak} a={a} />)
        )}
      </CardBody>
    </Card>
  )
}

function AssignmentRow({ a }: { a: Assignment }) {
  const { repo, invalidate } = useData()
  const [state, setState] = useState<'idle' | 'adding' | 'added'>('idle')
  const [error, setError] = useState<string | null>(null)
  const f = a.finding
  async function add() {
    setState('adding')
    setError(null)
    try {
      await repo.createTask(a.task)
      setState('added')
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add the task.')
      setState('idle')
    }
  }
  return (
    <div className="rounded-xl border border-line bg-surface p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-lg" aria-hidden>{DIMENSION_INFO[f.weak].emoji}</span>
        <p className="font-semibold text-ink">{a.title}</p>
        <Badge tone={f.strength === 'clear' ? 'danger' : 'neutral'}>{f.strength === 'clear' ? 'Clear gap' : 'Possible gap, needs more evidence'}</Badge>
      </div>
      <p className="mt-1 text-sm text-ink">{f.text}</p>
      <p className="mt-0.5 text-xs text-muted">{a.why} Numbers in brackets are observations.</p>
      {error && <Alert tone="error" className="mt-2">{error}</Alert>}
      <div className="mt-2 flex flex-wrap gap-2">
        <Button size="sm" onClick={() => void add()} loading={state === 'adding'} disabled={state !== 'idle'}>
          {state === 'added' ? <><Check className="size-4" /> In today's plan</> : <><CalendarPlus className="size-4" /> Add to today</>}
        </Button>
        <Link to={a.link.to} className="inline-flex items-center rounded-lg border border-line px-3 py-1 text-sm text-primary hover:bg-surface-2">{a.link.label} →</Link>
      </div>
    </div>
  )
}

function SubjectTable({ profiles, disc }: { profiles: CategoryProfile[]; disc: Discipline }) {
  const [open, setOpen] = useState<string | null>(null)
  const [showEmpty, setShowEmpty] = useState(false)
  const rows = categoriesOf(disc).map((c) => profiles.find((p) => p.code === c)!)
  const visible = showEmpty ? rows : rows.filter((r) => r.total > 0)
  return (
    <div className="space-y-2">
      {visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line p-4 text-sm text-muted">No evidence in {DISCIPLINES.find((d) => d.id === disc)!.name} yet.</p>
      ) : (
        <div className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          <div className="hidden grid-cols-[minmax(0,1fr)_repeat(4,5.5rem)_3rem] gap-2 bg-surface-2 p-2 text-xs font-medium uppercase tracking-wide text-muted sm:grid">
            <span>Concept</span>
            {MAIN_DIMENSIONS.map((d) => <span key={d} className="text-center">{DIMENSION_INFO[d].emoji} {COLUMN[d]}</span>)}
            <span className="text-right" title="Answers, reviews and checks behind this area">Total</span>
          </div>
          {visible.map((p) => (
            <ConceptRows key={p.code} p={p} disc={disc} open={open === p.code} onToggle={() => setOpen(open === p.code ? null : p.code)} />
          ))}
        </div>
      )}
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" checked={showEmpty} onChange={(e) => setShowEmpty(e.target.checked)} /> Show areas with no evidence yet
      </label>
    </div>
  )
}

function ConceptRows({ p, disc, open, onToggle }: { p: CategoryProfile; disc: Discipline; open: boolean; onToggle: () => void }) {
  const subs = p.subtopics.filter((s) => subtopicInDiscipline(s.code, disc))
  return (
    <div>
      <div className="grid gap-2 p-2 sm:grid-cols-[minmax(0,1fr)_repeat(4,5.5rem)_3rem] sm:items-center">
        <button onClick={onToggle} aria-expanded={open} className="flex items-start gap-1 text-left text-sm text-ink hover:text-primary">
          {open ? <ChevronDown className="mt-0.5 size-4 shrink-0" /> : <ChevronRight className="mt-0.5 size-4 shrink-0" />}
          <span><span className="font-semibold">{p.code}</span> {p.name}<span className="text-muted sm:hidden"> · {p.total} counted</span></span>
        </button>
        <div className="grid grid-cols-4 gap-1.5 sm:contents">
          {MAIN_DIMENSIONS.map((d) => (
            <div key={d}>
              <p className="mb-0.5 truncate whitespace-nowrap text-center text-[11px] text-muted sm:hidden">{DIMENSION_INFO[d].emoji} {COLUMN[d]}</p>
              <Cell p={p.dims[d]} label={`${p.code} ${DIMENSION_INFO[d].label}`} />
            </div>
          ))}
        </div>
        <span className="hidden text-right text-sm tabular-nums text-muted sm:block">{p.total}</span>
      </div>
      {open && (
        <div className="border-t border-line bg-surface-2/40 p-3">
          <ConceptDetail p={p} />
          {subs.length > 0 && (
            <div className="mt-4 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">Subtopics with their own evidence</p>
              {subs.map((s) => (
                <div key={s.code} className="rounded-lg border border-line bg-surface p-3">
                  <Link to={`/content-map/${s.code}`} className="font-semibold text-ink hover:text-primary">{s.code} {s.name} →</Link>
                  <ConceptDetail p={s} compact />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const COLUMN: Partial<Record<Dimension, string>> = { recall: 'Recall', application: 'Apply', retention: 'Retain', evidence: 'Reasoning' }

function tone(rate: number): string {
  if (rate >= 0.8) return 'bg-primary-soft text-primary'
  if (rate >= 0.6) return 'bg-accent-soft text-accent'
  return 'bg-danger-soft text-danger'
}

function Cell({ p, label }: { p: Proportion; label: string }) {
  if (p.n >= MIN_EVIDENCE && p.rate != null) {
    return (
      <div className={cn('rounded-lg px-2 py-1 text-center', tone(p.rate))} title={`${label}: ${rangeText(p)} from ${p.n}`}>
        <p className="font-semibold tabular-nums">{pctOf(p.rate)}</p>
        <p className="text-[11px] opacity-80">n={p.n}</p>
      </div>
    )
  }
  return (
    <div className="rounded-lg border border-dashed border-line px-2 py-1 text-center text-muted" title={`${label}: not enough evidence (${p.n} of ${MIN_EVIDENCE})`}>
      <p className="text-xs">{p.n ? `n=${p.n}` : '—'}</p>
      <p className="text-[11px]">too little</p>
    </div>
  )
}

const SOURCE_LABEL: Record<keyof ConceptProfile['sources'], string> = { practice: 'practice answers', logged: 'logged questions', card: 'card reviews', explain: 'explain-it-back checks' }

function ConceptDetail({ p, compact }: { p: ConceptProfile; compact?: boolean }) {
  const sources = (Object.keys(p.sources) as (keyof ConceptProfile['sources'])[]).filter((k) => p.sources[k] > 0)
  return (
    <div className={cn('space-y-3', compact && 'mt-2')}>
      <div className="grid gap-3 sm:grid-cols-2">
        {DIMENSIONS.map((d) => (
          <RateBar
            key={d.id}
            label={<>{d.emoji} {d.label}</>}
            p={p.dims[d.id as Dimension]}
            min={MIN_EVIDENCE}
            bar={d.tint}
            extra={p.dims[d.id].n === 0 ? undefined : p.dims[d.id].n >= MIN_EVIDENCE ? `Likely ${pctOf(p.dims[d.id].low)}–${pctOf(p.dims[d.id].high)}` : 'Insufficient evidence'}
          />
        ))}
      </div>
      <p className="text-xs text-muted">
        From {sources.map((k) => `${p.sources[k]} ${SOURCE_LABEL[k]}`).join(', ') || 'nothing yet'}
        {p.lastAt ? `; last on ${p.lastAt.slice(0, 10)}` : ''}.
        {p.linked.length > 0 && <> Asked together with {p.linked.map((c) => `${c} ${categoryTitle(c)}`).join('; ')}.</>}
      </p>
    </div>
  )
}
