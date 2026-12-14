import { statusChange } from '@/features/content-map/contentMap'
import { todayKey } from '@/lib/dates'
import { CheckCircle2, Circle } from 'lucide-react'
import { Button } from '@/components/ui'
import { useMutation } from '@/data/DataProvider'
import type { Topic } from '@/data/types'
import { cn } from '@/lib/cn'

/** Topics in a list that you've checked off, and how many there are. */
export function learnedCount(topics: Pick<Topic, 'learned_at'>[]): { learned: number; total: number } {
  return { learned: topics.filter((t) => t.learned_at).length, total: topics.length }
}

function useToggle(topic: Topic) {
  return useMutation((r) =>
    r.updateTopic(
      topic.id,
      // Topics on the AAMC Content Map keep their study status in step: learned = Ready to Review.
      topic.outline_code ? statusChange(topic, topic.learned_at ? 'learning' : 'review', todayKey()) : { learned_at: topic.learned_at ? null : new Date().toISOString() },
    ),
  )
}

/** A round check box to mark a topic learned (content review). */
export function LearnedCheck({ topic }: { topic: Topic }) {
  const toggle = useToggle(topic)
  const done = Boolean(topic.learned_at)
  return (
    <span className="inline-flex shrink-0 items-center">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={done ? `${topic.name}: learned. Uncheck` : `Mark ${topic.name} as learned`}
        title={done ? `Learned ${new Date(topic.learned_at!).toLocaleDateString()}` : 'Mark as learned'}
        disabled={toggle.pending}
        onClick={() => void toggle.run()}
        className={cn('rounded-full p-0.5', done ? 'text-primary' : 'text-muted hover:text-ink')}
      >
        {done ? <CheckCircle2 className="size-5" /> : <Circle className="size-5" />}
      </button>
      {toggle.error && <span role="alert" className="ml-2 text-xs text-danger">{toggle.error}</span>}
    </span>
  )
}

/** "Mark as learned" button for a topic's own page. */
export function LearnedButton({ topic }: { topic: Topic }) {
  const toggle = useToggle(topic)
  const done = Boolean(topic.learned_at)
  return (
    <>
      <Button size="sm" variant={done ? 'primary' : 'secondary'} aria-pressed={done} loading={toggle.pending} onClick={() => void toggle.run()}>
        <CheckCircle2 className="size-4" /> {done ? `Learned · ${new Date(topic.learned_at!).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}` : 'Mark as learned'}
      </Button>
      {toggle.error && <span role="alert" className="self-center text-xs text-danger">{toggle.error}</span>}
    </>
  )
}

/** A thin progress bar with "3 of 5 learned". */
export function LearnedBar({ learned, total, className }: { learned: number; total: number; className?: string }) {
  if (total === 0) return null
  const pct = Math.round((learned / total) * 100)
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="h-1.5 w-20 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
      </span>
      <span className="text-xs tabular-nums text-muted">{learned}/{total} learned</span>
    </span>
  )
}
