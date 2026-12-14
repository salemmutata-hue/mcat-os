import { Check, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '@/components/ui'
import { labelOf, PRIORITIES, SUBJECTS, TASK_TYPES } from '@/data/catalog'
import type { StudyTask, StudyTaskUpdate } from '@/data/types'
import { formatMinutes } from '@/lib/dates'
import { cn } from '@/lib/cn'
import { COLOR_CLASS, useLook } from '@/lib/personalize'

/** Content Map subtopic a task is about ("AAMC 1A.4 · …" in its notes). */
const MAP_CODE = /AAMC (\d{1,2}[A-E]\.\d{1,2})\b/

export function TaskRow({
  task,
  onUpdate,
  onDelete,
  onEdit,
  showDate,
  loggedMinutes,
  compact,
}: {
  task: StudyTask
  onUpdate(id: string, update: StudyTaskUpdate): void
  onDelete?(id: string): void
  onEdit?(task: StudyTask): void
  showDate?: boolean
  /** Minutes from study sessions linked to this task. */
  loggedMinutes?: number
  /** Hide the detail line (used in the week view). */
  compact?: boolean
}) {
  const done = task.status === 'done'
  const look = useLook('taskType', task.task_type)
  const mapCode = MAP_CODE.exec(task.notes ?? '')?.[1] ?? null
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
        <p className={cn('text-sm text-ink', done && 'text-muted line-through')}>
          {look.icon && <span className={cn('mr-1.5 inline-block rounded px-1 text-xs no-underline', COLOR_CLASS[look.color ?? 'primary'].chip)} aria-hidden>{look.icon}</span>}
          {task.title}
        </p>
        <div className={cn('mt-1 flex-wrap items-center gap-1.5 text-xs text-muted', compact ? 'hidden' : 'flex')}>
          {task.priority === 'high' && <Badge tone="danger">High</Badge>}
          {task.priority === 'low' && <Badge>{labelOf(PRIORITIES, task.priority)}</Badge>}
          {task.subject && <Badge tone="primary">{labelOf(SUBJECTS, task.subject)}</Badge>}
          <span>{labelOf(TASK_TYPES, task.task_type)}</span>
          {task.topic && <span>· {task.topic}</span>}
          {task.estimated_minutes != null && <span>· {formatMinutes(task.estimated_minutes)} planned</span>}
          {loggedMinutes ? <span>· {formatMinutes(loggedMinutes)} logged</span> : null}
          {showDate && task.scheduled_date && <span>· {task.scheduled_date}</span>}
          {task.status === 'skipped' && <Badge>Skipped</Badge>}
          {mapCode && (
            <Link to={`/content-map/${mapCode}`} className="font-medium text-primary hover:underline">
              · 🗺️ {mapCode} on the map
            </Link>
          )}
        </div>
        {!compact && task.resource_note && <p className="mt-1 truncate text-xs text-muted">Resource: {task.resource_note}</p>}
      </div>
      {onEdit && !confirming && (
        <button
          onClick={() => onEdit(task)}
          className="shrink-0 rounded p-1 text-muted opacity-60 hover:bg-surface-2 hover:text-ink group-hover:opacity-100"
          aria-label={`Edit "${task.title}"`}
        >
          <Pencil className="size-4" />
        </button>
      )}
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
