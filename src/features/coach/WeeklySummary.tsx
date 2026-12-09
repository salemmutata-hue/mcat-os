import { ArrowRight, CalendarRange } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { tint } from '@/features/notebooks/tints'
import { cn } from '@/lib/cn'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { clip } from './briefing'
import { weekStartOf, weekStats, weeklySummary, type SummaryLine } from './weekly'

const range = (start: string, end: string) => {
  const f = (k: string) => parseDateKey(k).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  return `${f(start)} – ${f(end)}`
}

function Lines({ lines, offset }: { lines: SummaryLine[]; offset: number }) {
  return (
    <ul className="space-y-2">
      {lines.map((l, i) => {
        const t = tint(i + offset)
        return (
          <li key={l.id} className={cn('flex items-start gap-3 rounded-xl border-l-4 p-2.5', t.soft, t.border)}>
            <span className="text-lg leading-6" aria-hidden>{l.emoji}</span>
            <p className="min-w-0 flex-1 text-sm text-ink">{l.text}</p>
            {l.to && (
              <Link to={l.to} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-surface px-2 py-1 text-xs font-medium text-primary hover:underline">
                {l.action} <ArrowRight className="size-3" aria-hidden />
              </Link>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/** "Your week": real counts for this week or last, against the week before, plus rule-based tips for next week. */
export function WeeklySummary({ today }: { today: string }) {
  const [which, setWhich] = useState<'this' | 'last'>('this')
  const thisStart = weekStartOf(today)
  const q = useRepoQuery('coach-week', async (r) => {
    const since = toDateKey(addDays(parseDateKey(thisStart), -14))
    const sinceIso = parseDateKey(since).toISOString()
    const [tasks, sessions, answered, reviews, topics, reflections] = await Promise.all([
      r.listTasks(), r.listSessions({ since: sinceIso }), r.listAnsweredPracticeQuestions(),
      r.listFlashcardReviews(sinceIso).catch(() => []), r.listTopics(), r.listReflections(since).catch(() => []),
    ])
    return { tasks, sessions, answered, reviews, topics, reflections }
  })

  const start = which === 'this' ? thisStart : toDateKey(addDays(parseDateKey(thisStart), -7))
  const prevStart = toDateKey(addDays(parseDateKey(start), -7))
  const week = q.data ? weekStats(q.data, start) : null
  const summary = q.data && week ? weeklySummary(week, weekStats(q.data, prevStart)) : null

  return (
    <Card>
      <CardHeader
        title="Your week"
        icon={<CalendarRange className="size-4" />}
        description={week ? `${range(week.start, week.end)}${which === 'this' ? ' (so far)' : ''}, compared with the week before. Counts only; tips are simple rules.` : undefined}
        action={
          <div className="flex rounded-lg border border-line p-0.5 text-xs" role="group" aria-label="Which week">
            {(['this', 'last'] as const).map((w) => (
              <button key={w} type="button" aria-pressed={which === w} onClick={() => setWhich(w)} className={cn('rounded-md px-2 py-1 font-medium', which === w ? 'bg-primary text-primary-ink' : 'text-muted hover:text-ink')}>
                {w === 'this' ? 'This week' : 'Last week'}
              </button>
            ))}
          </div>
        }
      />
      <CardBody className="space-y-4 pt-0">
        {q.error && !q.data && <Alert tone="error" title="Couldn't load your week">{q.error.message}</Alert>}
        {!q.data && !q.error && <p className="text-sm text-muted">Loading…</p>}
        {summary && week && (
          <div className="grid gap-4 lg:grid-cols-2">
            <section>
              <h3 className="mb-2 text-sm font-semibold text-ink">What happened</h3>
              <Lines lines={summary.happened} offset={0} />
            </section>
            <section>
              <h3 className="mb-2 text-sm font-semibold text-ink">For next week</h3>
              {summary.next.length ? <Lines lines={summary.next} offset={3} /> : <p className="text-sm text-muted">{week.studyDays ? 'Nothing stands out. Keep the same rhythm.' : 'Study a few days and tips will show here.'}</p>}
              {week.confused.length > 0 && (
                <div className="mt-3">
                  <h4 className="mb-1.5 text-xs font-medium text-muted">What confused you</h4>
                  <ul className="space-y-1.5">
                    {week.confused.map((c) => (
                      <li key={c.day} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm">
                        <span className="min-w-0 text-ink">{clip(c.text, 90)}</span>
                        <Link to={`/tutor?ask=${encodeURIComponent(`Explain this, it confused me: ${c.text.slice(0, 800)}`)}`} className="shrink-0 text-xs font-medium text-primary hover:underline">Ask the tutor</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
