import { ArrowRight, GitCompareArrows } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, PageHeader } from '@/components/ui'
import { cn } from '@/lib/cn'
import { modulesFor, SUBJECTS } from './modules'
import { moduleRecord, totals } from './progress'
import { tint } from './tints'
import type { LabSubject } from './types'
import { useLabRecord } from './useLabRecord'

/** /lab — the interactive science playground. */
export function LabPage() {
  const { rec, error } = useLabRecord()
  const [subject, setSubject] = useState<LabSubject>('biochem')
  const s = SUBJECTS.find((x) => x.id === subject)!
  const mods = modulesFor(subject)
  const all = totals(rec)
  return (
    <div>
      <PageHeader
        title="Science Lab"
        description="Move the variables, predict what happens, then prove it on a fresh problem. Every simulation runs on stated textbook equations, in the app, with no AI."
        actions={
          <Link to="/confusions" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-2">
            <GitCompareArrows className="h-4 w-4" /> Confusion Library
          </Link>
        }
      />
      {error && <Alert tone="error">{error}</Alert>}
      {all.tried > 0 && (
        <p className="mb-4 text-sm text-muted">
          So far: <span className="font-semibold text-ink">{all.right}</span> of {all.tried} predictions and challenges right, across {all.modules} simulation{all.modules === 1 ? '' : 's'}.
        </p>
      )}
      <div role="tablist" aria-label="Subject" className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {SUBJECTS.map((x) => {
          const on = x.id === subject
          const n = modulesFor(x.id).length
          return (
            <button
              key={x.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setSubject(x.id)}
              className={cn('flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium', on ? cn(tint(x.tint).bg, 'border-transparent text-white dark:text-bg dark:text-bg') : 'border-line bg-surface text-ink hover:bg-surface-2')}
            >
              <span aria-hidden>{x.emoji}</span> {x.label}
              <span className={cn('rounded-full px-1.5 text-xs', on ? 'bg-white/25' : 'bg-surface-2 text-muted')}>{n || 'soon'}</span>
            </button>
          )
        })}
      </div>

      {mods.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {mods.map((m) => {
            const r = moduleRecord(rec, m.id)
            const tried = r.predict[1] + r.challenge[1]
            const T = tint(m.tint)
            return (
              <Link key={m.id} to={`/lab/${m.id}`} className={cn('group flex flex-col rounded-2xl border border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-md')}>
                <div className="flex items-start gap-3">
                  <span className={cn('flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl', T.soft)} aria-hidden>
                    {m.emoji}
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-semibold text-ink">{m.title}</h2>
                    <p className="mt-0.5 text-sm text-muted">{m.blurb}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                  {m.codes.map((c) => (
                    <span key={c} className={cn('rounded-full px-2 py-0.5 font-semibold', T.soft, T.text)}>
                      {c}
                    </span>
                  ))}
                  <span className="ml-auto inline-flex items-center gap-1 font-medium text-muted group-hover:text-ink">
                    {tried ? `${r.predict[0] + r.challenge[0]}/${tried} right` : 'Not tried yet'} <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {s.planned.length > 0 && (
        <div className={cn('rounded-2xl p-4', tint(s.tint).soft)}>
          <h2 className="font-semibold text-ink">
            {s.emoji} {s.label}: being built next
          </h2>
          <p className="mt-1 text-sm text-muted">These simulations are planned for the next lab updates, each with Explore, Predict and Challenge modes:</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {s.planned.map((p) => (
              <li key={p} className="rounded-full bg-surface px-3 py-1 text-sm text-ink">
                {p}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
