import { Check, RotateCcw, Shuffle, Trophy } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui'
import type { Activity, Citation } from '@/data/types'
import { cn } from '@/lib/cn'
import { SourceChips } from './SourceChips'
import { tint } from './tints'
import { mathToText } from '@/lib/math'

type Rand = () => number

/** Fisher–Yates shuffle that never returns the original order when it can avoid it. */
export function shuffled<T>(items: T[], random: Rand = Math.random): T[] {
  const out = [...items]
  for (let tries = 0; tries < 5; tries++) {
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[out[i], out[j]] = [out[j], out[i]]
    }
    if (out.length < 2 || out.some((x, i) => x !== items[i])) return out
  }
  return out.length >= 2 ? [...out.slice(1), out[0]] : out
}

type Game = 'match' | 'order' | 'sort'
const GAME_LABEL: Record<Game, string> = { match: '🔗 Match', order: '🔢 Put in order', sort: '🗂️ Sort' }

/** Practice games made from the student's sources. Tap to play (works with a finger, Pencil or mouse); drag also works on a computer. */
export function Games({ activity: raw, citations, onCite, random = Math.random }: { activity: Activity; citations: Citation[]; onCite: (c: Citation) => void; random?: Rand }) {
  // Game pieces are small buttons, so formulas become readable text (ΔG°) rather than typeset math.
  const activity = plainActivity(raw)
  const games = (['match', 'order', 'sort'] as Game[]).filter((g) => (g === 'match' ? activity.match.length > 0 : g === 'order' ? Boolean(activity.order) : activity.sort.length > 0))
  const [game, setGame] = useState<Game>(games[0] ?? 'match')
  const [round, setRound] = useState(0)
  if (!games.length) return <p className="text-sm text-muted">No games could be made from these pages.</p>
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1" role="tablist" aria-label="Games">
        {games.map((g) => (
          <button key={g} role="tab" aria-selected={game === g} onClick={() => setGame(g)} className={cn('rounded-full px-3 py-1 text-sm', game === g ? 'bg-primary text-primary-ink' : 'bg-surface-2 text-ink hover:bg-primary-soft')}>
            {GAME_LABEL[g]}
          </button>
        ))}
      </div>
      <div role="tabpanel" aria-label={GAME_LABEL[game]}>
        {game === 'match' && <MatchGame key={`m${round}`} pairs={activity.match} random={random} onAgain={() => setRound((r) => r + 1)} citations={citations} onCite={onCite} />}
        {game === 'order' && activity.order && <OrderGame key={`o${round}`} order={activity.order} random={random} onAgain={() => setRound((r) => r + 1)} citations={citations} onCite={onCite} />}
        {game === 'sort' && <SortGame key={`s${round}`} groups={activity.sort} random={random} onAgain={() => setRound((r) => r + 1)} citations={citations} onCite={onCite} />}
      </div>
    </div>
  )
}

function Win({ text, onAgain }: { text: string; onAgain: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl bg-primary-soft p-3" role="status">
      <Trophy className="size-5 text-accent" aria-hidden />
      <span className="text-sm font-medium text-ink">{text}</span>
      <Button size="sm" variant="secondary" onClick={onAgain}><Shuffle className="size-4" aria-hidden /> Play again</Button>
    </div>
  )
}

