import { Flame, Puzzle } from 'lucide-react'
import { useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui'
import type { FlashcardReview } from '@/data/types'
import { cn } from '@/lib/cn'
import { parseDateKey, toDateKey } from '@/lib/dates'
import { ADDON_INFO, type Addons } from './addons'
import { heatLevel, heatmapWeeks, longestStreak, rate, reviewsPerDay, streak, todaySummary, trueRetention } from './stats'

const LEVEL = ['bg-surface-2', 'bg-primary/25', 'bg-primary/45', 'bg-primary/70', 'bg-primary']

function duration(s: number): string {
  if (s < 60) return `${s} second${s === 1 ? '' : 's'}`
  const m = Math.round(s / 60)
  return m < 60 ? `${m} minute${m === 1 ? '' : 's'}` : `${Math.floor(m / 60)} h ${m % 60} min`
}

/** "Studied N cards today", the flashcard streak and the review heatmap (from the last year of reviews). */
export function TodayAndHeatmap({ reviews, addons }: { reviews: FlashcardReview[]; addons: Addons }) {
  const today = todaySummary(reviews)
  const perDay = reviewsPerDay(reviews)
  const s = streak(perDay)
  return (
    <Card>
      <CardBody className="space-y-3 pt-5">
        <p className="text-center text-sm text-ink">
          Studied <span className="font-semibold">{today.cards}</span> card{today.cards === 1 ? '' : 's'} in {duration(today.seconds)} today
          {today.perCard != null && <span className="text-muted"> ({today.perCard}s/card)</span>}
        </p>
        {addons.heatmap && <Heatmap perDay={perDay} streakDays={s.days} studiedToday={s.today} />}
      </CardBody>
    </Card>
  )
}

function Heatmap({ perDay, streakDays, studiedToday }: { perDay: Map<string, number>; streakDays: number; studiedToday: boolean }) {
  const [today] = useState(() => toDateKey(new Date()))
  const weeks = heatmapWeeks(26, parseDateKey(today))
  const days = weeks.flat()
  const max = Math.max(0, ...days.map((d) => perDay.get(d) ?? 0))
  const active = days.filter((d) => perDay.has(d) && d <= today).length
  const elapsed = days.filter((d) => d <= today).length
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm">
        <span className={cn('inline-flex items-center gap-1 font-semibold', streakDays ? 'text-accent' : 'text-muted')}>
          <Flame className="size-4" /> {streakDays}-day flashcard streak
        </span>
        {!studiedToday && streakDays > 0 && <span className="text-xs text-muted">Review today to keep it going</span>}
        <span className="text-xs text-muted">Longest {longestStreak(perDay)} · studied {active} of the last {elapsed} days</span>
      </div>
      <div className="@container overflow-x-auto">
        <div className="mx-auto flex w-max gap-[3px]" role="img" aria-label={`Reviews per day over the last 26 weeks; ${active} days with reviews`}>
          {weeks.map((w, i) => (
            // Narrow cards (phones, iPad split layouts) show the last 18 weeks so the grid fits.
            <div key={w[0]} className={cn('flex flex-col gap-[3px]', i < weeks.length - 18 && 'hidden @md:flex')}>
              {w.map((d) => {
                const n = perDay.get(d) ?? 0
                return (
                  <span
                    key={d}
                    title={d > today ? '' : `${parseDateKey(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${n} review${n === 1 ? '' : 's'}`}
                    className={cn('block size-3 rounded-[3px]', d > today ? 'bg-transparent' : LEVEL[heatLevel(n, max)], d === today && 'ring-1 ring-ink/60')}
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const pctOf = (x: { passed: number; total: number }) => {
  const r = rate(x)
  return r == null ? '—' : `${(r * 100).toFixed(1)}%`
}

/** True retention, like the Anki add-on: passed review cards, young and mature. */
export function RetentionTable({ reviews }: { reviews: FlashcardReview[] }) {
  const rows = trueRetention(reviews)
  return (
    <Card>
      <CardHeader title="True retention" description="Share of review cards you passed (anything but Again). Young cards have an interval under 21 days." />
      <CardBody className="overflow-x-auto pt-0">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="text-xs text-muted">
              <th className="py-1 text-left font-medium" />
              <th className="py-1 text-right font-medium">Young</th>
              <th className="py-1 text-right font-medium">Mature</th>
              <th className="py-1 text-right font-medium">Total</th>
              <th className="py-1 text-right font-medium">Count</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-t border-line">
                <td className="py-1.5 text-ink">{r.label}</td>
                <td className="py-1.5 text-right">{pctOf(r.young)}</td>
                <td className="py-1.5 text-right">{pctOf(r.mature)}</td>
                <td className={cn('py-1.5 text-right font-semibold', rate(r.total) == null ? 'text-muted' : (rate(r.total) ?? 0) >= 0.85 ? 'text-primary' : 'text-danger')}>{pctOf(r.total)}</td>
                <td className="py-1.5 text-right text-muted">{r.total.total}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardBody>
    </Card>
  )
}

/** Turn the flashcard extras on and off. */
export function AddonsCard({ addons, onChange }: { addons: Addons; onChange(id: keyof Addons, on: boolean): void }) {
  return (
    <Card>
      <CardHeader title="Add-ons" icon={<Puzzle className="size-4" />} description="Extras like Anki's add-ons. Saved on this device." />
      <CardBody className="space-y-2 pt-0">
        {ADDON_INFO.map((a) => (
          <label key={a.id} className="flex cursor-pointer items-start gap-3 rounded-lg border border-line p-2.5">
            <input type="checkbox" className="mt-0.5 size-4 accent-[var(--color-primary)]" checked={addons[a.id]} onChange={(e) => onChange(a.id, e.target.checked)} />
            <span>
              <span className="block text-sm font-medium text-ink">{a.label}</span>
              <span className="block text-xs text-muted">{a.hint}</span>
            </span>
          </label>
        ))}
      </CardBody>
    </Card>
  )
}
