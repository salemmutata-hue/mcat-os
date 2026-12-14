import { useState } from 'react'
import { CalendarPlus } from 'lucide-react'
import { Alert, Button, Select } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { StudyTask, Topic } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { addToTask, ensureTopic, newBlock, openBlocks } from './actions'
import type { MapEntry } from './contentMap'

const dayLabel = (day: string, today: string) => {
  if (day === today) return 'Today'
  if (day === toDateKey(addDays(parseDateKey(today), 1))) return 'Tomorrow'
  return parseDateKey(day).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
}

/** Put an outline topic into an existing study block, or a new block today or tomorrow. */
export function AddToPlan({ entry, topics, tasks, today, minutes, onAdded }: { entry: MapEntry; topics: Topic[]; tasks: StudyTask[]; today: string; minutes: number; onAdded?: (message: string) => void }) {
  const { repo, invalidate } = useData()
  const blocks = openBlocks(tasks, today)
  const tomorrow = toDateKey(addDays(parseDateKey(today), 1))
  const [choice, setChoice] = useState<string>(blocks[0]?.id ?? 'new:today')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  async function add() {
    setBusy(true)
    setError(null)
    try {
      const topic = await ensureTopic(repo, entry, topics)
      let message: string
      if (choice.startsWith('new:')) {
        const day = choice === 'new:today' ? today : tomorrow
        await newBlock(repo, topic, entry, day, minutes)
        message = `Added a ${minutes}-minute block ${day === today ? 'today' : 'tomorrow'}.`
      } else {
        const task = blocks.find((t) => t.id === choice)
        if (!task) throw new Error('That study block is gone. Pick another.')
        await addToTask(repo, task, topic, entry)
        message = `Added to “${task.title}” (${dayLabel(task.scheduled_date!, today).toLowerCase()}).`
      }
      setDone(message)
      onAdded?.(message)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2">
        <Select aria-label="Study block" value={choice} onChange={(e) => setChoice(e.target.value)}>
          {blocks.length > 0 && (
            <optgroup label="Your study blocks">
              {blocks.map((t) => (
                <option key={t.id} value={t.id}>
                  {dayLabel(t.scheduled_date!, today)} · {t.title}
                  {t.estimated_minutes ? ` (${t.estimated_minutes} min)` : ''}
                </option>
              ))}
            </optgroup>
          )}
          <optgroup label="New block">
            <option value="new:today">New {minutes}-min block today</option>
            <option value="new:tomorrow">New {minutes}-min block tomorrow</option>
          </optgroup>
        </Select>
        <Button onClick={add} loading={busy} variant="secondary" className="self-start">
          <CalendarPlus className="size-4" /> Add to plan
        </Button>
      </div>
      {error && <Alert tone="error">{error}</Alert>}
      {done && !error && <p className="text-xs text-muted" role="status">✓ {done}</p>}
    </div>
  )
}
