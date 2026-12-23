import { useState } from 'react'

export interface SortCard { say: string; pick: string; why: string }

/** Cards that are sorted one by one into two to four answers, with a reason after each. Nothing is scored. */
export function SortLab({ label, cards, options }: { label: string; cards: readonly SortCard[]; options: readonly string[] }) {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<string | null>(null)
  const c = cards[i]
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-6-soft p-5"><p className="text-xs font-semibold text-muted">{label}, {i + 1} of {cards.length}</p><p className="mt-1 text-lg text-ink">{c.say}</p></div>
      <div className="grid gap-2 sm:grid-cols-2">{options.map((o) => <button key={o} type="button" aria-pressed={pick === o} onClick={() => setPick(o)} className={`min-h-11 rounded-2xl border-2 px-3 py-2 text-sm font-semibold text-ink ${pick === o ? 'border-tint-1 bg-tint-1-soft' : 'border-line bg-surface'}`}>{o}</button>)}</div>
      {pick && <p role="status" className="rounded-2xl bg-tint-6-soft p-3 text-sm text-ink"><b>{pick === c.pick ? 'Exactly.' : `Rather: ${c.pick}.`}</b> {c.why}</p>}
      {pick && <button type="button" onClick={() => { setI((i + 1) % cards.length); setPick(null) }} className="min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg">{i + 1 < cards.length ? 'Next' : 'Start again'}</button>}
    </div>
  )
}
