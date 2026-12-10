import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useRepoQuery } from '@/data/DataProvider'
import { todayKey } from '@/lib/dates'
import { useShown } from '@/lib/visibility'
import { confetti } from './confetti'
import { level, loadActivity, points } from './fun'

const LAST = 'mcat-os:last-level'

/** Your level and points to the next one, at the top of every page. Confetti when you level up. */
export function LevelPill() {
  const shown = useShown('levels')
  const q = useRepoQuery('fun-wins', loadActivity)
  const pts = q.data ? points(q.data, todayKey()) : null
  const lv = pts ? level(pts.total) : null
  useEffect(() => {
    if (!lv) return
    const before = Number(localStorage.getItem(LAST) ?? 0)
    if (before && lv.level > before) confetti(140)
    if (lv.level !== before) localStorage.setItem(LAST, String(lv.level))
  }, [lv?.level]) // eslint-disable-line react-hooks/exhaustive-deps
  if (!shown || !lv || !pts) return null
  const toNext = lv.span - lv.into
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2 rounded-full border border-accent/40 bg-accent-soft py-1 pl-1.5 pr-3 text-xs text-ink hover:border-accent" title={`${pts.total.toLocaleString()} points · ${lv.name}`} aria-label={`Level ${lv.level}, ${lv.name}. ${toNext} points to level ${lv.level + 1}.`}>
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-accent bg-surface font-bold text-accent">{lv.level}</span>
      <span className="min-w-0">
        <span className="block truncate font-semibold leading-tight"><span className="hidden sm:inline">{lv.name} · </span>{toNext} pts to Lv {lv.level + 1}</span>
        <span className="mt-0.5 block h-1 w-28 overflow-hidden rounded-full bg-surface sm:w-40">
          <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.round((lv.into / lv.span) * 100)}%` }} />
        </span>
      </span>
    </Link>
  )
}
