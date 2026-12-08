import { ChevronDown, ChevronRight, GraduationCap, Plus, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Input, PageHeader, Spinner } from '@/components/ui'
import { EXAM_SECTIONS, labelOf, SUBJECTS } from '@/data/catalog'
import { CARS_SKILLS, CONTENT_CATEGORIES, FOUNDATIONAL_CONCEPTS } from '@/data/curriculum'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewTopic, Topic } from '@/data/types'
import { cn } from '@/lib/cn'
import { KIND_LABEL, TopicForm } from './TopicForm'

type View = 'outline' | 'subject'

export function TopicsPage() {
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const create = useMutation((r, t: NewTopic) => r.createTopic(t))
  const [view, setView] = useState<View>('outline')
  const [adding, setAdding] = useState<{ categories: string[] } | null>(null)
  const [query, setQuery] = useState('')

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
        <OutlineView topics={topics} onAdd={(code) => setAdding({ categories: [code] })} />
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
        <li key={t.id}>
          <Link to={`/subjects/${t.id}`} className="flex items-center justify-between gap-3 py-2 text-sm hover:text-primary">
            <span className="truncate font-medium text-ink">{t.name}</span>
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

function OutlineView({ topics, onAdd }: { topics: Topic[]; onAdd(code: string): void }) {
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
        return (
          <Card key={section.id}>
            <CardHeader title={section.name} description={`${section.short} · ${count} of your topics`} />
            <CardBody className="space-y-3 pt-0">
              {groups.map((g) => (
                <div key={g.key}>
                  {section.id !== 'cars' && <p className="mb-1 text-xs font-semibold text-muted">{g.title}</p>}
                  <ul className="space-y-1">
                    {g.cats.map((c) => {
                      const inCat = topics.filter((t) => t.category_codes.includes(c.code))
                      const isOpen = open[c.code] ?? false
                      return (
                        <li key={c.code} className="rounded-lg border border-line">
                          <button onClick={() => setOpen({ ...open, [c.code]: !isOpen })} className="flex w-full items-start gap-2 px-3 py-2 text-left text-sm hover:bg-surface-2" aria-expanded={isOpen}>
                            {isOpen ? <ChevronDown className="mt-0.5 size-4 shrink-0 text-muted" /> : <ChevronRight className="mt-0.5 size-4 shrink-0 text-muted" />}
                            <span className="min-w-0 flex-1">
                              <span className="font-semibold text-ink">{c.code.replace('CARS-', 'CARS ')}</span> <span className="text-ink">{c.title}</span>
                            </span>
                            <Badge tone={inCat.length ? 'primary' : 'neutral'} className="shrink-0">{inCat.length}</Badge>
                          </button>
                          {isOpen && (
                            <div className="border-t border-line px-3 pb-2 pl-9">
                              {inCat.length > 0 ? <TopicList topics={inCat} /> : <p className="py-2 text-xs text-muted">No topics here yet.</p>}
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
