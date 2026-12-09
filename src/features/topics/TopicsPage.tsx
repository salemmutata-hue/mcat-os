import { BookOpen, ChevronDown, ChevronRight, GraduationCap, Library, ListChecks, Plus, Search, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { EXAM_SECTIONS, labelOf, SUBJECTS } from '@/data/catalog'
import { CARS_SKILLS, CONTENT_CATEGORIES, FOUNDATIONAL_CONCEPTS } from '@/data/curriculum'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewTopic, Topic } from '@/data/types'
import { cn } from '@/lib/cn'
import { ALL_CODES, type Coverage, coverageByCode, coverageGaps, coverageLevel, type CoverageLevel, FEW_QUESTIONS, suggestTopics } from './coverage'
import { LearnedBar, LearnedCheck, learnedCount } from './LearnedCheck'
import { KIND_LABEL, TopicForm } from './TopicForm'

type Show = 'all' | 'none' | 'thin' | 'ok' | 'unlearned'
const SHOW_LABEL: Record<Show, string> = { all: 'All areas', none: 'Nothing in my library yet', thin: 'Need more reading or questions', ok: 'Well covered', unlearned: 'Topics not learned yet' }

type View = 'outline' | 'subject'

export function TopicsPage() {
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const create = useMutation((r, t: NewTopic) => r.createTopic(t))
  const [view, setView] = useState<View>('outline')
  const [adding, setAdding] = useState<{ categories: string[] } | null>(null)
  const [query, setQuery] = useState('')
  const [show, setShow] = useState<Show>('all')
  const libraryQ = useRepoQuery('outline-coverage', async (r) => {
    const [sections, resources, bank] = await Promise.all([r.listSections(), r.listResources(), r.listBankSummaries()])
    return coverageByCode(sections, resources, bank)
  })
  const coverage = libraryQ.data

  const topics = useMemo(() => topicsQ.data ?? [], [topicsQ.data])
  const q = query.trim().toLowerCase()
  const matches = q ? topics.filter((t) => t.name.toLowerCase().includes(q) || t.summary?.toLowerCase().includes(q)) : null

  return (
    <>
      <PageHeader
        title="Subjects & Topics"
        description="The official AAMC content outline, with your own topics placed inside it. Open a topic for its workspace."
        actions={<Button onClick={() => setAdding({ categories: [] })}><Plus className="size-4" /> New topic</Button>}
      />

      {adding && (
        <Card className="mb-6">
          <CardHeader title="New topic" />
          <CardBody>
            <TopicForm
              initial={{ category_codes: adding.categories }}
              topics={topics}
              submitLabel="Create topic"
              pending={create.pending}
              serverError={create.error}
              onCancel={() => setAdding(null)}
              onSubmit={async (t) => {
                const ok = Boolean(await create.run(t))
                if (ok) setAdding(null)
                return ok
              }}
            />
          </CardBody>
        </Card>
      )}

      {topicsQ.error && <Alert tone="error" title="Could not load topics" className="mb-4">{topicsQ.error.message}</Alert>}
      {libraryQ.error && <Alert tone="error" title="Could not check your library" className="mb-4">{libraryQ.error.message}</Alert>}
      {coverage && topicsQ.data && <CoverageCard coverage={coverage} topics={topics} show={show} onShow={setShow} />}

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-lg border border-line bg-surface p-0.5 text-sm" role="tablist">
          {(['outline', 'subject'] as View[]).map((v) => (
            <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn('rounded-md px-3 py-1.5', view === v ? 'bg-primary-soft font-medium text-primary' : 'text-muted hover:text-ink')}>
              {v === 'outline' ? 'By exam section' : 'By subject'}
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input aria-label="Search topics" placeholder="Search your topics" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>

      {topicsQ.loading && !topicsQ.data ? (
        <Spinner label="Loading topics" />
      ) : matches ? (
        <Card>
          <CardBody className="pt-4">
            {matches.length === 0 ? <p className="text-sm text-muted">No topics match “{query}”.</p> : <TopicList topics={matches} />}
          </CardBody>
        </Card>
      ) : view === 'outline' ? (
        <OutlineView topics={topics} coverage={coverage} show={show} onAdd={(code) => setAdding({ categories: [code] })} />
      ) : (
        <SubjectView topics={topics} />
      )}
    </>
  )
}

function TopicList({ topics }: { topics: Topic[] }) {
  return (
    <ul className="divide-y divide-line">
      {topics.map((t) => (
        <li key={t.id} className="flex items-center gap-2">
          <LearnedCheck topic={t} />
          <Link to={`/subjects/${t.id}`} className="flex min-w-0 flex-1 items-center justify-between gap-3 py-2 text-sm hover:text-primary">
            <span className={cn('truncate font-medium', t.learned_at ? 'text-muted' : 'text-ink')}>{t.name}</span>
            <span className="flex shrink-0 items-center gap-1.5">
              {t.kind !== 'topic' && <Badge>{KIND_LABEL[t.kind]}</Badge>}
              {t.subject && <Badge tone="primary">{labelOf(SUBJECTS, t.subject)}</Badge>}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

const LEVEL_BADGE: Record<CoverageLevel, { tone: 'neutral' | 'accent' | 'primary'; text: string }> = {
  none: { tone: 'neutral', text: 'Nothing yet' },
  thin: { tone: 'accent', text: 'Needs more' },
  ok: { tone: 'primary', text: 'Covered' },
}

/** An area with topics you haven't checked off yet. */
function areaUnlearned(code: string, topics: Topic[]): boolean {
  return topics.some((t) => t.category_codes.includes(code) && !t.learned_at)
}

/** Summary of what the library covers, a filter for the outline, and one-click topics for areas with material. */
function CoverageCard({ coverage, topics, show, onShow }: { coverage: Map<string, Coverage>; topics: Topic[]; show: Show; onShow(s: Show): void }) {
  const { repo, invalidate } = useData()
  const [reviewing, setReviewing] = useState(false)
  const [skipped, setSkipped] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [made, setMade] = useState<number | null>(null)
  const counts = { none: 0, thin: 0, ok: 0, unlearned: 0 }
  for (const code of ALL_CODES) {
    counts[coverageLevel(coverage.get(code))]++
    if (areaUnlearned(code, topics)) counts.unlearned++
  }
  const suggestions = suggestTopics(coverage, topics)
  const chosen = suggestions.filter((t) => !skipped.has(t.category_codes![0]))

  async function create() {
    setBusy(true)
    setError(null)
    let n = 0
    try {
      for (const t of chosen) {
        await repo.createTopic(t)
        n++
      }
      setReviewing(false)
      setMade(n)
    } catch (e) {
      setError(`Made ${n} of ${chosen.length} topics, then: ${e instanceof Error ? e.message : 'failed'}`)
    } finally {
      setBusy(false)
      invalidate()
    }
  }

  return (
    <Card className="mb-4">
      <CardHeader
        title="What your library covers"
        icon={<Library className="size-4" />}
        action={<LearnedBar {...learnedCount(topics)} />}
        description={`${counts.ok} of ${ALL_CODES.length} areas have reading and ${FEW_QUESTIONS}+ practice questions · ${counts.thin} need more · ${counts.none} have nothing yet`}
      />
      <CardBody className="space-y-3 pt-0">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="coverage-show" className="text-sm text-muted">Show</label>
          <Select id="coverage-show" className="sm:w-80" value={show} onChange={(e) => onShow(e.target.value as Show)}>
            {(['all', 'unlearned', 'thin', 'none', 'ok'] as Show[]).map((v) => (
              <option key={v} value={v}>{SHOW_LABEL[v]}{v === 'all' ? '' : ` (${counts[v]})`}</option>
            ))}
          </Select>
          {suggestions.length > 0 && !reviewing && (
            <Button variant="secondary" className="sm:ml-auto" onClick={() => { setReviewing(true); setMade(null) }}>
              <Sparkles className="size-4" /> Add topics from my library ({suggestions.length})
            </Button>
          )}
        </div>
        <p className="text-xs text-muted">
          Counts come from the files you've read and tagged (Library → Read &amp; tag) and the questions imported from your question files. Question files don't count as reading.
        </p>
        {made != null && <Alert tone="success">Added {made} topic{made === 1 ? '' : 's'}. Open one to see where to read and what to practise.</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        {reviewing && (
          <div className="space-y-2">
            <p className="text-sm text-ink">One topic for each area that has material in your library but no topic yet. Untick any you don't want; you can rename or delete them later.</p>
            <ul className="max-h-80 divide-y divide-line overflow-y-auto rounded-lg border border-line" aria-label="Topics to add">
              {suggestions.map((t) => {
                const code = t.category_codes![0]
                const c = coverage.get(code)!
                return (
                  <li key={code} className="flex items-start gap-3 px-3 py-2 text-sm">
                    <input
                      type="checkbox"
                      className="mt-1 accent-forest-700"
                      aria-label={`Add ${t.name}`}
                      checked={!skipped.has(code)}
                      onChange={(e) => setSkipped((s) => { const n = new Set(s); if (e.target.checked) n.delete(code); else n.add(code); return n })}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-ink"><span className="font-semibold">{code.replace('CARS-', 'CARS ')}</span> {t.name}</p>
                      <p className="text-xs text-muted">{c.teaching.length} reading source{c.teaching.length === 1 ? '' : 's'} · {c.questions} practice question{c.questions === 1 ? '' : 's'}</p>
                    </div>
                  </li>
                )
              })}
            </ul>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setReviewing(false)} disabled={busy}>Cancel</Button>
              <Button onClick={() => void create()} loading={busy} disabled={busy || chosen.length === 0}>Add {chosen.length} topic{chosen.length === 1 ? '' : 's'}</Button>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

/** Reading sources, question count and links for one outline area. */
function AreaLibrary({ code, c }: { code: string; c: Coverage | undefined }) {
  const gaps = coverageGaps(c)
  const enc = encodeURIComponent(code)
  return (
    <div className="mt-2 space-y-1.5 text-xs">
      {c && c.teaching.length > 0 && (
        <p className="text-muted">
          <BookOpen className="mr-1 inline size-3.5" />
          Reading ({c.pages} page{c.pages === 1 ? '' : 's'}): {c.teaching.slice(0, 4).map((r) => r.title).join(' · ')}
          {c.teaching.length > 4 && ` and ${c.teaching.length - 4} more`}
        </p>
      )}
      {gaps.length > 0 && <p className="text-accent">{gaps.join(' · ')}. {(!c || c.teaching.length === 0) && <Link to="/library" className="font-medium underline">Add or read files in Library</Link>}</p>}
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        {c && c.questions > 0 && (
          <Link to={`/questions?codes=${enc}`} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
            <ListChecks className="size-3.5" /> Practise {c.questions} question{c.questions === 1 ? '' : 's'} from your files
          </Link>
        )}
        {c && c.teaching.length > 0 && (
          <Link to={`/practice?codes=${enc}`} className="inline-flex items-center gap-1 font-medium text-primary hover:underline">
            <Sparkles className="size-3.5" /> Make new questions from your reading
          </Link>
        )}
      </p>
    </div>
  )
}

function OutlineView({ topics, coverage, show, onAdd }: { topics: Topic[]; coverage: Map<string, Coverage> | undefined; show: Show; onAdd(code: string): void }) {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const uncategorized = topics.filter((t) => t.category_codes.length === 0)

  return (
    <div className="space-y-4">
      {EXAM_SECTIONS.map((section) => {
        const groups =
          section.id === 'cars'
            ? [{ key: 'cars', title: 'CARS skills', cats: CARS_SKILLS.map((s) => ({ code: s.code, title: s.title })) }]
            : FOUNDATIONAL_CONCEPTS.filter((f) => f.section === section.id).map((f) => ({
                key: `fc${f.number}`,
                title: `Foundational Concept ${f.number}: ${f.title}`,
                cats: CONTENT_CATEGORIES.filter((c) => c.concept === f.number),
              }))
        const count = topics.filter((t) => groups.some((g) => g.cats.some((c) => t.category_codes.includes(c.code)))).length
        const visible = (code: string) =>
          show === 'unlearned' ? areaUnlearned(code, topics) : !coverage || show === 'all' || coverageLevel(coverage.get(code)) === show
        if (!groups.some((g) => g.cats.some((c) => visible(c.code)))) return null
        return (
          <Card key={section.id}>
            <CardHeader
              title={section.name}
              description={`${section.short} · ${count} of your topics`}
              action={<LearnedBar {...learnedCount(topics.filter((t) => groups.some((g) => g.cats.some((c) => t.category_codes.includes(c.code)))))} />}
            />
            <CardBody className="space-y-3 pt-0">
              {groups.filter((g) => g.cats.some((c) => visible(c.code))).map((g) => (
                <div key={g.key}>
                  {section.id !== 'cars' && <p className="mb-1 text-xs font-semibold text-muted">{g.title}</p>}
                  <ul className="space-y-1">
                    {g.cats.map((c) => {
                      const cov = coverage?.get(c.code)
                      const level = coverageLevel(cov)
                      if (!visible(c.code)) return null
                      const inCat = topics.filter((t) => t.category_codes.includes(c.code))
                      const isOpen = open[c.code] ?? false
                      return (
                        <li key={c.code} className="rounded-lg border border-line">
                          <button onClick={() => setOpen({ ...open, [c.code]: !isOpen })} className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-surface-2" aria-expanded={isOpen}>
                            {isOpen ? <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted" /> : <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted" />}
                            <span className="min-w-0 flex-1">
                              <span className="font-semibold text-ink">{c.code.replace('CARS-', 'CARS ')}</span> <span className="text-ink">{c.title}</span>
                            </span>
                            {coverage && (
                              <span className="hidden shrink-0 text-xs tabular-nums text-muted sm:inline">
                                {cov?.questions ?? 0} Q · {cov?.teaching.length ?? 0} reading
                              </span>
                            )}
                            {coverage && <Badge tone={LEVEL_BADGE[level].tone} className="shrink-0">{LEVEL_BADGE[level].text}</Badge>}
                            <span title={`${learnedCount(inCat).learned} of ${inCat.length} of your topics learned`}>
                              <Badge tone={inCat.length && learnedCount(inCat).learned === inCat.length ? 'primary' : 'neutral'} className="shrink-0 tabular-nums">
                                {inCat.length ? `${learnedCount(inCat).learned}/${inCat.length}` : 0}
                              </Badge>
                            </span>
                          </button>
                          {isOpen && (
                            <div className="border-t border-line px-3 pb-2 pl-9">
                              {inCat.length > 0 ? <TopicList topics={inCat} /> : <p className="py-2 text-xs text-muted">No topics here yet.</p>}
                              {coverage && <AreaLibrary code={c.code} c={cov} />}
                              <button onClick={() => onAdd(c.code)} className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                                <Plus className="size-3.5" /> Add a topic to {c.code.replace('CARS-', 'CARS ')}
                              </button>
                            </div>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </CardBody>
          </Card>
        )
      })}
      {uncategorized.length > 0 && (
        <Card>
          <CardHeader title="Not yet placed in the outline" description="Edit these topics to add content categories." />
          <CardBody className="pt-0"><TopicList topics={uncategorized} /></CardBody>
        </Card>
      )}
    </div>
  )
}

function SubjectView({ topics }: { topics: Topic[] }) {
  if (topics.length === 0) {
    return (
      <Card>
        <CardBody className="pt-5">
          <EmptyState icon={<GraduationCap className="size-6" />} title="No topics yet">
            Create topics as you study, for example "Acids and Bases" under General Chemistry. Each one gets a workspace for notes and linked study.
          </EmptyState>
        </CardBody>
      </Card>
    )
  }
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {[...SUBJECTS.map((s) => ({ id: s.id as string | null, name: s.name })), { id: null, name: 'No subject' }].map((s) => {
        const list = topics.filter((t) => t.subject === s.id)
        if (list.length === 0) return null
        return (
          <Card key={s.id ?? 'none'}>
            <CardHeader title={s.name} description={`${list.length} topic${list.length === 1 ? '' : 's'}`} />
            <CardBody className="pt-0"><TopicList topics={list} /></CardBody>
          </Card>
        )
      })}
    </div>
  )
}
