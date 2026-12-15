import { ArrowRight, Atom, Lightbulb, Plus, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { missTexts, suggestNewPairs, suggestPairs, type CustomPair } from './confusions'
import { CustomEditor } from './CustomEditor'
import { CONFUSIONS, SECTION_LABEL, type ConfusionPair } from './library'
import { useConfusionRecord } from './useConfusionRecord'

type Filter = ConfusionPair['section'] | 'all' | 'mine'

/** /confusions — side-by-side comparisons of things students mix up. */
export function ConfusionsPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const missQ = useRepoQuery('confusion-misses', async (r) => {
    const [mistakes, attempts, topics] = await Promise.all([r.listMistakes(), r.listAttempts(), r.listTopics()])
    return missTexts(mistakes, attempts, topics)
  })
  const { rec, loading, loadError, update } = useConfusionRecord()
  const [filter, setFilter] = useState<Filter>('all')
  const [editing, setEditing] = useState<Partial<CustomPair> | null>(params.get('new') !== null ? { a: params.get('a') ?? '', b: params.get('b') ?? '' } : null)

  const texts = useMemo(() => missQ.data ?? [], [missQ.data])
  const fromMisses = useMemo(() => suggestPairs(texts), [texts])
  const ideas = useMemo(() => suggestNewPairs(texts, rec.custom), [texts, rec.custom])
  const shown = filter === 'all' ? CONFUSIONS : filter === 'mine' ? [] : CONFUSIONS.filter((c) => c.section === filter)

  if (loading) return <Spinner label="Loading the Confusion Library" />

  async function saveCustom(p: CustomPair) {
    await update((r) => ({ ...r, custom: [...r.custom.filter((c) => c.id !== p.id), p] }))
    setEditing(null)
    setParams({}, { replace: true })
    navigate(`/confusions/${p.id}`)
  }

  return (
    <div>
      <PageHeader
        title="Confusion Library"
        description="Concepts that look alike, side by side: what really separates them, examples, the traps, and a quick sorting challenge."
        actions={
          <>
            <Button variant="secondary" onClick={() => setEditing({})}>
              <Plus className="h-4 w-4" /> My own comparison
            </Button>
            <Link to="/lab" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-2">
              <Atom className="h-4 w-4" /> Science Lab
            </Link>
          </>
        }
      />
      {loadError && <Alert tone="error">{loadError}</Alert>}
      {missQ.error && <Alert tone="error">Could not read your mistakes for suggestions: {missQ.error.message}</Alert>}

      {editing && (
        <Card className="mb-5">
          <CardHeader title={editing.id ? 'Edit comparison' : 'New comparison'} description="Saved to your account. Only you see it." />
          <CardBody>
            <CustomEditor
              start={editing}
              onSave={saveCustom}
              onCancel={() => {
                setEditing(null)
                setParams({}, { replace: true })
              }}
            />
          </CardBody>
        </Card>
      )}

      <Card className="mb-5">
        <CardHeader icon={<Sparkles className="h-4 w-4" />} title="Suggested from your mistakes" description="From what you wrote in the Mistake Notebook and on missed questions." />
        <CardBody>
          {missQ.loading && !missQ.data ? (
            <Spinner label="Reading your mistakes" />
          ) : !texts.length ? (
            <p className="text-sm text-muted">No notes on missed questions yet. When you log mistakes (or write what confused you on a miss), comparisons that match will show up here.</p>
          ) : !fromMisses.length && !ideas.length ? (
            <p className="text-sm text-muted">None of your {texts.length} notes on misses match a comparison yet. Writing “confused X with Y” or “picked X instead of Y” in a note makes a suggestion appear.</p>
          ) : (
            <div className="space-y-3">
              {fromMisses.length > 0 && (
                <ul className="grid gap-2 sm:grid-cols-2">
                  {fromMisses.slice(0, 6).map((s) => (
                    <li key={s.pair.id}>
                      <Link to={`/confusions/${s.pair.id}`} className="flex h-full flex-col rounded-xl border border-line p-3 hover:bg-surface-2">
                        <span className="flex items-center justify-between gap-2 font-semibold text-ink">
                          <span>
                            {s.pair.emoji} {s.pair.title}
                          </span>
                          <span className="rounded-full bg-tint-7-soft px-2 py-0.5 text-xs text-tint-7">
                            {s.hits} miss{s.hits === 1 ? '' : 'es'}
                          </span>
                        </span>
                        <span className="mt-1 text-xs text-muted">“{s.example}”</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {ideas.length > 0 && (
                <div>
                  <div className="mb-1.5 text-sm font-medium text-ink">New comparisons your notes suggest</div>
                  <ul className="space-y-1.5">
                    {ideas.map((x) => (
                      <li key={`${x.a}|${x.b}`} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-2 p-2.5">
                        <span className="min-w-0 text-sm">
                          <span className="font-semibold text-ink">
                            {x.a} vs {x.b}
                          </span>
                          <span className="block text-xs text-muted">“{x.example}”</span>
                        </span>
                        <Button size="sm" variant="secondary" onClick={() => setEditing({ a: x.a, b: x.b })}>
                          <Plus className="h-4 w-4" /> Make it
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </CardBody>
      </Card>

      <div role="tablist" aria-label="Section" className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {(['all', 'bb', 'cp', 'ps', 'skills', 'mine'] as Filter[]).map((f) => {
          const on = f === filter
          const label = f === 'all' ? 'All' : f === 'mine' ? `⭐ Mine (${rec.custom.length})` : `${SECTION_LABEL[f].emoji} ${SECTION_LABEL[f].label}`
          return (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setFilter(f)}
              className={cn('shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium', on ? 'border-transparent bg-primary text-primary-ink' : 'border-line bg-surface text-ink hover:bg-surface-2')}
            >
              {label}
            </button>
          )
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {shown.map((c) => {
          const score = rec.scores[c.id]
          return (
            <Link key={c.id} to={`/confusions/${c.id}`} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="grid grid-cols-2">
                <div className={cn('px-3 py-2.5 text-sm font-bold text-white dark:text-bg dark:text-bg', tint(c.a.tint).bg)}>{c.a.name}</div>
                <div className={cn('px-3 py-2.5 text-right text-sm font-bold text-white dark:text-bg dark:text-bg', tint(c.b.tint).bg)}>{c.b.name}</div>
              </div>
              <div className="flex flex-1 flex-col p-3">
                <p className="text-sm text-muted">
                  <span aria-hidden>{c.emoji} </span>
                  {c.tell}
                </p>
                <div className="mt-auto flex items-center justify-between pt-3 text-xs text-muted">
                  <span>
                    {SECTION_LABEL[c.section].emoji} {SECTION_LABEL[c.section].label}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium group-hover:text-ink">
                    {score ? `Sorted ${score[0]}/${score[1]}` : 'Not practised'} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          )
        })}
        {(filter === 'all' || filter === 'mine') &&
          rec.custom.map((c) => (
            <Link key={c.id} to={`/confusions/${c.id}`} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition hover:-translate-y-0.5 hover:shadow-md">
              <div className="grid grid-cols-2">
                <div className="bg-tint-9 px-3 py-2.5 text-sm font-bold text-white dark:text-bg dark:text-bg">{c.a}</div>
                <div className="bg-tint-10 px-3 py-2.5 text-right text-sm font-bold text-white dark:text-bg dark:text-bg">{c.b}</div>
              </div>
              <div className="flex flex-1 flex-col p-3">
                <p className="text-sm text-muted">{c.tell || `${c.rows.length} difference${c.rows.length === 1 ? '' : 's'} noted`}</p>
                <div className="mt-auto flex items-center justify-between pt-3 text-xs text-muted">
                  <span>⭐ My comparison</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </Link>
          ))}
      </div>
      {filter === 'mine' && !rec.custom.length && (
        <div className="rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">
          <Lightbulb className="mx-auto mb-2 h-6 w-6 text-accent" />
          You haven’t made a comparison yet. Use “My own comparison” for anything you keep mixing up.
        </div>
      )}
    </div>
  )
}
