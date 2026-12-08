import { Pause, Play, Plus, Timer, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner } from '@/components/ui'
import { ACTIVITY_TYPES, isActiveActivity, labelOf, SUBJECTS } from '@/data/catalog'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewStudySession } from '@/data/types'
import { formatMinutes } from '@/lib/dates'
import { SessionForm, type SessionPrefill } from './SessionForm'
import { formatElapsed, useStudyTimer } from './useTimer'

export function StudyLogPage() {
  const sessionsQ = useRepoQuery('sessions:all', (r) => r.listSessions())
  const tasksQ = useRepoQuery('tasks:all', (r) => r.listTasks())
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const create = useMutation((r, s: NewStudySession) => r.createSession(s))
  const remove = useMutation((r, id: string) => r.deleteSession(id))
  const timer = useStudyTimer()
  const [form, setForm] = useState<{ prefill?: SessionPrefill } | null>(null)
  const [confirmId, setConfirmId] = useState<string | null>(null)

  function stopTimer() {
    if (!timer.startedAt) return
    const minutes = Math.max(1, Math.round(timer.elapsedMs / 60_000))
    setForm({ prefill: { minutes, startedAt: timer.startedAt } })
  }

  const sessions = sessionsQ.data ?? []

  return (
    <>
      <PageHeader
        title="Study Log"
        description="Record how you actually spend study time. Longer is not automatically better, so outcomes and focus are tracked too."
        actions={<Button variant="secondary" onClick={() => setForm({})}><Plus className="size-4" /> Log manually</Button>}
      />

      <Card className="mb-6">
        <CardBody className="flex flex-col items-center gap-3 pt-5 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary-soft p-2.5 text-primary"><Timer className="size-5" /></div>
            <div>
              <p className="font-serif text-3xl font-semibold tabular-nums text-ink" aria-live="polite">{formatElapsed(timer.elapsedMs)}</p>
              <p className="text-xs text-muted">{timer.running ? 'Timer running. It keeps going if you leave this page.' : 'Start the timer when you begin studying.'}</p>
            </div>
          </div>
          <div className="flex gap-2">
            {timer.running ? (
              <>
                <Button variant="ghost" onClick={timer.reset}>Discard</Button>
                <Button onClick={stopTimer}><Pause className="size-4" /> Stop and log</Button>
              </>
            ) : (
              <Button onClick={timer.start}><Play className="size-4" /> Start timer</Button>
            )}
          </div>
        </CardBody>
      </Card>

      {form && (
        <Card className="mb-6">
          <CardHeader title="Log a study session" />
          <CardBody>
            <SessionForm
              prefill={form.prefill}
              tasks={tasksQ.data ?? []}
              topics={topicsQ.data ?? []}
              pending={create.pending}
              serverError={create.error}
              onCancel={() => setForm(null)}
              onSubmit={async (s) => {
                const ok = Boolean(await create.run(s))
                if (ok) {
                  if (form.prefill?.startedAt) timer.reset()
                  setForm(null)
                }
                return ok
              }}
            />
          </CardBody>
        </Card>
      )}

      {sessionsQ.error && <Alert tone="error" title="Could not load sessions" className="mb-4">{sessionsQ.error.message}</Alert>}
      {remove.error && <Alert tone="error" className="mb-4">{remove.error}</Alert>}

      <Card>
        <CardHeader title="Recent sessions" />
        <CardBody className="pt-0">
          {sessionsQ.loading && !sessionsQ.data ? (
            <div className="py-6"><Spinner label="Loading sessions" /></div>
          ) : sessions.length === 0 ? (
            <EmptyState icon={<Timer className="size-5" />} title="No study sessions logged yet" compact>
              Start the timer or log a session manually. Your dashboard numbers come only from what you log here.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {sessions.map((s) => {
                const acc = s.questions_completed && s.questions_correct != null ? Math.round((s.questions_correct / s.questions_completed) * 100) : null
                return (
                  <li key={s.id} className="group flex items-start gap-3 py-3">
                    <div className="w-20 shrink-0 text-xs text-muted">
                      {new Date(s.started_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                      <br />
                      {new Date(s.started_at).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-ink">
                        {labelOf(ACTIVITY_TYPES, s.activity_type)}
                        {s.subject && <span className="font-normal text-muted"> · {labelOf(SUBJECTS, s.subject)}</span>}
                        {s.topic && <span className="font-normal text-muted"> · {s.topic}</span>}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-muted">
                        <Badge tone={isActiveActivity(s.activity_type) ? 'primary' : 'neutral'}>{isActiveActivity(s.activity_type) ? 'Active' : 'Passive'}</Badge>
                        <span>{formatMinutes(s.actual_minutes)}</span>
                        {s.planned_minutes != null && <span>of {formatMinutes(s.planned_minutes)} planned</span>}
                        {s.questions_completed != null && <span>· {s.questions_completed} questions{acc != null && ` (${acc}% correct)`}</span>}
                        {s.focus_level != null && <span>· focus {s.focus_level}/5</span>}
                      </div>
                      {s.learning_outcome && <p className="mt-1 text-xs text-ink">{s.learning_outcome}</p>}
                    </div>
                    {confirmId === s.id ? (
                      <div className="flex shrink-0 gap-1 text-xs">
                        <button className="rounded px-2 py-1 text-danger hover:bg-danger-soft" onClick={() => { remove.run(s.id); setConfirmId(null) }}>Delete</button>
                        <button className="rounded px-2 py-1 text-muted hover:bg-surface-2" onClick={() => setConfirmId(null)}>Keep</button>
                      </div>
                    ) : (
                      <button className="shrink-0 rounded p-1 text-muted opacity-60 hover:text-danger group-hover:opacity-100" onClick={() => setConfirmId(s.id)} aria-label="Delete session">
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </CardBody>
      </Card>
    </>
  )
}
