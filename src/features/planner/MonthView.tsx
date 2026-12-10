import { labelOf, TASK_TYPES } from '@/data/catalog'
import type { Milestone, StudyTask } from '@/data/types'
import { cn } from '@/lib/cn'
import { formatMinutes, parseDateKey } from '@/lib/dates'
import { kindOf } from './milestones'
import { COLOR_CLASS, lookOf, usePersonal } from '@/lib/personalize'
import { monthGrid } from './month'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** A month of tasks: per day, done/total, planned time and coloured dots by type, plus goal flags. Tap a day to open it. */
export function MonthView({ month, today, tasks, milestones = [], onPick }: { month: string; today: string; tasks: StudyTask[]; milestones?: Milestone[]; onPick(day: string): void }) {
  const days = monthGrid(month)
  const m = parseDateKey(month).getMonth()
  const byDay = new Map<string, StudyTask[]>()
  for (const t of tasks) if (t.scheduled_date) byDay.set(t.scheduled_date, [...(byDay.get(t.scheduled_date) ?? []), t])
  const personal = usePersonal()
  const look = (type: string) => lookOf(personal, 'taskType', type)
  const types = [...new Set(tasks.filter((t) => t.scheduled_date && days.includes(t.scheduled_date)).map((t) => t.task_type))]

  return (
    <div className="mb-6 rounded-2xl border border-line bg-surface p-2 sm:p-3">
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-muted">
        {WEEKDAYS.map((w) => <div key={w} className="py-1">{w}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((d) => {
          const list = byDay.get(d) ?? []
          const done = list.filter((t) => t.status === 'done').length
          const open = list.filter((t) => t.status === 'todo' || t.status === 'in_progress').length
          const mins = list.reduce((a, t) => a + (t.estimated_minutes ?? 0), 0)
          const inMonth = parseDateKey(d).getMonth() === m
          const missed = d < today && open > 0
          const goals = milestones.filter((g) => g.due_date === d)
          return (
            <button
              key={d}
              onClick={() => onPick(d)}
              aria-label={`${parseDateKey(d).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}: ${list.length ? `${done} of ${list.length} done` : 'nothing planned'}${goals.map((g) => `, goal: ${g.title}`).join('')}`}
              className={cn(
                'flex min-h-16 flex-col items-start gap-1 rounded-lg border p-1.5 text-left hover:bg-surface-2 sm:min-h-24',
                d === today ? 'border-primary' : 'border-line',
                !inMonth && 'opacity-40',
                missed && 'bg-danger-soft',
                list.length > 0 && done === list.length && 'bg-primary-soft',
              )}
            >
              <span className={cn('text-xs font-semibold', d === today ? 'text-primary' : 'text-ink')}>{parseDateKey(d).getDate()}</span>
              {goals.map((g) => (
                <span key={g.id} className={cn('w-full truncate rounded px-1 text-[10px] font-semibold leading-4', kindOf(g.kind).tint, g.done_at && 'line-through opacity-60')} aria-hidden>
                  {kindOf(g.kind).emoji}<span className="hidden sm:inline"> {g.title}</span>
                </span>
              ))}
              {list.length > 0 && (
                <>
                  <span className="flex w-full flex-col gap-0.5" aria-hidden>
                    {list.slice(0, 3).map((t) => {
                      const l = look(t.task_type)
                      return (
                        <span key={t.id} className={cn('flex w-full min-w-0 items-center gap-0.5 rounded px-0.5 text-[10px] font-medium leading-4', COLOR_CLASS[l.color ?? 'primary'].chip, t.status === 'done' && 'line-through opacity-50')}>
                          <span className="shrink-0">{l.icon}</span><span className="hidden truncate sm:inline">{t.title}</span>
                        </span>
                      )
                    })}
                    {list.length > 3 && <span className="text-[10px] leading-3 text-muted">+{list.length - 3} more</span>}
                  </span>
                  <span className="hidden text-[11px] leading-tight text-muted sm:block">
                    {done}/{list.length} done{mins ? ` · ${formatMinutes(mins)}` : ''}
                  </span>
                  <span className="text-[10px] leading-tight text-muted sm:hidden">{done}/{list.length}</span>
                </>
              )}
            </button>
          )
        })}
      </div>
      {types.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 px-1 text-[11px] text-muted" aria-label="Colours">
          {types.map((t) => (
            <li key={t} className="flex items-center gap-1">
              <span className={cn('rounded px-1', COLOR_CLASS[look(t).color ?? 'primary'].chip)} aria-hidden>{look(t).icon}</span> {labelOf(TASK_TYPES, t)}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
