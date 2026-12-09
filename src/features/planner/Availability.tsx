import { Plus, X } from 'lucide-react'
import { useState } from 'react'
import { Button, Input, Select } from '@/components/ui'
import { weeklyMinutes } from '@/lib/availability'
import { cn } from '@/lib/cn'
import { formatMinutes, parseDateKey } from '@/lib/dates'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const DAY_TINT = ['bg-tint-1-soft', 'bg-tint-2-soft', 'bg-tint-3-soft', 'bg-tint-4-soft', 'bg-tint-5-soft', 'bg-tint-6-soft', 'bg-tint-1-soft']
const DAY_HOURS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 10, 12]

/** Study time for each weekday, with "Rest" as 0. */
export function WeekHours({ week, onChange }: { week: number[]; onChange: (week: number[]) => void }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink">
        Study time each day <span className="font-normal text-muted">· {formatMinutes(weeklyMinutes(week))} a week</span>
      </p>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4 lg:grid-cols-2" role="group" aria-label="Study time each day">
        {WEEKDAYS.map((w, i) => {
          const choices = DAY_HOURS.map((h) => h * 60)
          const value = week[i] ?? 0
          const options = value > 0 && !choices.includes(value) ? [...choices, value].sort((a, b) => a - b) : choices
          return (
            <label key={w} className={cn('flex items-center gap-2 rounded-lg px-2 py-1', value > 0 ? DAY_TINT[i] : 'bg-surface-2')}>
              <span className="w-8 text-xs font-semibold text-ink">{w}</span>
              <Select aria-label={`${w} study time`} className="h-8! min-w-0 flex-1 px-2! py-1! text-xs!" value={value} onChange={(e) => onChange(week.map((m, j) => (j === i ? Number(e.target.value) : m)))}>
                <option value={0}>Rest</option>
                {options.map((m) => <option key={m} value={m}>{formatMinutes(m)}</option>)}
              </Select>
            </label>
          )
        })}
      </div>
    </div>
  )
}

const fmt = (key: string) => parseDateKey(key).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })

/** Single dates with no study, such as a trip or a family event. */
export function DaysOff({ days, onChange, min }: { days: string[]; onChange: (days: string[]) => void; min?: string }) {
  const [pick, setPick] = useState('')
  const add = () => {
    if (!pick || days.includes(pick)) return
    onChange([...days, pick].sort())
    setPick('')
  }
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink">Days off <span className="font-normal text-muted">· trips, events, anything with no study</span></p>
      <div className="flex gap-2">
        <Input type="date" aria-label="Add a day off" value={pick} min={min} onChange={(e) => setPick(e.target.value)} className="min-w-0 flex-1" />
        <Button type="button" variant="secondary" onClick={add} disabled={!pick}>
          <Plus className="size-4" /> Add
        </Button>
      </div>
      {days.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {days.map((d) => (
            <li key={d} className="inline-flex items-center gap-1 rounded-full bg-accent/15 py-0.5 pl-2.5 pr-1 text-xs font-medium text-accent">
              {fmt(d)}
              <button type="button" aria-label={`Remove ${fmt(d)}`} onClick={() => onChange(days.filter((x) => x !== d))} className="rounded-full p-0.5 hover:bg-accent/20">
                <X className="size-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
