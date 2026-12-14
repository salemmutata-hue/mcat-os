import { ArrowRight, ClipboardCheck } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { loadAvailability } from '@/lib/availability'
import { cn } from '@/lib/cn'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { weekStartOf } from './weekly'
import { adjustmentFor, improvedThing, recurringMistake } from './weeklyDebrief'

const short = (k: string) => parseDateKey(k).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

/** Weekly debrief: one thing that improved, one recurring mistake, one change for next week (one tap to plan it). */
export function WeeklyDebrief({ today }: { today: string }) {
  const { repo, invalidate } = useData()
  const thisStart = weekStartOf(today)
  // Early in the week, last week is the one worth debriefing.
  const [which, setWhich] = useState<'this' | 'last'>(() => (parseDateKey(today).getDay() >= 1 && parseDateKey(today).getDay() <= 3 ? 'last' : 'this'))
  const start = which === 'this' ? thisStart : toDateKey(addDays(parseDateKey(thisStart), -7))
  const q = useRepoQuery('weekly-debrief', async (r) => {
    const [answered, mistakes, attempts, tasks] = await Promise.all([r.listAnsweredPracticeQuestions(), r.listMistakes(), r.listAttempts(), r.listTasks()])
    return { answered, mistakes, attempts, tasks }
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const improved = q.data ? improvedThing(q.data, start) : null
  const recurring = q.data ? recurringMistake(q.data, start) : null
  const adjust = q.data ? adjustmentFor(recurring, start, loadAvailability()) : null
  const planned = adjust && q.data?.tasks.find((t) => t.title === adjust.task.title && t.scheduled_date === adjust.task.scheduled_date)

  async function add() {
    if (!adjust) return
    setBusy(true)
    setError(null)
    try {
      await repo.createTask(adjust.task)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not add it to the planner.')
    } finally {
      setBusy(false)
    }
  }

  const tile = 'rounded-xl border-l-4 p-3 space-y-1.5'
  return (
    <Card>
      <CardHeader
        title="Weekly debrief"
        icon={<ClipboardCheck className="size-4" />}
        description="One thing that improved, one mistake that keeps coming back, one change for next week. From your answers and Mistake Notebook only."
        action={
          <div className="flex rounded-lg border border-line p-0.5 text-xs" role="group" aria-label="Which week to debrief">
            {(['last', 'this'] as const).map((w) => (
              <button key={w} type="button" aria-pressed={which === w} onClick={() => setWhich(w)} className={cn('rounded-md px-2 py-1 font-medium', which === w ? 'bg-primary text-primary-ink' : 'text-muted hover:text-ink')}>
                {w === 'this' ? 'This week' : 'Last week'}
              </button>
            ))}
          </div>
        }
      />
      <CardBody className="pt-0">
        {q.error && !q.data && <Alert tone="error" title="Couldn't load the debrief">{q.error.message}</Alert>}
        {!q.data && !q.error && <p className="text-sm text-muted">Loading…</p>}
        {q.data && (
          <div className="grid gap-3 @3xl:grid-cols-3">
            <section className={cn(tile, 'border-tint-5 bg-tint-5-soft')}>
              <h3 className="text-sm font-semibold text-ink">📈 Improved</h3>
              <p className="text-sm text-ink">{improved?.text ?? 'Not enough answers to compare yet. Do a few sets this week and it fills in.'}</p>
            </section>
            <section className={cn(tile, 'border-tint-7 bg-tint-7-soft')}>
              <h3 className="text-sm font-semibold text-ink">🔁 Keeps coming back</h3>
              <p className="text-sm text-ink">{recurring?.text ?? 'No mistake came up twice. Nice.'}</p>
              {recurring?.quotes.map((t, i) => (
                <blockquote key={i} className="border-l-2 border-tint-7 pl-2 text-xs italic text-muted">“{t}”</blockquote>
              ))}
              {recurring && (
                <Link to={recurring.kind === 'area' ? `/exam-review` : '/mistakes'} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                  {recurring.kind === 'area' ? 'Review those misses' : 'Open Mistake to mastery'} <ArrowRight className="size-3" aria-hidden />
                </Link>
              )}
            </section>
            <section className={cn(tile, 'border-tint-1 bg-tint-1-soft')}>
              <h3 className="text-sm font-semibold text-ink">🛠️ Next week</h3>
              {adjust ? (
                <>
                  <p className="text-sm text-ink">{adjust.text}</p>
                  {planned ? (
                    <p className="text-sm font-medium text-primary">
                      ✓ In your plan for {short(adjust.task.scheduled_date!)}. <Link to={adjust.to} className="hover:underline">Open it →</Link>
                    </p>
                  ) : (
                    <Button size="sm" loading={busy} onClick={add}>
                      ➕ Add to planner · {short(adjust.task.scheduled_date!)}
                    </Button>
                  )}
                </>
              ) : (
                <p className="text-sm text-ink">Nothing to change. Keep the same rhythm.</p>
              )}
            </section>
          </div>
        )}
        {error && <Alert tone="error" className="mt-3">{error}</Alert>}
      </CardBody>
    </Card>
  )
}
