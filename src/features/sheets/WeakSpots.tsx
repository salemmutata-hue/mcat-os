import { useContext, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui'
import { Content } from '@/features/quick-recall/themes/Drawings'
import { cn } from '@/lib/cn'
import { Blank } from './Cover'
import { lineKey, MarksContext, type Line, type Missed } from './weak'

const SHOWN = 8

/** Marks a line that says something you missed; `useMarked` colours it. */
export function Flag({ line }: { line: Line }) {
  return useContext(MarksContext).has(lineKey(line)) ? <span role="img" aria-label="You missed this in Quick Recall" title="You missed this in Quick Recall">🎯 </span> : null
}

/** What you got wrong in Quick Recall, on top of the sheet, with a round of just those facts. */
export function WeakSpots({ missed, marked, played, codes, onDrill }: { missed: Missed[]; marked: boolean; played: boolean; codes: string[]; onDrill: () => void }) {
  const [all, setAll] = useState(false)
  if (!missed.length)
    return (
      <p className="rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-muted print:hidden">
        🎯 {played ? 'Nothing here that you missed the last time you played it. ' : 'Facts you miss in Quick Recall will stand out on this sheet. '}
        <Link to={`/quick-recall?pick=${codes.join(',')}`} className="font-medium text-primary underline underline-offset-2">Play Quick Recall</Link>
      </p>
    )
  return (
    <section aria-label="Your weak spots" className="rounded-3xl border-2 border-danger/50 bg-danger-soft p-4 text-sm text-ink sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-base font-bold">🎯 Your weak spots ({missed.length})</h2>
          <p className="text-muted">Wrong the last time you played them.{marked && ' Look for 🎯 below.'}</p>
        </div>
        <Button className="print:hidden" onClick={onDrill}>⚡ Drill just these</Button>
      </div>
      <ul className="mt-3 grid gap-2 @3xl:grid-cols-2">
        {missed.map(({ fact, wrong, of }, i) => (
          <li key={fact.id} className={cn('items-start justify-between gap-3 rounded-xl bg-surface px-3 py-2', i >= SHOWN && !all ? 'hidden print:flex' : 'flex')}>
            <span className="min-w-0">
              <strong><Content text={fact.front} /></strong> → <Blank><Content text={fact.back} /></Blank>
            </span>
            {of > 1 && <span className="shrink-0 text-xs text-muted">missed {wrong} of {of}</span>}
          </li>
        ))}
      </ul>
      {missed.length > SHOWN && <Button size="sm" variant="ghost" className="mt-2 print:hidden" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${missed.length}`}</Button>}
    </section>
  )
}
