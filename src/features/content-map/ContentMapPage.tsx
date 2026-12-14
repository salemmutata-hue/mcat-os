import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ExternalLink, Search } from 'lucide-react'
import { Alert, Card, CardBody, EmptyState, Input, PageHeader, Spinner } from '@/components/ui'
import { OUTLINE_URL, OUTLINE_VERSION } from '@/data/aamcOutline'
import { CONCEPT_SHARE } from '@/data/aamcSkills'
import { CONTENT_CATEGORIES, FOUNDATIONAL_CONCEPTS } from '@/data/curriculum'
import type { StudyStatus, Topic } from '@/data/types'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import {
  coverageOf,
  filterEntries,
  isDue,
  linkedTopics,
  MAP_ENTRIES,
  mapTotals,
  SCIENCE_SECTIONS,
  STATUSES,
  statusMeta,
  statusOf,
  type MapEntry,
  type MapFilter,
} from './contentMap'
import { CarsPanel, ScienceSkillsPanel } from './SkillsPanels'
import { StudyNextCard } from './StudyNextCard'
import { useMapData } from './mapData'

type Tab = MapFilter['section'] | 'cars' | 'skills'
const TABS: { id: Tab; label: string; emoji: string }[] = [
  { id: 'all', label: 'All sciences', emoji: '🗺️' },
  ...SCIENCE_SECTIONS.map((s) => ({ id: s.id as Tab, label: s.short, emoji: s.emoji })),
  { id: 'cars', label: 'CARS', emoji: '📜' },
  { id: 'skills', label: 'Reasoning skills', emoji: '🧩' },
]

/** One outline subtopic on the path: a numbered dot coloured by status, then name, points and practice. */
function StepRow({ entry, topic, today, last }: { entry: MapEntry; topic: Topic | undefined; today: string; last: boolean }) {
  const status = statusOf(topic)
  const meta = statusMeta(status)
  const cov = coverageOf(entry, topic)
  const due = isDue(topic, today)
  return (
    <li className="relative flex gap-3">
      {!last && <span aria-hidden className="absolute top-8 bottom-0 left-[15px] w-0.5 bg-line" />}
      <span className={cn('relative z-10 mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-semibold', meta.dot)} title={meta.label}>
        {entry.step}
      </span>
      <Link to={`/content-map/${entry.code}`} className="mb-2 min-w-0 flex-1 rounded-lg px-2 py-1.5 hover:bg-surface-2">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="font-medium text-ink">{entry.name}</span>
          <span className="text-xs text-muted">{entry.disciplines.join(' · ')}</span>
          {due && <span className="rounded-full bg-tint-7-soft px-2 py-0.5 text-xs font-medium text-tint-7">🔁 Review due</span>}
        </span>
        <span className="mt-1 flex items-center gap-2">
          <span className="h-1.5 w-24 overflow-hidden rounded-full bg-surface-2" aria-hidden>
            <span className={cn('block h-full rounded-full', status === 'not_started' ? 'bg-line' : meta.dot.split(' ')[0])} style={{ width: `${Math.round(cov.share * 100)}%` }} />
          </span>
          <span className="text-xs text-muted">
            {meta.emoji} {meta.label} · {entry.items.length ? `${cov.covered}/${cov.total} points` : 'no listed points'}
          </span>
        </span>
      </Link>
    </li>
  )
}

/** A content category: its code, AAMC title, a status bar and the path of its subtopics. */
function CategoryBlock({ code, entries, linked, today }: { code: string; entries: MapEntry[]; linked: Map<string, Topic>; today: string }) {
  const cat = CONTENT_CATEGORIES.find((c) => c.code === code)!
  const all = MAP_ENTRIES.filter((e) => e.category === code)
  const counts = STATUSES.map((s) => ({ s, n: all.filter((e) => statusOf(linked.get(e.code)) === s.id).length }))
  return (
    <Card>
      <CardBody className="pt-4">
        <div className="mb-3 flex items-start gap-3">
          <span className="rounded-lg bg-primary-soft px-2 py-1 font-mono text-sm font-bold text-primary">{code}</span>
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-semibold text-ink">{cat.title}</h3>
            <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-surface-2" aria-label={counts.map((c) => `${c.n} ${c.s.label}`).join(', ')}>
              {counts
                .filter((c) => c.s.id !== 'not_started' && c.n > 0)
                .map((c) => (
                  <span key={c.s.id} className={c.s.dot.split(' ')[0]} style={{ width: `${(c.n / all.length) * 100}%` }} />
                ))}
            </div>
            <p className="mt-1 text-xs text-muted">
              {all.length} subtopics · {counts.filter((c) => c.s.id !== 'not_started' && c.n).map((c) => `${c.n} ${c.s.label.toLowerCase()}`).join(' · ') || 'not started yet'}
            </p>
          </div>
        </div>
        {all.length === 0 ? (
          <Alert tone="info">The outline file had no subtopics for this category. Flagged for review; nothing was filled in.</Alert>
        ) : (
          <ol>
            {entries.map((e, i) => (
              <StepRow key={e.code} entry={e} topic={linked.get(e.code)} today={today} last={i === entries.length - 1} />
            ))}
          </ol>
        )}
      </CardBody>
    </Card>
  )
}

