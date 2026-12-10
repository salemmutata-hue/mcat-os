import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { daysUntil, formatLongDate, todayKey } from '@/lib/dates'
import { loadAvailability, restDaysOf } from '@/lib/availability'
import { savePreference } from '@/lib/preferences'
import { cleanProgress, planAamc, replaceable, statuses, type AamcKind, type AamcProgress, type ItemStatus } from './materials'

const GROUPS: { title: string; kinds: AamcKind[]; emoji: string; tint: string }[] = [
  { title: 'Full-length practice exams', kinds: ['sample', 'exam'], emoji: '🏁', tint: 'bg-danger' },
  { title: 'Question packs', kinds: ['pack'], emoji: '✍️', tint: 'bg-tint-2' },
  { title: 'Section Bank', kinds: ['section_bank'], emoji: '🎯', tint: 'bg-tint-1' },
  { title: 'CARS', kinds: ['cars_bank'], emoji: '📜', tint: 'bg-tint-4' },
]
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

/** AAMC Materials: what you've used of the official practice material, and a schedule that saves the full-lengths for the end. */
export function AamcPage() {
  const { repo, invalidate } = useData()
  const q = useRepoQuery('aamc', async (r) => {
    const [profile, logs, tasks] = await Promise.all([r.getProfile(), r.listScoreLogs(), r.listTasks()])
    return { profile, logs, tasks }
  })
  const [p, setP] = useState<AamcProgress | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [allWeeks, setAllWeeks] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const stored = q.data?.profile?.preferences?.aamc
  useEffect(() => {
    if (q.data && p === null) setP(cleanProgress(stored))
  }, [q.data, stored, p])

  function change(next: AamcProgress) {
    setP(next)
    setResult(null)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      savePreference(repo, 'aamc', next).then(() => setSaveError(null), (e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)))
    }, 500)
  }

  if (q.loading && !q.data) return <Spinner label="Loading your AAMC materials" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  if (!p) return <Spinner label="Loading your AAMC materials" />
  const { profile, logs, tasks } = q.data!
  const today = todayKey()
  const examDate = profile?.exam_date ?? null
  const list = statuses(p, logs)
  const avail = loadAvailability()
  const restDays = avail ? restDaysOf(avail.week) : [0]
  const plan = examDate ? planAamc({ today, examDate, progress: p, logs, restDays, daysOff: avail?.daysOff }) : null
  const old = replaceable(tasks, today)
  const used = list.filter((s) => !s.skipped)
  const doneQs = used.reduce((n, s) => n + (s.item.kind === 'exam' || s.item.kind === 'sample' ? 0 : s.done), 0)
  const allQs = used.reduce((n, s) => n + (s.item.kind === 'exam' || s.item.kind === 'sample' ? 0 : s.total), 0)
  const flsDone = used.filter((s) => (s.item.kind === 'exam' || s.item.kind === 'sample') && s.done >= 1).length
  const flsAll = used.filter((s) => s.item.kind === 'exam' || s.item.kind === 'sample').length

  async function addToPlan() {
    if (!plan) return
    setBusy(true)
    setError(null)
    try {
      for (const t of old) await repo.deleteTask(t.id)
      for (const t of plan.tasks) await repo.createTask(t.task)
      setResult(`Added ${plan.tasks.length} tasks to your planner${old.length ? `, replacing ${old.length} open ones from the last AAMC schedule` : ''}.`)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const weeks = plan ? groupByWeek(plan.tasks.map((t) => ({ date: t.date, title: t.task.title, type: t.task.task_type ?? 'other' }))) : []

  return (
    <>
      <PageHeader
        title="AAMC Materials"
        description="Track the official AAMC practice material and get a schedule that saves your full-lengths for the final four weeks. Question counts are from AAMC's product pages (December 2026)."
      />
      {saveError && <Alert tone="error">Couldn't save your progress to your account: {saveError}</Alert>}

      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Card>
            <CardHeader title="📦 What you've used" description={`${flsDone}/${flsAll} full-lengths taken · ${doneQs}/${allQs} questions done`} />
            <CardBody className="space-y-5 pt-0">
              {GROUPS.map((g) => (
                <section key={g.title} className="space-y-2">
                  <h3 className="text-sm font-semibold text-ink">{g.emoji} {g.title}</h3>
                  <ul className="space-y-2">
                    {list.filter((s) => g.kinds.includes(s.item.kind)).map((s) => (
                      <ItemRow key={s.item.id} s={s} tint={g.tint} p={p} onChange={change} />
                    ))}
                  </ul>
                </section>
              ))}
              <p className="text-xs text-muted">Full-lengths you log in the <Link to="/scores" className="text-primary underline">Score Log</Link> as AAMC (for example "AAMC Practice Exam 3") are checked off here by themselves.</p>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="🗓️ Your AAMC schedule" description="One full-length a week on your exam day, the last one a week before test day, each followed by a two-day review. Question packs come first, the Section Bank in the last 8 weeks, CARS throughout." />
            <CardBody className="space-y-4 pt-0">
              {!examDate ? (
                <Alert tone="info">Set your test date in <Link to="/settings" className="underline">Settings</Link> to get a schedule.</Alert>
              ) : (
                <>
                  <div className="grid gap-3 @lg:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium text-ink">Test day</p>
                      <p className="text-sm text-muted">{formatLongDate(examDate)} · {Math.max(0, daysUntil(examDate))} days away</p>
                    </div>
                    <Field label="Full-length day">
                      {(id) => (
                        <Select id={id} value={p.examDay} onChange={(e) => change({ ...p, examDay: Number(e.target.value) })}>
                          {WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
                        </Select>
                      )}
                    </Field>
                  </div>
                  <p className="text-xs text-muted">Rest days come from your <Link to="/planner/review-schedule" className="text-primary underline">usual week</Link> ({restDays.length ? restDays.map((d) => WEEKDAYS[d]).join(', ') : 'none'}).</p>
                  {plan!.notes.map((n) => <Alert key={n} tone="info">{n}</Alert>)}
                  {plan!.tasks.length === 0 ? (
                    <p className="text-sm text-muted">Nothing left to schedule. 🎉</p>
                  ) : (
                    <ol className="space-y-3">
                      {(allWeeks ? weeks : weeks.slice(0, 4)).map((w) => (
                        <li key={w.start} className="rounded-lg border border-line p-3">
                          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Week of {fmtDay(w.start)}</p>
                          <ul className="mt-1.5 space-y-1">
                            {w.items.map((t, i) => (
                              <li key={i} className="flex gap-2 text-sm">
                                <span className="w-24 shrink-0 tabular-nums text-muted">{fmtDay(t.date)}</span>
                                <span className={cn('min-w-0 flex-1', t.type === 'practice_exam' ? 'font-semibold text-danger' : 'text-ink')}>{t.title}</span>
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ol>
                  )}
                  {weeks.length > 4 && (
                    <Button variant="secondary" size="sm" onClick={() => setAllWeeks(!allWeeks)}>{allWeeks ? 'Show the first 4 weeks' : `Show all ${weeks.length} weeks`}</Button>
                  )}
                  {error && <Alert tone="error">Couldn't add the schedule: {error}</Alert>}
                  {result && <Alert tone="success">{result} <Link to="/planner" className="underline">Open the planner</Link></Alert>}
                  {plan!.tasks.length > 0 && (
                    <div className="space-y-1">
                      <Button onClick={() => void addToPlan()} loading={busy} disabled={busy}>{old.length ? 'Update my plan' : 'Add to my plan'}</Button>
                      {old.length > 0 && <p className="text-xs text-muted">Replaces the {old.length} open AAMC tasks from today on. Done tasks and your own tasks stay.</p>}
                    </div>
                  )}
                </>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </>
  )
}

function ItemRow({ s, tint, p, onChange }: { s: ItemStatus; tint: string; p: AamcProgress; onChange: (p: AamcProgress) => void }) {
  const { item } = s
  const isExam = item.kind === 'exam' || item.kind === 'sample'
  const pct = Math.round((s.done / s.total) * 100)
  return (
    <li className={cn('rounded-lg border border-line p-3', s.skipped && 'opacity-60')}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="min-w-0 flex-1 text-sm font-medium text-ink">
          {item.name} {item.free && <Badge tone="primary">Free</Badge>}
        </p>
        {isExam ? (
          s.loggedOn ? (
            <Badge tone="primary">✓ Taken {fmtDay(s.loggedOn)} (Score Log)</Badge>
          ) : (
            <label className="flex items-center gap-1.5 text-sm text-ink">
              <input type="checkbox" checked={s.done >= 1} disabled={s.skipped} onChange={(e) => onChange({ ...p, done: { ...p.done, [item.id]: e.target.checked ? 1 : 0 } })} />
              Taken
            </label>
          )
        ) : (
          <label className="flex items-center gap-1.5 whitespace-nowrap text-sm text-muted">
            <span className="w-20"><Input
              type="number" min={0} max={s.total} value={s.done} disabled={s.skipped} aria-label={`${item.name} questions done`} className="h-8"
              onChange={(e) => {
                const n = Math.max(0, Math.min(s.total, Math.floor(Number(e.target.value) || 0)))
                onChange({ ...p, done: { ...p.done, [item.id]: n } })
              }}
            /></span>
            / {s.total}
          </label>
        )}
        <label className="flex items-center gap-1.5 text-xs text-muted">
          <input type="checkbox" checked={s.skipped} onChange={(e) => {
            const skip = { ...p.skip }
            if (e.target.checked) skip[item.id] = true
            else delete skip[item.id]
            onChange({ ...p, skip })
          }} />
          Skip
        </label>
      </div>
      {!isExam && (
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${item.name} progress`}>
          <div className={cn('h-full rounded-full', tint)} style={{ width: `${pct}%` }} />
        </div>
      )}
    </li>
  )
}

function groupByWeek<T extends { date: string }>(items: T[]): { start: string; items: T[] }[] {
  const out: { start: string; items: T[] }[] = []
  for (const it of items) {
    const d = new Date(`${it.date}T12:00:00`)
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
    const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const last = out.at(-1)
    if (last?.start === start) last.items.push(it)
    else out.push({ start, items: [it] })
  }
  return out
}

