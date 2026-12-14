import { ArrowLeft, BookOpen, CalendarPlus, Coffee, RefreshCw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Select, Spinner, Stat } from '@/components/ui'
import { EXAM_SECTIONS, labelOf, TASK_TYPES } from '@/data/catalog'
import { CONTENT_CATEGORIES, sectionOfCategory } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Profile, Resource, ResourceSection, StudyTask, Topic } from '@/data/types'
import { evenWeek, loadAvailability, restDaysOf, saveAvailability } from '@/lib/availability'
import { cn } from '@/lib/cn'
import { daysUntil, formatMinutes, parseDateKey, todayKey } from '@/lib/dates'
import { DaysOff, WeekHours } from './Availability'
import { FreeTimeFromGoogle } from './GoogleCalendarSync'
import { buildSchedule, learnedCodes, planUpdate, progressFrom, publishersInLibrary, SCHEDULE_NOTE, subtopicOfTask, type ScheduleOptions } from './schedule'

interface Data {
  sections: ResourceSection[]
  resources: Resource[]
  topics: Topic[]
  tasks: StudyTask[]
  profile: Profile | null
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY_CHOICES = [14, 21, 28, 30, 35, 42, 60]
const HOUR_CHOICES = [1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8]
const PACE_CHOICES = [10, 15, 20, 25, 30, 40]
const SECTION_TINT: Record<string, string> = { bb: 'bg-tint-1-soft text-tint-1', cp: 'bg-tint-2-soft text-tint-2', ps: 'bg-tint-3-soft text-tint-3' }

const fmtDay = (key: string) => parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

/** Builds a content review schedule from the AAMC outline and your tagged books, then adds it to the Study Planner. */
export function ReviewSchedulePage() {
  const q = useRepoQuery('review-schedule', async (r): Promise<Data> => {
    const [sections, resources, topics, tasks, profile] = await Promise.all([r.listSections(), r.listResources(), r.listTopics(), r.listTasks(), r.getProfile().catch(() => null)])
    return { sections, resources, topics, tasks, profile }
  })
  return (
    <>
      <PageHeader
        title="Content review schedule"
        description="Spreads the AAMC content outline over the days you choose, with what to read from your own books (real page ranges), a short practice set after each area, and daily flashcards and CARS. Nothing is added to your planner until you say so."
        actions={<Link to="/planner" className="inline-flex h-10 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-ink hover:bg-surface-2"><ArrowLeft className="size-4" /> Study Planner</Link>}
      />
      {q.loading && !q.data ? <Spinner label="Loading your library" /> : q.error ? <Alert tone="error">{q.error.message}</Alert> : <Builder data={q.data!} />}
    </>
  )
}

function Builder({ data }: { data: Data }) {
  const { repo, invalidate } = useData()
  const learned = useMemo(() => learnedCodes(data.topics), [data.topics])
  const publishers = useMemo(() => publishersInLibrary(data.sections, data.resources), [data.sections, data.resources])
  const examIn = data.profile?.exam_date ? daysUntil(data.profile.exam_date) : null
  const [saved] = useState(() => loadAvailability())
  const [opts, setOpts] = useState<ScheduleOptions>(() => ({
    start: todayKey(),
    days: 30,
    restDays: saved ? restDaysOf(saved.week) : [0],
    minutesPerDay: saved?.week.find((m) => m > 0) ?? 240,
    weekMinutes: saved && new Set(saved.week.filter((m) => m > 0)).size > 1 ? saved.week : undefined,
    daysOff: saved?.daysOff.filter((d) => d >= todayKey()) ?? [],
    pagesPerHour: 20,
    codes: CONTENT_CATEGORIES.map((c) => c.code).filter((c) => !learned.has(c)),
    order: 'roadmap',
    publisher: publishers[0]?.id ?? 'any',
    cars: true,
    flashcards: true,
    breakdown: true,
  }))
  // Unfinished tasks from earlier schedules (overdue ones too): updating moves these instead of adding duplicates.
  const existing = useMemo(() => data.tasks.filter((t) => t.notes?.includes(SCHEDULE_NOTE) && (t.status === 'todo' || t.status === 'in_progress')), [data.tasks])
  const [mode, setMode] = useState<'update' | 'add'>(existing.length ? 'update' : 'add')
  const updating = mode === 'update' && existing.length > 0
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const added = done

  const set = (patch: Partial<ScheduleOptions>) => {
    setDone(null)
    setOpts((o) => ({ ...o, ...patch }))
  }
  const byDay = opts.weekMinutes != null
  const week = opts.weekMinutes ?? evenWeek(opts.minutesPerDay, opts.restDays)
  const weekKey = week.join()
  const daysOffKey = (opts.daysOff ?? []).join()
  // Remember your usual week for next time (and for Catch up).
  useEffect(() => saveAvailability({ week: weekKey.split(',').map(Number), daysOff: daysOffKey ? daysOffKey.split(',') : [] }), [weekKey, daysOffKey])
  const progress = useMemo(() => progressFrom(data.tasks), [data.tasks])
  // Time your own planner tasks already take on each day (not from a schedule).
  const busyMinutes = useMemo(() => {
    const out: Record<string, number> = {}
    for (const t of data.tasks) {
      if (!t.scheduled_date || t.notes?.includes(SCHEDULE_NOTE) || t.status === 'done' || t.status === 'skipped') continue
      out[t.scheduled_date] = (out[t.scheduled_date] ?? 0) + (t.estimated_minutes ?? 0)
    }
    return out
  }, [data.tasks])
  const schedule = useMemo(
    () => buildSchedule(updating ? { ...opts, progress, busy: busyMinutes } : opts, data.sections, data.resources, data.topics),
    [opts, data, updating, progress, busyMinutes],
  )
  const update = useMemo(() => (updating ? planUpdate(existing, schedule.tasks) : null), [updating, existing, schedule.tasks])
  const overdue = existing.filter((t) => t.scheduled_date && t.scheduled_date < todayKey()).length
  const tagged = new Set(data.sections.flatMap((s) => s.category_codes))

  const weeks = useMemo(() => {
    const byDay = new Map<string, typeof schedule.tasks>()
    for (const t of schedule.tasks) byDay.set(t.task.scheduled_date, [...(byDay.get(t.task.scheduled_date) ?? []), t])
    const out: { label: string; days: [string, typeof schedule.tasks][] }[] = []
    for (const entry of byDay) {
      const w = Math.floor((parseDateKey(entry[0]).getTime() - parseDateKey(opts.start).getTime()) / (7 * 86400000))
      if (!out[w]) out[w] = { label: `Week ${w + 1}`, days: [] }
      out[w].days.push(entry)
    }
    return out.filter(Boolean)
  }, [schedule, opts.start])

  function toggleRest(d: number) {
    set({ restDays: opts.restDays.includes(d) ? opts.restDays.filter((x) => x !== d) : [...opts.restDays, d].sort() })
  }
  function toggleCode(c: string) {
    set({ codes: opts.codes.includes(c) ? opts.codes.filter((x) => x !== c) : [...opts.codes, c] })
  }

  async function add() {
    setBusy(true)
    setError(null)
    let n = 0
    try {
      if (update) {
        for (const m of update.moves) {
          await repo.updateTask(m.id, { scheduled_date: m.scheduled_date, estimated_minutes: m.estimated_minutes })
          n++
        }
        for (const t of update.adds) {
          await repo.createTask(t)
          n++
        }
        for (const t of update.removes) {
          await repo.deleteTask(t.id)
          n++
        }
        setDone(`Plan updated: ${update.moves.length} moved, ${update.adds.length} added, ${update.removes.length} old unfinished removed, ${update.unchanged} unchanged. Finished tasks and your own tasks were not touched.`)
      } else {
        for (const p of schedule.tasks) {
          await repo.createTask(p.task)
          n++
        }
        setDone(`Added ${n} task${n === 1 ? '' : 's'} to your planner.`)
      }
    } catch (e) {
      setError(`${n ? `Made ${n} change${n === 1 ? '' : 's'}, then stopped: ` : ''}${e instanceof Error ? e.message : 'Could not save the plan.'}`)
    } finally {
      invalidate()
      setBusy(false)
    }
  }

  const studyDaysInWindow = schedule.usedDays.filter((d) => d <= schedule.windowEnd).length
  const total = schedule.tasks.reduce((a, t) => a + (t.task.estimated_minutes ?? 0), 0)
  const lastDay = schedule.usedDays.at(-1)

  return (
    <div className="grid items-start gap-4 @3xl:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] [&>*]:min-w-0">
      <div className="space-y-4">
        {existing.length > 0 && (
          <Card>
            <CardHeader title="You already have a plan" icon={<RefreshCw className="size-4" />} description={`${existing.length} unfinished task${existing.length === 1 ? '' : 's'} from your schedule${overdue ? `, ${overdue} of them overdue` : ''}.`} />
            <CardBody className="space-y-2 pt-0" role="radiogroup" aria-label="What to do with it">
              {([
                ['update', 'Update it (recommended)', 'Re-plans from your start day in the order below. Pages and practice sets you finished are skipped, unfinished tasks are moved instead of copied, and time your own tasks take is left free.'],
                ['add', 'Add a separate plan', 'Keeps your current plan and adds this one next to it. Use it for a second pass, not to change the order.'],
              ] as const).map(([id, label, hint]) => (
                <label key={id} className={cn('flex cursor-pointer gap-2 rounded-xl border p-3 text-sm', mode === id ? 'border-primary bg-primary-soft' : 'border-line')}>
                  <input type="radio" name="plan-mode" className="mt-1 size-4 accent-[var(--color-primary)]" checked={mode === id} onChange={() => { setMode(id); setDone(null) }} />
                  <span>
                    <span className="block font-medium text-ink">{label}</span>
                    <span className="block text-xs text-muted">{hint}</span>
                  </span>
                </label>
              ))}
            </CardBody>
          </Card>
        )}
        <Card>
          <CardHeader title="Your time" icon={<Coffee className="size-4" />} />
          <CardBody className="space-y-3 pt-0">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Start">{(id) => <Input id={id} type="date" value={opts.start} onChange={(e) => e.target.value && set({ start: e.target.value })} />}</Field>
              <Field label="Fit into" hint={examIn != null && examIn > 0 ? `Exam in ${examIn} days` : undefined}>
                {(id) => (
                  <Select id={id} value={opts.days} onChange={(e) => set({ days: Number(e.target.value) })}>
                    {DAY_CHOICES.map((d) => <option key={d} value={d}>{d} days</option>)}
                  </Select>
                )}
              </Field>
              {!byDay && (
                <Field label="Study a day">
                  {(id) => (
                    <Select id={id} value={opts.minutesPerDay} onChange={(e) => set({ minutesPerDay: Number(e.target.value) })}>
                      {(HOUR_CHOICES.includes(opts.minutesPerDay / 60) ? HOUR_CHOICES : [...HOUR_CHOICES, opts.minutesPerDay / 60].sort((a, b) => a - b)).map((h) => <option key={h} value={h * 60}>{formatMinutes(h * 60)}</option>)}
                    </Select>
                  )}
                </Field>
              )}
              <Field label="Reading pace">
                {(id) => (
                  <Select id={id} value={opts.pagesPerHour} onChange={(e) => set({ pagesPerHour: Number(e.target.value) })}>
                    {PACE_CHOICES.map((p) => <option key={p} value={p}>{p} pages/hour</option>)}
                  </Select>
                )}
              </Field>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input
                type="checkbox"
                className="size-4 accent-[var(--color-primary)]"
                checked={byDay}
                onChange={(e) => (e.target.checked ? set({ weekMinutes: week }) : set({ weekMinutes: undefined, restDays: restDaysOf(week), minutesPerDay: Math.max(...week, 60) }))}
              />
              Different hours on different days (work, church, classes)
            </label>
            {byDay ? (
              <WeekHours week={week} onChange={(w) => set({ weekMinutes: w, restDays: restDaysOf(w) })} />
            ) : (
              <div>
                <p className="mb-1.5 text-sm font-medium text-ink">Rest days</p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Rest days">
                  {WEEKDAYS.map((w, i) => (
                    <button key={w} type="button" aria-pressed={opts.restDays.includes(i)} onClick={() => toggleRest(i)} className={cn('h-8 rounded-full border px-3 text-xs font-medium', opts.restDays.includes(i) ? 'border-accent bg-accent/15 text-accent' : 'border-line text-muted hover:bg-surface-2')}>
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <FreeTimeFromGoogle start={opts.start} onUse={(w) => set({ weekMinutes: w, restDays: restDaysOf(w) })} />
            <DaysOff days={opts.daysOff ?? []} min={opts.start} onChange={(d) => set({ daysOff: d })} />
            <Field label="Order">
              {(id) => (
                <Select id={id} value={opts.order} onChange={(e) => set({ order: e.target.value as ScheduleOptions['order'] })}>
                  <option value="roadmap">Road map: groundwork first (Knowledge Map), sections mixed</option>
                  <option value="mixed">Mix sections (Bio, Chem/Phys, Psych/Soc in turn)</option>
                  <option value="section">One section at a time</option>
                </Select>
              )}
            </Field>
            <label className="flex items-start gap-2 rounded-xl border border-line bg-tint-1-soft/40 p-3 text-sm text-ink">
              <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-primary)]" checked={!!opts.breakdown} onChange={(e) => set({ breakdown: e.target.checked })} />
              <span>
                <span className="font-medium">🗺️ Break areas into AAMC subtopics</span>
                <span className="block text-xs text-muted">One task per Content Map subtopic (e.g. 1A.4 Enzyme Structure and Function), still in the order above. Subtopics you've marked Practicing or Ready to Review are skipped.</span>
              </span>
            </label>
            <Field label="Read from" hint="Areas your choice has nothing tagged on use your other books.">
              {(id) => (
                <Select id={id} value={opts.publisher} onChange={(e) => set({ publisher: e.target.value as ScheduleOptions['publisher'] })}>
                  <option value="any">Whichever book has the most on each area</option>
                  {publishers.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.areas} areas)</option>)}
                </Select>
              )}
            </Field>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" className="size-4 accent-[var(--color-primary)]" checked={opts.flashcards} onChange={(e) => set({ flashcards: e.target.checked })} /> Flashcards every study day (20 min)
            </label>
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" className="size-4 accent-[var(--color-primary)]" checked={opts.cars} onChange={(e) => set({ cars: e.target.checked })} /> CARS passages every study day (30 min)
            </label>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Areas to cover"
            icon={<BookOpen className="size-4" />}
            description={`${opts.codes.length} of ${CONTENT_CATEGORIES.length} AAMC content areas.${learned.size ? ' Areas you checked off as learned start unticked.' : ''}`}
            action={
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" onClick={() => set({ codes: CONTENT_CATEGORIES.map((c) => c.code) })}>All</Button>
                <Button size="sm" variant="ghost" onClick={() => set({ codes: [] })}>None</Button>
              </div>
            }
          />
          <CardBody className="space-y-3 pt-0">
            {(['bb', 'cp', 'ps'] as const).map((s) => (
              <div key={s}>
                <p className={cn('mb-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold', SECTION_TINT[s])}>{labelOf(EXAM_SECTIONS.map((e) => ({ id: e.id, name: e.short })), s)}</p>
                <ul className="space-y-1">
                  {CONTENT_CATEGORIES.filter((c) => sectionOfCategory(c.code) === s).map((c) => (
                    <li key={c.code}>
                      <label className="flex cursor-pointer items-start gap-2 text-sm">
                        <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" checked={opts.codes.includes(c.code)} onChange={() => toggleCode(c.code)} />
                        <span className="min-w-0 flex-1">
                          <span className="font-medium text-ink">{c.code}</span> <span className="text-muted">{c.title}</span>
                        </span>
                        {learned.has(c.code) && <Badge tone="primary">Learned</Badge>}
                        {!tagged.has(c.code) && <Badge tone="neutral">No reading</Badge>}
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Your schedule" icon={<CalendarPlus className="size-4" />} description={`${fmtDay(opts.start)} to ${fmtDay(schedule.windowEnd)}. Reading first, then 10 questions when an area is done.`} />
        <CardBody className="space-y-4 pt-0">
          {schedule.dailyContentMinutes < 15 ? (
            <Alert tone="error">{week.every((m) => m === 0) ? 'Every day is a rest day. Give at least one day some study time.' : 'The daily flashcards and CARS take up all of your study time. Study longer each day, or turn one of them off.'}</Alert>
          ) : opts.codes.length === 0 ? (
            <p className="text-sm text-muted">Tick at least one area to build a schedule.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <Stat label="Study days" value={schedule.usedDays.length} sub={`${studyDaysInWindow} in your window`} />
                <Stat label="Total time" value={formatMinutes(total)} sub={`${formatMinutes(schedule.contentMinutes)} reading and practice`} />
                <Stat label="Areas" value={opts.codes.length} sub={schedule.noReading.length ? `${schedule.noReading.length} without reading` : 'All have reading'} />
                <Stat label="Finishes" value={lastDay ? fmtDay(lastDay) : null} sub={schedule.overflowDays ? `${schedule.overflowDays} study days late` : 'On time'} />
              </div>
              {schedule.overflowDays > 0 && (
                <Alert tone="warning">
                  This needs {schedule.overflowDays} more study day{schedule.overflowDays === 1 ? '' : 's'} than fit by {fmtDay(schedule.windowEnd)}. Study longer each day, read faster, take fewer rest days or days off, untick areas you know well, or give it more days.
                </Alert>
              )}
              {schedule.shortDays > 0 && (
                <p className="text-xs text-muted">
                  {schedule.shortDays} short day{schedule.shortDays === 1 ? ' is' : 's are'} left free: the daily flashcards and CARS would fill {schedule.shortDays === 1 ? 'it' : 'them'} with no time left for reading.
                </p>
              )}
              {schedule.noReading.length > 0 && (
                <Alert tone="info">
                  No book in your library is tagged {schedule.noReading.join(', ')} yet, so those days say to learn it with Teach me in a notebook. <Link to="/subjects" className="font-medium underline">See coverage in Subjects &amp; Topics</Link>
                </Alert>
              )}
              {schedule.fallback.length > 0 && opts.publisher !== 'any' && (
                <p className="text-xs text-muted">Read from another book (nothing tagged in your choice): {schedule.fallback.join(', ')}.</p>
              )}
              <div className="space-y-2">
                {weeks.map((w, wi) => (
                  <details key={w.label} open={wi === 0} className="rounded-xl border border-line">
                    <summary className="cursor-pointer px-3 py-2 text-sm font-semibold text-ink">
                      {w.label} <span className="font-normal text-muted">· {fmtDay(w.days[0][0])} to {fmtDay(w.days.at(-1)![0])}</span>
                    </summary>
                    <div className="space-y-3 px-3 pb-3">
                      {w.days.map(([date, tasks]) => (
                        <div key={date}>
                          <p className={cn('mb-1 text-xs font-semibold', date > schedule.windowEnd ? 'text-danger' : 'text-muted')}>
                            {fmtDay(date)} · {formatMinutes(tasks.reduce((a, t) => a + (t.task.estimated_minutes ?? 0), 0))}
                            {date > schedule.windowEnd && ' (after your window)'}
                          </p>
                          <ul className="space-y-1">
                            {tasks.map((p) => {
                              const sec = p.task.topic ? sectionOfCategory(p.key.split(':')[0]) : null
                              return (
                                <li key={p.key} className="flex items-start gap-2 rounded-lg border border-line p-2 text-sm">
                                  <span className={cn('mt-1.5 size-2 shrink-0 rounded-full', sec === 'bb' ? 'bg-tint-1' : sec === 'cp' ? 'bg-tint-2' : sec === 'ps' ? 'bg-tint-3' : p.task.task_type === 'cars_passages' ? 'bg-tint-4' : 'bg-tint-5')} aria-hidden />
                                  <span className="min-w-0 flex-1">
                                    {subtopicOfTask(p.task.title) ? (
                                      <Link to={`/content-map/${subtopicOfTask(p.task.title)}`} className="block font-medium text-ink hover:text-primary">{p.task.title}</Link>
                                    ) : (
                                      <span className="block font-medium text-ink">{p.task.title}</span>
                                    )}
                                    {p.task.resource_note && <span className="block break-words text-xs text-muted">{p.task.resource_note}</span>}
                                  </span>
                                  <span className="flex shrink-0 flex-col items-end gap-1">
                                    <Badge tone="neutral">{labelOf(TASK_TYPES, p.task.task_type!)}</Badge>
                                    <span className="text-xs text-muted">{p.task.estimated_minutes} min</span>
                                  </span>
                                </li>
                              )
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </details>
                ))}
              </div>
            </>
          )}
          {update && added == null && (
            <div className="rounded-xl border border-line bg-tint-5-soft p-3 text-sm text-ink">
              <p className="font-semibold">What updating changes</p>
              <ul className="mt-1 space-y-0.5">
                <li>🔀 {update.moves.length} task{update.moves.length === 1 ? '' : 's'} move to a new day</li>
                <li>➕ {update.adds.length} new task{update.adds.length === 1 ? '' : 's'}</li>
                <li>🗑️ {update.removes.length} old unfinished task{update.removes.length === 1 ? '' : 's'} the new order no longer needs</li>
                <li>✅ {update.unchanged} stay as they are; finished tasks and your own tasks are never touched</li>
              </ul>
            </div>
          )}
          {error && <Alert tone="error">{error}</Alert>}
          {added != null ? (
            <Alert tone="success">
              {added} <Link to="/planner" className="font-medium underline">Open the Study Planner</Link>
            </Alert>
          ) : update ? (
            <Button onClick={() => void add()} loading={busy} disabled={busy || update.moves.length + update.adds.length + update.removes.length === 0}>
              <CalendarPlus className="size-4" /> Update my plan
            </Button>
          ) : (
            schedule.tasks.length > 0 && (
              <Button onClick={() => void add()} loading={busy} disabled={busy}>
                <CalendarPlus className="size-4" /> Add {schedule.tasks.length} tasks to my plan
              </Button>
            )
          )}
        </CardBody>
      </Card>
    </div>
  )
}

