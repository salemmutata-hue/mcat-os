import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useRepoQuery } from '@/data/DataProvider'
import { todayKey } from '@/lib/dates'
import { useShown } from '@/lib/visibility'
import { confetti } from './confetti'
import { partOn, RING_CLASS, themeInfo, themeVars } from '@/features/rewards/rewards'
import { applyTheme, useRewards } from '@/features/rewards/store'
import { COLOR_CLASS } from '@/lib/personalize'
import { cn } from '@/lib/cn'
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
  const rewards = useRewards()
  // Unlocked theme: only when rewards and themes are on and your real level has reached it.
  const themeOk = lv != null && partOn(rewards, 'themes') && lv.level >= themeInfo(rewards.theme).level
  useEffect(() => {
    applyTheme(themeOk ? themeVars(rewards.theme) : null)
  }, [themeOk, rewards.theme])
  const avatar = partOn(rewards, 'avatar') ? rewards.avatar : null
  if (!shown || !lv || !pts) return null
  const toNext = lv.span - lv.into
  return (
    <Link to="/" className="flex min-w-0 items-center gap-2 rounded-full border border-accent/40 bg-accent-soft py-1 pl-1.5 pr-3 text-xs text-ink hover:border-accent" title={`${pts.total.toLocaleString()} points · ${lv.name}`} aria-label={`Level ${lv.level}, ${lv.name}. ${toNext} points to level ${lv.level + 1}.`}>
      {avatar && <span aria-hidden className={cn('flex size-7 shrink-0 items-center justify-center rounded-full text-base ring-2', COLOR_CLASS[avatar.ring]?.chip ?? 'bg-accent-soft', RING_CLASS[avatar.ring] ?? 'ring-accent')}>{avatar.emoji}</span>}
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-accent bg-surface font-bold text-accent">{lv.level}</span>
      <span className="min-w-0">
        <span className="block truncate font-semibold leading-tight"><span className="hidden sm:inline">{lv.name} · </span>{toNext} pts<span className="hidden min-[430px]:inline"> to Lv {lv.level + 1}</span></span>
        <span className="mt-0.5 block h-1 w-16 overflow-hidden rounded-full bg-surface min-[430px]:w-28 sm:w-40">
          <span className="block h-full rounded-full bg-accent" style={{ width: `${Math.round((lv.into / lv.span) * 100)}%` }} />
        </span>
      </span>
    </Link>
  )
}
