import { Plus, Trash2, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Select, Spinner , useShowMore } from '@/components/ui'
import { labelOf, MISTAKE_STATUSES, MISTAKE_TYPES } from '@/data/catalog'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { MistakeUpdate, NewMistake } from '@/data/types'
import { addDays, parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { MistakeForm } from './MistakeForm'
import { MasteryBoard } from './MasteryBoard'
import { mistakePatterns, mistakesDue } from './stats'

export function MistakeNotebookPage() {
  const mistakesQ = useRepoQuery('mistakes', (r) => r.listMistakes())
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const create = useMutation((r, m: NewMistake) => r.createMistake(m))
  const update = useMutation((r, id: string, u: MistakeUpdate) => r.updateMistake(id, u))
  const remove = useMutation((r, id: string) => r.deleteMistake(id))
  const [adding, setAdding] = useState(false)
  const [typeFilter, setTypeFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('open')
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const today = todayKey()
  const all = mistakesQ.data ?? []
  const topics = topicsQ.data ?? []
  const due = mistakesDue(all, today)
  const patterns = mistakePatterns(all)
  const list = all.filter((m) => (!typeFilter || m.mistake_type === typeFilter) && (!statusFilter || m.status === statusFilter))
  const { shown, more } = useShowMore(list)

  return (
    <>
      <PageHeader title="Mistake Notebook" description="Every mistake, what kind it was, and when to look at it again."
        actions={<Button onClick={() => setAdding(true)}><Plus className="size-4" /> Add mistake</Button>} />

      {adding && (
        <Card className="mb-6">
          <CardHeader title="New mistake" />
          <CardBody>
            <MistakeForm topics={topics} pending={create.pending} serverError={create.error} onCancel={() => setAdding(false)}
              onSubmit={async (m) => { const ok = Boolean(await create.run(m)); if (ok) setAdding(false); return ok }} />
          </CardBody>
        </Card>
      )}
      {(mistakesQ.error || update.error || remove.error) && <Alert tone="error" className="mb-4">{mistakesQ.error?.message ?? update.error ?? remove.error}</Alert>}

      {mistakesQ.data && <MasteryBoard mistakes={all} topics={topics} today={today} />}

      <div className="mb-6 grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="Due for review" description={due.length ? `${due.length} open mistake${due.length === 1 ? '' : 's'} due today or earlier` : undefined} />
          <CardBody className="pt-0">
            {due.length === 0 ? <p className="text-sm text-muted">Nothing due.</p> : (
              <ul className="space-y-2 text-sm">
                {due.slice(0, 5).map((m) => (
                  <li key={m.id} className="flex items-start justify-between gap-2">
                    <span className="text-ink">{m.description}</span>
                    <button className="shrink-0 text-xs text-primary hover:underline" onClick={() => update.run(m.id, { status: 'reviewed', review_on: toDateKey(addDays(parseDateKey(today), 7)) })}>Reviewed</button>
                  </li>
                ))}
              </ul>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Patterns" description={all.length ? `From ${all.length} recorded mistake${all.length === 1 ? '' : 's'}` : undefined} />
          <CardBody className="pt-0">
            {patterns.length === 0 ? <p className="text-sm text-muted">Patterns appear once you record mistakes.</p> : (
              <>
                <ul className="space-y-1.5">
                  {patterns.slice(0, 6).map((p) => (
                    <li key={p.type} className="flex items-center gap-2 text-sm">
                      <span className="w-48 shrink-0 truncate text-ink">{labelOf(MISTAKE_TYPES, p.type)}</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-accent" style={{ width: `${(p.n / patterns[0].n) * 100}%` }} /></div>
                      <span className="w-8 text-right text-xs tabular-nums text-muted">{p.n}</span>
                    </li>
                  ))}
                </ul>
                {all.length < 10 && <p className="mt-3 text-xs text-muted">Too few mistakes to call anything a pattern yet.</p>}
              </>
            )}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="All mistakes" action={
          <div className="flex flex-wrap gap-2">
            <Select aria-label="Filter by type" className="h-8 w-44 py-1" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="">All types</option>
              {MISTAKE_TYPES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
            <Select aria-label="Filter by status" className="h-8 w-32 py-1" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">Any status</option>
              {MISTAKE_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          </div>
        } />
        <CardBody className="pt-0">
          {mistakesQ.loading && !mistakesQ.data ? <Spinner label="Loading mistakes" /> : list.length === 0 ? (
            <EmptyState compact icon={<TriangleAlert className="size-5" />} title={all.length ? 'Nothing matches these filters' : 'No mistakes recorded yet'}>
              Log questions in the Question Bank; incorrect or unsure answers offer to add a mistake here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {shown.map((m) => {
                const topic = topics.find((t) => t.id === m.topic_id)
                return (
                  <li key={m.id} className="group py-3">
                    <div className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm text-ink">{m.description}</p>
                        {m.lesson && <p className="mt-1 text-sm text-muted">→ {m.lesson}</p>}
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                          <Badge tone="accent">{labelOf(MISTAKE_TYPES, m.mistake_type)}</Badge>
                          {topic && <Link to={`/subjects/${topic.id}`} className="text-primary hover:underline">{topic.name}</Link>}
                          {m.review_on && <span>Review {m.review_on}</span>}
                          <span>· {labelOf(MISTAKE_STATUSES, m.status)}</span>
                        </div>
                      </div>
                      <div className="w-28 shrink-0">
                        <Select aria-label="Status" className="h-8 py-1 text-xs" value={m.status} onChange={(e) => update.run(m.id, { status: e.target.value as MistakeUpdate['status'] })}>
                          {MISTAKE_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                        </Select>
                      </div>
                      {confirmId === m.id ? (
                        <div className="flex shrink-0 gap-1 text-xs">
                          <button className="rounded px-2 py-1 text-danger hover:bg-danger-soft" onClick={() => { remove.run(m.id); setConfirmId(null) }}>Delete</button>
                          <button className="rounded px-2 py-1 text-muted hover:bg-surface-2" onClick={() => setConfirmId(null)}>Keep</button>
                        </div>
                      ) : (
                        <button className="shrink-0 rounded p-1 text-muted opacity-60 hover:text-danger group-hover:opacity-100" onClick={() => setConfirmId(m.id)} aria-label="Delete mistake"><Trash2 className="size-4" /></button>
                      )}
                    </div>
                  </li>
                )
              })}
              {more && <li>{more}</li>}
            </ul>
          )}
        </CardBody>
      </Card>
    </>
  )
}