// ---------- Match ----------
function MatchGame({ pairs, random, onAgain, citations, onCite }: { pairs: Activity['match']; random: Rand; onAgain: () => void; citations: Citation[]; onCite: (c: Citation) => void }) {
  const rights = useMemo(() => shuffled(pairs.map((_, i) => i), random), [pairs, random])
  const [picked, setPicked] = useState<number | null>(null)
  const [done, setDone] = useState<Set<number>>(new Set())
  const [wrong, setWrong] = useState<number | null>(null)
  const [misses, setMisses] = useState(0)

  function tryMatch(left: number, right: number) {
    if (left === right) {
      setDone((d) => new Set(d).add(left))
      setWrong(null)
    } else {
      setWrong(right)
      setMisses((m) => m + 1)
    }
    setPicked(null)
  }

  const finished = done.size === pairs.length
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted">Tap a term, then the description that fits it (or drag the term onto it).</p>
      <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2">
        <ul className="space-y-1.5">
          {pairs.map((p, i) => {
            const ok = done.has(i)
            const t = tint(i)
            return (
              <li key={i}>
                <button
                  draggable={!ok}
                  onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
                  disabled={ok}
                  aria-pressed={picked === i}
                  onClick={() => setPicked(picked === i ? null : i)}
                  className={cn(
                    'w-full rounded-lg border-2 px-2 py-2 text-left text-sm font-semibold',
                    ok ? cn(t.soft, t.border, t.ink) : picked === i ? 'border-primary bg-primary text-primary-ink' : 'border-line bg-surface text-ink hover:border-primary',
                  )}
                >
                  {ok && <Check className="mr-1 inline size-3.5" aria-hidden />}{p.left}
                </button>
              </li>
            )
          })}
        </ul>
        <ul className="space-y-1.5">
          {rights.map((ri) => {
            const ok = done.has(ri)
            const t = tint(ri)
            return (
              <li key={ri}>
                <button
                  disabled={ok || picked === null}
                  onClick={() => picked !== null && tryMatch(picked, ri)}
                  onDragOver={(e) => !ok && e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault()
                    const l = Number(e.dataTransfer.getData('text/plain'))
                    if (Number.isInteger(l) && !done.has(l)) tryMatch(l, ri)
                  }}
                  aria-label={pairs[ri].right}
                  className={cn(
                    'w-full rounded-lg border-2 px-2 py-2 text-left text-sm',
                    ok ? cn(t.soft, t.border, 'text-ink') : wrong === ri ? 'border-danger bg-danger-soft text-ink' : 'border-dashed border-line bg-surface-2 text-ink',
                    !ok && picked !== null && 'hover:border-primary',
                  )}
                >
                  {pairs[ri].right}
                  {ok && <SourceChips className="ml-1" sources={pairs[ri].sources} citations={citations} onCite={onCite} />}
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <p className="text-xs text-muted">{done.size} of {pairs.length} matched{misses ? ` · ${misses} miss${misses === 1 ? '' : 'es'}` : ''}</p>
      {finished && <Win text={misses === 0 ? 'Perfect! Every pair on the first try.' : `All matched with ${misses} miss${misses === 1 ? '' : 'es'}.`} onAgain={onAgain} />}
    </div>
  )
}

// ---------- Put in order ----------
function OrderGame({ order, random, onAgain, citations, onCite }: { order: NonNullable<Activity['order']>; random: Rand; onAgain: () => void; citations: Citation[]; onCite: (c: Citation) => void }) {
  const pool = useMemo(() => shuffled(order.steps.map((_, i) => i), random), [order, random])
  const [chosen, setChosen] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const left = pool.filter((i) => !chosen.includes(i))
  const correct = chosen.filter((s, pos) => s === pos).length
  const complete = chosen.length === order.steps.length

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-ink">{order.name}</p>
      <p className="text-xs text-muted">Tap the steps in the order they happen. Tap a placed step to take it back.</p>
      <ol className="space-y-1.5">
        {chosen.map((s, pos) => {
          const ok = checked && s === pos
          const bad = checked && s !== pos
          return (
            <li key={s}>
              <button
                onClick={() => { if (!checked) setChosen((c) => c.filter((x) => x !== s)) }}
                className={cn('flex w-full items-start gap-2 rounded-lg border-2 px-2 py-1.5 text-left text-sm text-ink', ok ? 'border-primary bg-primary-soft' : bad ? 'border-danger bg-danger-soft' : cn(tint(pos).border, tint(pos).soft))}
              >
                <span className="font-bold">{pos + 1}.</span>
                <span className="flex-1">{order.steps[s]}</span>
                {bad && <span className="text-xs text-muted">(step {s + 1})</span>}
              </button>
            </li>
          )
        })}
      </ol>
      {left.length > 0 && (
        <div className="flex flex-wrap gap-1.5 rounded-lg border border-dashed border-line p-2" aria-label="Steps to place">
          {left.map((s) => (
            <button key={s} onClick={() => setChosen((c) => [...c, s])} className="rounded-full bg-surface-2 px-3 py-1 text-sm text-ink ring-1 ring-line hover:ring-primary">
              {order.steps[s]}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {complete && !checked && <Button size="sm" onClick={() => setChecked(true)}><Check className="size-4" aria-hidden /> Check</Button>}
        {chosen.length > 0 && !checked && <Button size="sm" variant="ghost" onClick={() => setChosen([])}><RotateCcw className="size-4" aria-hidden /> Clear</Button>}
        {checked && correct < order.steps.length && (
          <>
            <span className="text-sm text-ink" role="status">{correct} of {order.steps.length} in the right place.</span>
            <Button size="sm" variant="secondary" onClick={() => { setChecked(false); setChosen((c) => c.filter((s, pos) => s === pos && c.slice(0, pos).every((x, k) => x === k))) }}>Keep the right ones and retry</Button>
          </>
        )}
      </div>
      {checked && correct === order.steps.length && <Win text="Every step in the right order!" onAgain={onAgain} />}
      {checked && <SourceChips sources={order.sources} citations={citations} onCite={onCite} />}
    </div>
  )
}

// ---------- Sort ----------
function SortGame({ groups, random, onAgain, citations, onCite }: { groups: Activity['sort']; random: Rand; onAgain: () => void; citations: Citation[]; onCite: (c: Citation) => void }) {
  const items = useMemo(() => shuffled(groups.flatMap((g, gi) => g.items.map((text) => ({ text, group: gi }))), random), [groups, random])
  const [placed, setPlaced] = useState<Map<number, number>>(new Map())
  const [picked, setPicked] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const pool = items.map((_, i) => i).filter((i) => !placed.has(i))
  const right = [...placed.entries()].filter(([i, g]) => items[i].group === g).length

  function put(item: number, group: number) {
    setPlaced((p) => new Map(p).set(item, group))
    setPicked(null)
    setChecked(false)
  }

  return (
    <div className="space-y-3">
      <p className="text-xs text-muted">Tap an item, then the group it belongs to (or drag it there). Tap a sorted item to send it back.</p>
      {pool.length > 0 && (
        <div className="flex flex-wrap gap-1.5 rounded-lg border border-dashed border-line p-2" aria-label="Items to sort">
          {pool.map((i) => (
            <button
              key={i}
              draggable
              onDragStart={(e) => e.dataTransfer.setData('text/plain', String(i))}
              aria-pressed={picked === i}
              onClick={() => setPicked(picked === i ? null : i)}
              className={cn('rounded-full px-3 py-1 text-sm ring-1', picked === i ? 'bg-primary text-primary-ink ring-primary' : 'bg-surface-2 text-ink ring-line hover:ring-primary')}
            >
              {items[i].text}
            </button>
          ))}
        </div>
      )}
      <div className={cn('grid gap-2', groups.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2')}>
        {groups.map((g, gi) => {
          const t = tint(gi)
          const inside = [...placed.entries()].filter(([, pg]) => pg === gi).map(([i]) => i)
          return (
            <div
              key={gi}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault()
                const i = Number(e.dataTransfer.getData('text/plain'))
                if (Number.isInteger(i)) put(i, gi)
              }}
              className={cn('min-h-28 rounded-xl border-2 p-2', t.border, t.soft)}
            >
              <button disabled={picked === null} onClick={() => picked !== null && put(picked, gi)} className={cn('mb-1 w-full rounded-md px-1 text-left text-sm font-bold', t.ink, picked !== null && 'underline decoration-dotted')} aria-label={`Put in ${g.name}`}>
                {g.name}
              </button>
              <ul className="space-y-1">
                {inside.map((i) => {
                  const ok = items[i].group === gi
                  return (
                    <li key={i}>
                      <button
                        onClick={() => { setPlaced((p) => { const n = new Map(p); n.delete(i); return n }); setChecked(false) }}
                        className={cn('w-full rounded-md bg-surface px-2 py-1 text-left text-sm text-ink ring-1', checked ? (ok ? 'ring-primary' : 'ring-danger') : 'ring-line')}
                      >
                        {checked && (ok ? '✓ ' : '✗ ')}{items[i].text}
                      </button>
                    </li>
                  )
                })}
              </ul>
              {checked && <SourceChips className="mt-1" sources={g.sources} citations={citations} onCite={onCite} />}
            </div>
          )
        })}
      </div>
      {pool.length === 0 && !checked && <Button size="sm" onClick={() => setChecked(true)}><Check className="size-4" aria-hidden /> Check</Button>}
      {checked && right < items.length && <p className="text-sm text-ink" role="status">{right} of {items.length} in the right group. Move the ✗ ones and check again.</p>}
      {checked && right === items.length && <Win text="All sorted correctly!" onAgain={onAgain} />}
    </div>
  )
}

function plainActivity(a: Activity): Activity {
  const t = mathToText
  return {
    match: a.match.map((m) => ({ ...m, left: t(m.left), right: t(m.right) })),
    order: a.order ? { ...a.order, name: t(a.order.name), steps: a.order.steps.map(t) } : null,
    sort: a.sort.map((g) => ({ ...g, name: t(g.name), items: g.items.map(t) })),
  }
}
