import { Flag, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Select, Spinner } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { Milestone, MilestoneKind, NewMilestone } from '@/data/types'
import { MCAT_SCORE_MAX, MCAT_SCORE_MIN } from '@/data/catalog'
import { cn } from '@/lib/cn'
import { parseDateKey } from '@/lib/dates'
import { countdown, daysTo, kindOf, MILESTONE_KINDS, suggestFromExam } from './milestones'

const fmt = (key: string) => parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

/** Goals and milestones with countdowns: full-lengths, finishing content review, score goals. */
export function Milestones({ today }: { today: string }) {
  const q = useRepoQuery('milestones', (r) => r.listMilestones())
  const profileQ = useRepoQuery('profile', (r) => r.getProfile())
  const create = useMutation((r, m: NewMilestone) => r.createMilestone(m))
  const update = useMutation((r, id: string, u: Partial<Milestone>) => r.updateMilestone(id, u))
  const remove = useMutation((r, id: string) => r.deleteMilestone(id))
  const [adding, setAdding] = useState(false)
  const [showDone, setShowDone] = useState(false)

  const all = q.data ?? []
  const open = all.filter((m) => !m.done_at)
  const done = all.filter((m) => m.done_at)
  const examDate = profileQ.data?.exam_date ?? null
  const have = new Set(all.map((m) => m.title.toLowerCase()))
  const suggestions = examDate ? suggestFromExam(examDate, today).filter((s) => !have.has(s.title.toLowerCase())) : []
  const error = q.error?.message ?? create.error ?? update.error ?? remove.error

  return (
    <Card className="my-6">
      <CardHeader
        title="Goals and milestones"
        icon={<Flag className="size-4" />}
        description={examDate ? `Test day ${countdown(examDate, today).toLowerCase()} (${fmt(examDate)}).` : 'Dated goals with a countdown.'}
        action={
          !adding && (
            <Button size="sm" variant="secondary" onClick={() => setAdding(true)}>
              <Plus className="size-4" /> Add a goal
            </Button>
          )
        }
      />
      <CardBody className="space-y-3 pt-0">
        {error && <Alert tone="error">{error}</Alert>}
        {adding && <GoalForm pending={create.pending} onCancel={() => setAdding(false)} onSubmit={async (m) => { if (await create.run(m)) setAdding(false) }} />}
        {q.loading && !q.data ? (
          <Spinner label="Loading goals" />
        ) : (
          <>
            {open.length === 0 && !adding && (
              <p className="text-sm text-muted">
                No goals yet. Add your full-length dates, when you want content review done, or a score you are aiming for.
                {!examDate && <> <Link to="/settings" className="font-medium text-primary hover:underline">Set your exam date</Link> to get suggested dates.</>}
              </p>
            )}
            {open.length > 0 && (
              <ul className="space-y-1.5">
                {open.map((m) => <GoalRow key={m.id} m={m} today={today} onDone={() => void update.run(m.id, { done_at: new Date().toISOString() })} onDelete={() => void remove.run(m.id)} />)}
              </ul>
            )}
            {suggestions.length > 0 && (
              <div className="rounded-xl border border-dashed border-line p-3">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink">
                  <Sparkles className="size-3.5 text-accent" /> Suggested from your exam date (tap to add)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((s) => (
                    <button
                      key={s.title}
                      type="button"
                      disabled={create.pending}
                      onClick={() => void create.run(s)}
                      className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium hover:opacity-80', kindOf(s.kind).tint)}
                    >
                      <span aria-hidden>{kindOf(s.kind).emoji}</span> {s.title} · {parseDateKey(s.due_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-muted">A common pattern, not a rule: content done about 10 weeks out, then a full-length every other week, the last one a week before test day.</p>
              </div>
            )}
            {done.length > 0 && (
              <div>
                <button type="button" className="text-xs font-medium text-muted hover:text-ink" onClick={() => setShowDone((x) => !x)} aria-expanded={showDone}>
                  {showDone ? 'Hide' : 'Show'} {done.length} reached
                </button>
                {showDone && (
                  <ul className="mt-1.5 space-y-1.5">
                    {done.map((m) => <GoalRow key={m.id} m={m} today={today} onDone={() => void update.run(m.id, { done_at: null })} onDelete={() => void remove.run(m.id)} />)}
                  </ul>
                )}
              </div>
            )}
          </>
        )}
      </CardBody>
    </Card>
  )
}

function GoalRow({ m, today, onDone, onDelete }: { m: Milestone; today: string; onDone(): void; onDelete(): void }) {
  const k = kindOf(m.kind)
  const d = daysTo(m.due_date, today)
  const late = !m.done_at && d < 0
  return (
    <li className={cn('flex items-center gap-2 rounded-lg border p-2', late ? 'border-danger/40 bg-danger-soft' : 'border-line')}>
      <input type="checkbox" className="size-4 shrink-0 accent-[var(--color-primary)]" checked={Boolean(m.done_at)} onChange={onDone} aria-label={m.done_at ? `Mark ${m.title} not reached` : `Mark ${m.title} reached`} />
      <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg text-base', k.tint)} aria-hidden>{k.emoji}</span>
      <span className="min-w-0 flex-1">
        <span className={cn('block truncate text-sm font-medium text-ink', m.done_at && 'line-through opacity-60')}>
          {m.title}
          {m.target_score != null && <span className="font-normal text-muted"> · aim {m.target_score}</span>}
        </span>
        <span className="block text-xs text-muted">{fmt(m.due_date)}{m.notes ? ` · ${m.notes}` : ''}</span>
      </span>
      {!m.done_at && (
        <span className={cn('shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold', late ? 'text-danger' : d <= 7 ? 'bg-accent/15 text-accent' : 'bg-surface-2 text-ink')}>
          {countdown(m.due_date, today)}
        </span>
      )}
      <button type="button" onClick={onDelete} className="shrink-0 rounded-md p-1 text-muted hover:bg-surface-2 hover:text-danger" aria-label={`Delete ${m.title}`}>
        <Trash2 className="size-4" />
      </button>
    </li>
  )
}

function GoalForm({ pending, onCancel, onSubmit }: { pending: boolean; onCancel(): void; onSubmit(m: NewMilestone): Promise<void> }) {
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState<MilestoneKind>('full_length')
  const [date, setDate] = useState('')
  const [score, setScore] = useState('')
  const [err, setErr] = useState<string | null>(null)
  return (
    <form
      className="grid gap-3 rounded-xl border border-line p-3 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (!title.trim()) return setErr('Give the goal a name.')
        if (!date) return setErr('Pick a date.')
        const s = Number(score)
        if (kind === 'score' && score && (!Number.isInteger(s) || s < MCAT_SCORE_MIN || s > MCAT_SCORE_MAX)) return setErr(`Target score must be between ${MCAT_SCORE_MIN} and ${MCAT_SCORE_MAX}.`)
        setErr(null)
        void onSubmit({ title: title.trim(), kind, due_date: date, target_score: kind === 'score' && score ? s : null })
      }}
    >
      <Field label="Goal">{(id) => <Input id={id} value={title} maxLength={200} placeholder="Full-length 2" onChange={(e) => setTitle(e.target.value)} />}</Field>
      <Field label="Kind">
        {(id) => (
          <Select id={id} value={kind} onChange={(e) => setKind(e.target.value as MilestoneKind)}>
            {MILESTONE_KINDS.map((k) => <option key={k.id} value={k.id}>{k.emoji} {k.name}</option>)}
          </Select>
        )}
      </Field>
      <Field label="Date">{(id) => <Input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} />}</Field>
      {kind === 'score' && (
        <Field label="Target score" hint={`${MCAT_SCORE_MIN}–${MCAT_SCORE_MAX}`}>
          {(id) => <Input id={id} type="number" inputMode="numeric" value={score} onChange={(e) => setScore(e.target.value)} />}
        </Field>
      )}
      {err && <Alert tone="error" className="sm:col-span-2">{err}</Alert>}
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" loading={pending} disabled={pending}>Add goal</Button>
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </form>
  )
}