/** The AAMC Content Map: what's testable, what you've covered, what to study next. */
export function ContentMapPage() {
  const q = useMapData()
  const [params, setParams] = useSearchParams()
  const today = todayKey()
  const tab = (TABS.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'all') as Tab
  const status = (STATUSES.some((s) => s.id === params.get('status')) ? params.get('status') : 'all') as MapFilter['status']
  const dueOnly = params.get('due') === '1'
  const query = params.get('q') ?? ''
  const set = (key: string, value: string | null) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p)
        if (value == null || value === '' || value === 'all') next.delete(key)
        else next.set(key, value)
        return next
      },
      { replace: true },
    )

  const topics = q.data?.topics
  const linked = useMemo(() => linkedTopics(topics ?? []), [topics])
  if (q.loading && !q.data) return <Spinner label="Loading the content map" />
  if (q.error && !q.data) return <Alert tone="error">{q.error.message}</Alert>
  const totals = mapTotals(topics!, today)
  const science = tab !== 'cars' && tab !== 'skills'
  const shown = science ? filterEntries(MAP_ENTRIES, topics!, { section: tab as MapFilter['section'], status, dueOnly, query }, today) : []
  const concepts = FOUNDATIONAL_CONCEPTS.filter((f) => f.section !== 'cars' && shown.some((e) => e.concept === f.number))

  return (
    <div className="space-y-5">
      <PageHeader
        title="AAMC Content Map"
        description="The official MCAT outline as your study backbone: what's testable, what you've covered, and what to study next."
        actions={
          <>
            <Link to="/planner/review-schedule" className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary px-3 text-sm font-medium text-primary-ink hover:opacity-90">
              🗓️ Plan my content review
            </Link>
            <a href={OUTLINE_URL} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 text-sm text-ink hover:bg-surface-2">
              Official outline <ExternalLink className="size-3.5" />
            </a>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="bg-tint-1-soft/40">
          <CardBody className="pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-tint-1">1 · What is testable?</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-ink tabular-nums">{totals.topics}</p>
            <p className="text-sm text-muted">
              subtopics with {totals.points.toLocaleString()} outline points in 31 content categories, plus 3 CARS skills and 4 reasoning skills.
            </p>
            <p className="mt-2 text-xs text-muted">Version: {OUTLINE_VERSION}</p>
          </CardBody>
        </Card>
        <Card className="bg-tint-5-soft/40">
          <CardBody className="pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-tint-5">2 · What have I covered?</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-ink tabular-nums">{totals.points ? Math.round((totals.covered / totals.points) * 100) : 0}%</p>
            <p className="text-sm text-muted">
              of outline points covered ({totals.covered.toLocaleString()} of {totals.points.toLocaleString()})
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {STATUSES.map((s) => (
                <button key={s.id} type="button" onClick={() => set('status', status === s.id ? null : s.id)} className={cn('rounded-full px-2 py-0.5 text-xs font-medium', s.chip, status === s.id && 'ring-2 ring-primary')}>
                  {s.emoji} {totals.counts[s.id as StudyStatus]} {s.label}
                </button>
              ))}
              {totals.due > 0 && (
                <button type="button" onClick={() => set('due', dueOnly ? null : '1')} className={cn('rounded-full bg-tint-7-soft px-2 py-0.5 text-xs font-medium text-tint-7', dueOnly && 'ring-2 ring-primary')}>
                  🔁 {totals.due} due
                </button>
              )}
            </div>
          </CardBody>
        </Card>
        <div className="lg:row-span-1">
          <StudyNextCard />
        </div>
      </div>

      <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Section">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => set('tab', t.id)}
            className={cn('shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium', tab === t.id ? 'border-primary bg-primary text-primary-ink' : 'border-line bg-surface text-ink hover:bg-surface-2')}
          >
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {tab === 'cars' && <CarsPanel />}
      {tab === 'skills' && <ScienceSkillsPanel />}

      {science && (
        <>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative sm:max-w-xs sm:flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <Input aria-label="Find a topic" placeholder="Find a topic (e.g. enzymes, 5D)" value={query} onChange={(e) => set('q', e.target.value)} className="pl-9" />
            </div>
            <div className="flex flex-wrap gap-1.5" aria-label="Status filter">
              <button type="button" onClick={() => set('status', null)} className={cn('rounded-full px-2.5 py-1 text-xs font-medium', status === 'all' ? 'bg-ink text-surface' : 'bg-surface-2 text-muted')}>
                Any status
              </button>
              {STATUSES.map((s) => (
                <button key={s.id} type="button" aria-pressed={status === s.id} onClick={() => set('status', status === s.id ? null : s.id)} className={cn('rounded-full px-2.5 py-1 text-xs font-medium', s.chip, status === s.id && 'ring-2 ring-primary')}>
                  {s.emoji} {s.label}
                </button>
              ))}
              <label className="inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-xs font-medium text-ink">
                <input type="checkbox" checked={dueOnly} onChange={(e) => set('due', e.target.checked ? '1' : null)} /> Due reviews only
              </label>
            </div>
          </div>

          {shown.length === 0 ? (
            <EmptyState title="No topics match">Try another section, status or search word.</EmptyState>
          ) : (
            concepts.map((f) => {
              const cats = CONTENT_CATEGORIES.filter((c) => c.concept === f.number && shown.some((e) => e.category === c.code))
              return (
                <section key={f.number} className="space-y-3">
                  <h2 className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-ink">
                    <span className="rounded-md bg-accent-soft px-2 py-0.5 text-accent">Foundational Concept {f.number}</span>
                    <span className="font-normal text-muted">
                      {f.title} · about {CONCEPT_SHARE[f.number]}% of its section
                    </span>
                  </h2>
                  <div className="grid gap-3 xl:grid-cols-2">
                    {cats.map((c) => (
                      <CategoryBlock key={c.code} code={c.code} entries={shown.filter((e) => e.category === c.code)} linked={linked} today={today} />
                    ))}
                  </div>
                </section>
              )
            })
          )}
        </>
      )}
    </div>
  )
}
