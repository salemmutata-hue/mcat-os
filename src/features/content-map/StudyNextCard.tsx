import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Compass, Shuffle } from 'lucide-react'
import { Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useBrainFocus } from '@/features/brain/useBrainFocus'
import { loadAvailability } from '@/lib/availability'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { AddToPlan } from './AddToPlan'
import { entryByCode, freeMinutesToday, statusMeta, statusOf, studyNext } from './contentMap'
import { KIND, useMapData } from './mapData'

/** "Study Next": one AAMC topic, why it was picked, and a way to put it into the plan. */
export function StudyNextCard({ compact = false }: { compact?: boolean }) {
  const q = useMapData()
  const brain = useBrainFocus()
  const [skip, setSkip] = useState(0)
  const today = todayKey()
  const header = <CardHeader title="Study next" icon={<Compass className="size-4" />} action={<Link to="/content-map" className="text-xs font-medium text-primary hover:underline">Content map</Link>} />
  if (!q.data || brain.focus == null) {
    return (
      <Card className="h-full">
        {header}
        <CardBody className="pt-0">
          <p className="text-sm text-muted">{q.error ? q.error.message : 'Loading…'}</p>
        </CardBody>
      </Card>
    )
  }
  const { topics, attempts, mistakes, tasks } = q.data
  const free = freeMinutesToday(loadAvailability()?.week, tasks, today)
  const picks = studyNext({ topics, attempts, mistakes, today, free, focus: brain.focus })
  if (picks.length === 0) {
    return (
      <Card className="h-full">
        {header}
        <CardBody className="pt-0">
          <p className="text-sm text-muted">🎉 Every AAMC topic is Ready to Review and none is due. Keep up the reviews and full-lengths.</p>
        </CardBody>
      </Card>
    )
  }
  const pick = picks[skip % picks.length]
  const entry = entryByCode(pick.code)!
  const topic = topics.find((t) => t.outline_code === entry.code)
  const kind = KIND[pick.kind]
  const status = statusMeta(statusOf(topic))
  return (
    <Card className="h-full">
      {header}
      <CardBody className="space-y-3 pt-0">
        <div className="rounded-xl border border-line bg-surface-2/60 p-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className={cn('rounded-full px-2 py-0.5 font-medium', kind.chip)}>
              {kind.emoji} {kind.label}
            </span>
            <span className="rounded-full bg-surface px-2 py-0.5 font-mono text-muted">{entry.category}</span>
            <span className={cn('rounded-full px-2 py-0.5', status.chip)}>{status.label}</span>
          </div>
          <Link to={`/content-map/${entry.code}`} className="mt-1.5 block font-serif text-lg font-semibold text-ink hover:text-primary">
            {entry.name}
          </Link>
          <p className="mt-1 text-sm text-muted">
            <span className="font-medium text-ink">Why: </span>
            {pick.reason}
          </p>
        </div>
        {brain.error && <p className="text-xs text-muted">Your brain model couldn't load ({brain.error.message}), so this uses the usual rules.</p>}
        {!compact && <AddToPlan key={entry.code} entry={entry} topics={topics} tasks={tasks} today={today} minutes={pick.minutes} />}
        <div className="flex flex-wrap gap-2">
          {picks.length > 1 && (
            <Button size="sm" variant="ghost" onClick={() => setSkip((s) => s + 1)}>
              <Shuffle className="size-4" /> Something else ({(skip % picks.length) + 1} of {picks.length})
            </Button>
          )}
          <Link to={`/content-map/${entry.code}`} className="inline-flex h-8 items-center rounded-lg px-3 text-sm font-medium text-primary hover:bg-surface-2">
            Open topic →
          </Link>
        </div>
      </CardBody>
    </Card>
  )
}
