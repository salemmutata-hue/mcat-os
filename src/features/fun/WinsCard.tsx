import { PartyPopper, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { confetti } from './confetti'
import { firstTime, LEVEL_NAMES, level, loadActivity, POINTS, points, quoteFor, smallGoals } from './fun'

const TINTS = ['bg-tint-1-soft text-tint-1', 'bg-tint-2-soft text-tint-2', 'bg-tint-3-soft text-tint-3']
const BARS = ['bg-tint-1', 'bg-tint-2', 'bg-tint-3']

/** Points, level, today's small goals and a surprise quote, all from real activity. */
export function WinsCard() {
  const today = todayKey()
  const q = useRepoQuery('fun-wins', loadActivity)
  const [slot, setSlot] = useState(0)
  const goals = q.data ? smallGoals(q.data, today) : null
  const allDone = goals != null && goals.every((g) => g.done >= g.target)
  useEffect(() => {
    if (allDone && firstTime(`goals:${today}`)) confetti(120)
  }, [allDone, today])

  if (!q.data) {
    return (
      <Card className="h-full">
        <CardHeader title="🎉 Today's wins" />
        <CardBody className="pt-0"><p className="text-sm text-muted">{q.error ? q.error.message : 'Loading…'}</p></CardBody>
      </Card>
    )
  }
  const pts = points(q.data, today)
  const lv = level(pts.total)
  return (
    <Card className="h-full">
      <CardHeader title="🎉 Today's wins" description="Points come only from what you actually did." icon={<Sparkles className="size-4" />} />
      <CardBody className="space-y-4 pt-0">
        <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
          <div>
            <p className="font-serif text-3xl font-semibold tabular-nums text-ink">{pts.total.toLocaleString()} <span className="text-base font-normal text-muted">pts</span></p>
            <p className="text-xs text-muted">{pts.today ? `+${pts.today} today` : 'Nothing yet today: each question is worth up to 2'}</p>
          </div>
          <div className="min-w-40 flex-1">
            <p className="mb-1 text-xs font-medium text-ink">Level {lv.level} · {lv.name}</p>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-label="Level progress" aria-valuenow={lv.into} aria-valuemax={lv.span}>
              <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${Math.round((lv.into / lv.span) * 100)}%` }} />
            </div>
            <p className="mt-1 text-sm font-semibold text-accent">{lv.span - lv.into} points to level {lv.level + 1} · {LEVEL_NAMES[Math.min(lv.level, LEVEL_NAMES.length - 1)]}</p>
          </div>
        </div>
        <ul className="grid gap-2 @lg:grid-cols-3">
          {goals!.map((g, i) => {
            const done = g.done >= g.target
            return (
              <li key={g.id} className={cn('rounded-lg p-3', TINTS[i])}>
                <p className="text-sm font-medium">{done ? '✅' : g.emoji} {g.label}</p>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
                  <div className={cn('h-full rounded-full', BARS[i])} style={{ width: `${Math.min(100, Math.round((g.done / g.target) * 100))}%` }} />
                </div>
                <p className="mt-1 text-xs tabular-nums">{Math.min(g.done, g.target)} / {g.target}</p>
              </li>
            )
          })}
        </ul>
        <p className="text-xs text-muted">
          Earn points: question +{POINTS.answer} (+{POINTS.correct} if right) · flashcard +{POINTS.card} · planner task +{POINTS.task} · check-in +{POINTS.checkIn} · full-length +{POINTS.exam} · every 10 min of logged study +{POINTS.tenMinutes}
        </p>
        {allDone && <p className="flex items-center gap-2 text-sm font-medium text-ink"><PartyPopper className="size-4 text-accent" /> All three small goals done today. That’s a win.</p>}
        <button type="button" onClick={() => setSlot((s) => s + 1)} className="w-full rounded-lg border border-dashed border-line px-3 py-2 text-left text-sm italic text-ink hover:bg-surface-2" title="Tap for another">
          {quoteFor(today, slot)}
        </button>
      </CardBody>
    </Card>
  )
}
