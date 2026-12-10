import { ArrowDown, ArrowUp, Eye, EyeOff, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Spinner } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { StudyTaskUpdate } from '@/data/types'
import { addDays, greetingFor, todayKey } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { BackupReminder } from './BackupReminder'
import { useVisibility } from '@/lib/visibility'
import { countdownLabel, lineFor } from '@/features/fun/daily'
import { useWidgetLayout } from './useWidgetLayout'
import { WIDGETS } from './widgets'

const spanClass = { 1: 'lg:col-span-1', 2: 'lg:col-span-2', 3: 'lg:col-span-3' } as const

export function DashboardPage() {
  const today = todayKey()
  const since = addDays(new Date(), -60).toISOString()
  const profileQ = useRepoQuery('profile', (r) => r.getProfile())
  const tasksQ = useRepoQuery('tasks:all', (r) => r.listTasks())
  const sessionsQ = useRepoQuery(`sessions:since:${since.slice(0, 10)}`, (r) => r.listSessions({ since }))
  const attemptsQ = useRepoQuery('attempts', (r) => r.listAttempts())
  const mistakesQ = useRepoQuery('mistakes', (r) => r.listMistakes())
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const update = useMutation((r, id: string, u: StudyTaskUpdate) => r.updateTask(id, u))
  const widgets = useWidgetLayout(WIDGETS.map((w) => w.id))
  const [customizing, setCustomizing] = useState(false)
  const off = useVisibility().hidden

  const loading = (profileQ.loading && !profileQ.data) || (tasksQ.loading && !tasksQ.data) || (sessionsQ.loading && !sessionsQ.data)
  const error = profileQ.error || tasksQ.error || sessionsQ.error || attemptsQ.error || mistakesQ.error || topicsQ.error
  const name = profileQ.data?.display_name?.split(' ')[0]

  const data = {
    profile: profileQ.data,
    tasks: tasksQ.data ?? [],
    sessions: sessionsQ.data ?? [],
    attempts: attemptsQ.data ?? [],
    mistakes: mistakesQ.data ?? [],
    topics: topicsQ.data ?? [],
    today,
    updateTask: (id: string, u: StudyTaskUpdate) => void update.run(id, u),
  }

  const byId = new Map(WIDGETS.map((w) => [w.id, w]))
  const visible = widgets.layout.order.filter((id) => !widgets.layout.hidden.includes(id) && !(id === 'wins' && off.includes('levels'))).map((id) => byId.get(id)!)

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
            {greetingFor()}
            {name ? `, ${name}` : ''}
          </h1>
          <p className="mt-1 text-sm text-muted">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          {!off.includes('daily-quote') && (
            <p className="mt-2 max-w-2xl rounded-lg border border-dashed border-accent/50 bg-accent-soft px-3 py-2 text-sm text-ink">
              {countdownLabel(profileQ.data?.exam_date, today) && <span className="mr-1 font-semibold text-accent">{countdownLabel(profileQ.data?.exam_date, today)} ·</span>}
              {lineFor(today)}
            </p>
          )}
        </div>
        <Button variant="secondary" size="sm" onClick={() => setCustomizing((c) => !c)} aria-expanded={customizing}>
          <SlidersHorizontal className="size-4" /> {customizing ? 'Done' : 'Customize'}
        </Button>
      </div>

      <BackupReminder since={profileQ.data?.created_at ?? null} />

      {customizing && (
        <Card className="mb-6">
          <CardHeader title="Dashboard widgets" description="Show, hide and reorder widgets. Saved in this browser." action={<Button variant="ghost" size="sm" onClick={widgets.reset}>Reset</Button>} />
          <CardBody className="pt-0">
            <ul className="divide-y divide-line">
              {widgets.layout.order.map((id, i) => {
                const w = byId.get(id)!
                const hidden = widgets.layout.hidden.includes(id)
                return (
                  <li key={id} className="flex items-center gap-2 py-2">
                    <button onClick={() => widgets.toggle(id)} className="rounded p-1 text-muted hover:bg-surface-2 hover:text-ink" aria-label={`${hidden ? 'Show' : 'Hide'} ${w.title}`}>
                      {hidden ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                    </button>
                    <span className={cn('flex-1 text-sm', hidden ? 'text-muted line-through' : 'text-ink')}>{w.title}</span>
                    <button disabled={i === 0} onClick={() => widgets.move(id, -1)} className="rounded p-1 text-muted hover:bg-surface-2 disabled:opacity-30" aria-label={`Move ${w.title} up`}><ArrowUp className="size-4" /></button>
                    <button disabled={i === widgets.layout.order.length - 1} onClick={() => widgets.move(id, 1)} className="rounded p-1 text-muted hover:bg-surface-2 disabled:opacity-30" aria-label={`Move ${w.title} down`}><ArrowDown className="size-4" /></button>
                  </li>
                )
              })}
            </ul>
          </CardBody>
        </Card>
      )}

      {error && <Alert tone="error" title="Some data could not be loaded" className="mb-4">{error.message}</Alert>}
      {update.error && <Alert tone="error" className="mb-4">{update.error}</Alert>}

      {loading ? (
        <div className="py-12"><Spinner label="Loading your dashboard" /></div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-3">
          {visible.map((w) => (
            <section key={w.id} aria-label={w.title} className={spanClass[w.span]}>
              {w.render(data)}
            </section>
          ))}
        </div>
      )}
    </>
  )
}
