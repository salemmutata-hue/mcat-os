import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { fmt } from './types'
import { tint } from './tints'

/** A big, thumb- and Pencil-friendly slider with its value shown. */
export function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  color = 1,
  hint,
}: {
  label: ReactNode
  value: number
  min: number
  max: number
  step: number
  unit?: string
  onChange: (v: number) => void
  color?: number
  hint?: string
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-ink">{label}</span>
        <span className={cn('rounded-md px-2 py-0.5 font-mono text-sm font-semibold tabular-nums', tint(color).soft, tint(color).text)}>
          {fmt(value)}
          {unit ? ` ${unit}` : ''}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 h-8 w-full cursor-pointer touch-pan-y accent-[var(--app-primary)]"
      />
      {hint && <span className="block text-xs text-muted">{hint}</span>}
    </label>
  )
}

/** A row of choice chips (one selected). */
export function Chips<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: ReactNode; color?: number }[]
  value: T
  onChange: (v: T) => void
  label: string
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => {
        const on = o.id === value
        return (
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={cn(
              'min-h-9 rounded-full border px-3 text-sm font-medium transition',
              on ? cn(tint(o.color ?? 1).bg, 'border-transparent text-white dark:text-bg dark:text-bg shadow-sm') : 'border-line bg-surface text-ink hover:bg-surface-2',
            )}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

/** An on/off chip. */
export function Toggle({ label, on, onChange, color = 1 }: { label: ReactNode; on: boolean; onChange: (v: boolean) => void; color?: number }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={cn(
        'min-h-9 rounded-full border px-3 text-sm font-medium transition',
        on ? cn(tint(color).bg, 'border-transparent text-white dark:text-bg dark:text-bg shadow-sm') : 'border-line bg-surface text-ink hover:bg-surface-2',
      )}
    >
      {on ? '✓ ' : ''}
      {label}
    </button>
  )
}

/** A coloured read-out tile. */
export function Readout({ label, value, unit, color = 1 }: { label: ReactNode; value: number | string; unit?: string; color?: number }) {
  return (
    <div className={cn('rounded-xl px-3 py-2', tint(color).soft)}>
      <div className="text-xs text-muted">{label}</div>
      <div className={cn('font-bold tabular-nums', typeof value === 'string' && value.length > 8 ? 'text-sm leading-snug' : 'font-mono text-lg', tint(color).text)}>
        {typeof value === 'number' ? fmt(value) : value}
        {unit && <span className="ml-1 text-xs font-medium">{unit}</span>}
      </div>
    </div>
  )
}
