import { Check, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui'
import { labelOf, PRIORITIES, SUBJECTS, TASK_TYPES } from '@/data/catalog'
import type { StudyTask, StudyTaskUpdate } from '@/data/types'
import { formatMinutes } from '@/lib/dates'
import { cn } from '@/lib/cn'

export function TaskRow({
  task,
  onUpdate,
  onDelete,
  showDate,
}: {
  task: StudyTask
  onUpdate(id: string, update: StudyTaskUpdate): void
  onDelete?(id: string): void
  showDate?: boolean
}) {
  const done = task.status === 'done'
  const [confirming, setConfirming] = useState(false)

  function toggle() {
    onUpdate(task.id, done ? { status: 'todo', completed_at: null } : { status: 'done', completed_at: new Date().toISOString() })
  }

  return (
    <div className="group flex items-start gap-3 py-2.5">
      <button
        onClick={toggle}
        role="checkbox"
        aria-checked={done}
        aria-label={`Mark "${task.title}" ${done ? 'not done' : 'done'}`}
        className={cn(
          'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors',
          done ? 'border-primary bg-primary text-primary-ink' : 'border-line bg-surface hover:border-primary',
        )}
      >
        {done && <Check className="size-3.5" strokeWidth={3} />}
      </button>
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm text-ink', done && 'text-muted line-through')}>{task.title}</p>
        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
          {task.priority === 'high' && <Badge tone="danger">High</Badge>}
          {task.priority === 'low' && <Badge>{labelOf(PRIORITIES, task.priority)}</Badge>}
          {task.subject && <Badge tone="primary">{labelOf(SUBJECTS, task.subject)}</Badge>}
          <span>{labelOf(TASK_TYPES, task.task_type)}</span>
          {task.topic && <span>· {task.topic}</span>}
          {task.estimated_minutes != null && <span>· {formatMinutes(task.estimated_minutes)}</span>}
          {showDate && task.scheduled_date && <span>· {task.scheduled_date}</span>}
          {task.status === 'skipped' && <Badge>Skipped</Badge>}
        </div>
        {task.resource_note && <p className="mt-1 truncate text-xs text-muted">Resource: {task.resource_note}</p>}
      </div>
      {onDelete &&
        (confirming ? (
          <div className="flex shrink-0 items-center gap-1 text-xs">
            <button className="rounded px-2 py-1 text-danger hover:bg-danger-soft" onClick={() => onDelete(task.id)}>
              Delete
            </button>
            <button className="rounded px-2 py-1 text-muted hover:bg-surface-2" onClick={() => setConfirming(false)}>
              Keep
            </button>
          </div>
        ) : (
          <button
            onClick={() => setConfirming(true)}
            className="shrink-0 rounded p-1 text-muted opacity-60 hover:bg-surface-2 hover:text-danger group-hover:opacity-100"
            aria-label={`Delete "${task.title}"`}
          >
            <Trash2 className="size-4" />
          </button>
        ))}
    </div>
  )
}
