import { Gift, Lock, Plus, Snowflake, Trash2 } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Select, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Repository } from '@/data/repository'
import { confetti } from '@/features/fun/confetti'
import { firstTime, level, points } from '@/features/fun/fun'
import { cn } from '@/lib/cn'
import { addDays, formatLongDate, parseDateKey, todayKey, toDateKey } from '@/lib/dates'
import { COLOR_CLASS, COLORS, type ColorId } from '@/lib/personalize'
import { activityByDay, badges, GROUP_LABEL, SECTION_INFO, SECTION_ORDER, TIERS, type Badge, type BadgeGroup, type History } from './badges'
import {
  AVATAR_BASE, AVATAR_UNLOCKS, avatarFrame, BOX_EVERY, boxes, challengeWeeksDone, clampCost, drawPrize, FREEZE_CAP, LIMITS, PARTS, partOn, protectedStreak,
  RING_CLASS, spendable, THEMES, weekChallenges, weekStart, type CelebrationStyle, type Difficulty, type MysteryPrize, type PartId, type RewardPrefs,
} from './rewards'
import { updateRewards, useRewards } from './store'

async function load(r: Repository): Promise<History> {
  const [answered, sessions, reviews, tasks, exams, checkIns, mistakes] = await Promise.all([
    r.listAnsweredPracticeQuestions(),
    r.listSessions(),
    r.listFlashcardReviews().catch(() => []),
    r.listTasks(),
    r.listExams().catch(() => []),
    r.listReflections().catch(() => []),
    r.listMistakes(),
  ])
  return { answered, sessions, reviews, tasks, exams, checkIns, mistakes }
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const FRAME: Record<'gold' | 'silver' | 'bronze', string> = { gold: 'ring-tint-6', silver: 'ring-tint-12', bronze: 'ring-tint-11' }
const shortDay = (key: string) => formatLongDate(key).replace(/, \d{4}$/, '')

/** Optional rewards: badges, challenges, mystery boxes, your own treats, themes, avatar, streak protection. */
export function RewardsPage() {
  const q = useRepoQuery('rewards', load)
  const prefs = useRewards()
  if (q.loading && !q.data) return <Spinner label="Counting your wins" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  return (
    <>
      <PageHeader
        title="🎁 Rewards"
        description="Optional fun on top of real work. Everything you earn here comes from what you actually did; switch off any part you don't want."
      />
      {prefs.on ? <Rewards h={q.data!} prefs={prefs} /> : <OffCard />}
    </>
  )
}

function OffCard() {
  const { repo } = useData()
  return (
    <Card>
      <CardBody className="space-y-3 pt-5 text-sm text-ink">
        <p className="font-semibold">Rewards are switched off.</p>
        <p className="text-muted">No badges, challenges, mystery boxes, themes, avatar or streak freezes are shown anywhere. Your study data is untouched.</p>
        <Button onClick={() => updateRewards(repo, (r) => ({ ...r, on: true }))}>Switch rewards on</Button>
      </CardBody>
    </Card>
  )
}

function Rewards({ h, prefs }: { h: History; prefs: RewardPrefs }) {
  const { repo } = useData()
  const [saveError, setSaveError] = useState<string | null>(null)
  const today = todayKey()
  const update = (change: (r: RewardPrefs) => RewardPrefs) => updateRewards(repo, change, (e) => setSaveError(`Couldn’t save to your account: ${e.message}`))
  const list = useMemo(() => badges(h), [h])
  const pts = points({ answers: h.answered, reviews: h.reviews, tasks: h.tasks, exams: h.exams, checkIns: h.checkIns, sessions: h.sessions }, today)
  const lv = level(pts.total)
  const active = useMemo(() => new Set([...activityByDay(h)].filter(([, n]) => n > 0).map(([d]) => d)), [h])
  const first = [...active].sort()[0] ?? today
  const freezeDays = useMemo(
    () => [...(partOn(prefs, 'challenges') ? challengeWeeksDone(h, first, today, prefs.difficulty) : []), ...prefs.prizes.filter((p) => p.kind === 'freeze').map((p) => p.at)],
    [h, first, today, prefs],
  )
  const streak = protectedStreak(active, freezeDays, prefs, today, partOn(prefs, 'streak'))

  // Celebrate badges earned since this browser last looked.
  useEffect(() => {
    const fresh = list.filter((b) => b.unlockedOn && b.unlockedOn >= toDateKey(addDays(new Date(), -7)))
    if (fresh.some((b) => firstTime(`badge:${b.id}`))) confetti(110)
  }, [list])

  return (
    <div className="space-y-4">
      {saveError && <Alert tone="error">{saveError}</Alert>}
      <div className="grid gap-4 lg:grid-cols-3">
        <HeroCard prefs={prefs} list={list} level={lv} total={pts.total} />
        {partOn(prefs, 'streak') ? <StreakCard streak={streak} prefs={prefs} /> : <MiniOff label="Streak protection" />}
        {partOn(prefs, 'challenges') ? <ChallengesCard h={h} prefs={prefs} today={today} /> : <MiniOff label="Weekly challenges" />}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {partOn(prefs, 'mystery') && <MysteryCard total={pts.total} prefs={prefs} banked={streak.banked} today={today} update={update} />}
        {partOn(prefs, 'list') && <OwnListCard total={pts.total} prefs={prefs} today={today} update={update} />}
      </div>
      {partOn(prefs, 'badges') && <BadgeCabinet list={list} />}
      {partOn(prefs, 'badges') && <SubjectAwards list={list} />}
      <div className="grid gap-4 lg:grid-cols-2">
        {partOn(prefs, 'themes') && <ThemesCard prefs={prefs} level={lv.level} update={update} />}
        {partOn(prefs, 'avatar') && <AvatarCard prefs={prefs} list={list} update={update} />}
      </div>
      {partOn(prefs, 'streak') && <RestDaysCard prefs={prefs} today={today} update={update} />}
      <CustomizeCard prefs={prefs} update={update} />
    </div>
  )
}

function MiniOff({ label }: { label: string }) {
  return (
    <Card className="border-dashed">
      <CardBody className="pt-5 text-sm text-muted">{label} is switched off. Turn it on under Customize at the bottom.</CardBody>
    </Card>
  )
}

function Tile({ className, children, label, colors }: { className?: string; children: ReactNode; label: string; colors: [number, number] }) {
  return (
    <section aria-label={label} style={grad(...colors)} className={cn('wrapped-rise relative overflow-hidden rounded-[var(--radius-card)] p-5 text-surface shadow-sm', className)}>
      {children}
    </section>
  )
}

function grad(a: number, b: number) {
  return { backgroundImage: `linear-gradient(135deg, var(--app-tint-${a}), var(--app-tint-${b}))` }
}

function HeroCard({ prefs, list, level: lv, total }: { prefs: RewardPrefs; list: Badge[]; level: ReturnType<typeof level>; total: number }) {
  const earned = list.filter((b) => b.unlockedOn).length
  const frame = avatarFrame(list)
  return (
    <Tile label="Your rewards" colors={[2, 3]} className="flex flex-col gap-3">
      <div className="flex items-center gap-4">
        {partOn(prefs, 'avatar') && (
          <span className={cn('wrapped-float flex size-20 shrink-0 items-center justify-center rounded-full bg-surface text-5xl ring-4', frame ? FRAME[frame] : RING_CLASS[prefs.avatar.ring])}>{prefs.avatar.emoji}</span>
        )}
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest opacity-90">Level {lv.level}</p>
          <p className="font-serif text-2xl font-bold leading-tight">{lv.name}</p>
          <p className="text-sm opacity-95">{total.toLocaleString()} points earned</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-surface/20 p-2"><p className="text-2xl font-bold tabular-nums">{earned}</p><p className="text-xs">badges</p></div>
        <div className="rounded-xl bg-surface/20 p-2"><p className="text-2xl font-bold tabular-nums">{spendable(total, prefs).toLocaleString()}</p><p className="text-xs">to spend</p></div>
        <div className="rounded-xl bg-surface/20 p-2"><p className="text-2xl font-bold tabular-nums">{lv.span - lv.into}</p><p className="text-xs">to level {lv.level + 1}</p></div>
      </div>
      {frame && <p className="text-xs opacity-90">Your avatar wears a {frame} frame from your best subject award.</p>}
      <p className="text-xs opacity-80">Spending points on your own rewards never lowers your level.</p>
    </Tile>
  )
}

const DAY_STYLE: Record<string, string> = {
  active: 'bg-surface text-ink',
  rest: 'bg-surface/30',
  freeze: 'bg-surface/50',
  missed: 'bg-surface/10',
  today: 'border-2 border-dashed border-surface/70',
}
const DAY_ICON: Record<string, string> = { active: '🔥', rest: '😴', freeze: '🧊', missed: '', today: '' }

function StreakCard({ streak, prefs }: { streak: ReturnType<typeof protectedStreak>; prefs: RewardPrefs }) {
  return (
    <Tile label="Protected streak" colors={[4, 7]}>
      <p className="text-xs font-semibold uppercase tracking-widest opacity-90">Protected streak</p>
      <p className="wrapped-pop font-serif text-5xl font-bold">{streak.current} <span className="text-xl font-semibold">day{streak.current === 1 ? '' : 's'}</span></p>
      <p className="mt-1 text-sm opacity-95">
        <Snowflake className="mr-1 inline size-4" />{streak.banked} of {FREEZE_CAP} freezes banked
        {streak.freezesUsed + streak.restDaysUsed > 0 && ` · this streak used ${streak.restDaysUsed} rest day${streak.restDaysUsed === 1 ? '' : 's'} and ${streak.freezesUsed} freeze${streak.freezesUsed === 1 ? '' : 's'}`}
      </p>
      <div className="mt-3 grid grid-cols-7 gap-1" aria-label="Last 14 days">
        {streak.recent.map((d) => (
          <span key={d.day} title={`${shortDay(d.day)}: ${d.kind}`} className={cn('flex aspect-square items-center justify-center rounded-md text-xs', DAY_STYLE[d.kind])}>
            {DAY_ICON[d.kind] || parseDateKey(d.day).getDate()}
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs opacity-85">🔥 studied · 😴 rest day{prefs.restWeekdays.length ? ` (${prefs.restWeekdays.map((d) => WEEKDAYS[d]).join(', ')})` : ''} · 🧊 freeze used. Freezes come from finished challenge weeks and mystery boxes.</p>
    </Tile>
  )
}

function ChallengesCard({ h, prefs, today }: { h: History; prefs: RewardPrefs; today: string }) {
  const start = weekStart(today)
  const list = weekChallenges(h, start, prefs.difficulty)
  const all = list.every((c) => c.finishedOn)
  useEffect(() => {
    if (all && firstTime(`challenges:${start}:${prefs.difficulty}`)) confetti(140)
  }, [all, start, prefs.difficulty])
  return (
    <Tile label="Weekly challenges" colors={[5, 10]}>
      <p className="text-xs font-semibold uppercase tracking-widest opacity-90">This week’s challenges · {prefs.difficulty}</p>
      <ul className="mt-2 space-y-2.5">
        {list.map((c) => (
          <li key={c.id}>
            <p className="text-sm font-semibold">{c.finishedOn ? '✅' : c.emoji} {c.label}</p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface/25">
              <div className="h-full rounded-full bg-surface transition-all" style={{ width: `${Math.min(100, Math.round((c.done / c.target) * 100))}%` }} />
            </div>
            <p className="mt-0.5 text-xs tabular-nums opacity-90">{Math.min(c.done, c.target)} / {c.target}{c.id === 'minutes' ? ' min' : ''}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs opacity-90">{all ? '🎉 All three done: a streak freeze is in your bank.' : 'Finish all three by Sunday to bank a streak freeze 🧊.'}</p>
    </Tile>
  )
}

function MysteryCard({ total, prefs, banked, today, update }: { total: number; prefs: RewardPrefs; banked: number; today: string; update: (c: (r: RewardPrefs) => RewardPrefs) => void }) {
  const b = boxes(total, prefs)
  const [opening, setOpening] = useState(false)
  const [revealed, setRevealed] = useState<MysteryPrize | null>(null)
  const stickers = prefs.prizes.filter((p) => p.kind === 'sticker')
  const open = () => {
    setOpening(true)
    setRevealed(null)
    window.setTimeout(() => {
      const prize = drawPrize(prefs, today, banked)
      update((r) => ({ ...r, prizes: [...r.prizes, prize] }))
      setRevealed(prize)
      setOpening(false)
      confetti(90)
    }, 900)
  }
  return (
    <Card>
      <CardHeader title="🎁 Mystery rewards" description={`One box for every ${BOX_EVERY} points you earn. Inside: a sticker, a science fact, a streak freeze, or a treat from your own list.`} />
      <CardBody className="space-y-3 pt-0">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={open}
            disabled={!b.ready || opening}
            aria-label={b.ready ? `Open a mystery box (${b.ready} ready)` : 'No box ready yet'}
            className={cn('flex size-24 items-center justify-center rounded-2xl text-6xl transition', b.ready ? 'bg-accent-soft hover:scale-105' : 'bg-surface-2 opacity-60', opening && 'animate-bounce')}
          >
            {b.ready ? '🎁' : '📦'}
          </button>
          <div className="text-sm text-ink">
            <p className="font-semibold">{b.ready ? `${b.ready} box${b.ready === 1 ? '' : 'es'} ready to open!` : 'No box ready yet'}</p>
            <p className="text-muted">{b.toNext} points to the next one · {b.opened} opened so far</p>
          </div>
        </div>
        {revealed && (
          <div role="status" className="wrapped-pop rounded-xl border border-accent/40 bg-accent-soft p-3 text-sm text-ink">
            <p className="font-semibold">{revealed.kind === 'sticker' ? `A new sticker: ${revealed.text}` : revealed.kind === 'freeze' ? 'A streak freeze 🧊 went into your bank!' : revealed.kind === 'own' ? `Treat yourself: ${revealed.text} 🎉` : '🔬 Science fact'}</p>
            {revealed.kind === 'fact' && <p className="mt-1">{revealed.text}</p>}
          </div>
        )}
        {stickers.length > 0 && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">Sticker book ({stickers.length})</p>
            <p className="mt-1 flex flex-wrap gap-1 text-2xl">{stickers.map((s, i) => <span key={i} title={shortDay(s.at)}>{s.text}</span>)}</p>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

function OwnListCard({ total, prefs, today, update }: { total: number; prefs: RewardPrefs; today: string; update: (c: (r: RewardPrefs) => RewardPrefs) => void }) {
  const [title, setTitle] = useState('')
  const [cost, setCost] = useState('150')
  const [msg, setMsg] = useState<string | null>(null)
  const left = spendable(total, prefs)
  const add = () => {
    const t = title.trim().slice(0, LIMITS.title)
    if (!t) return setMsg('Type what the reward is first.')
    if (prefs.list.length >= LIMITS.list) return setMsg(`Up to ${LIMITS.list} rewards.`)
    update((r) => ({ ...r, list: [...r.list, { id: Math.random().toString(36).slice(2, 10), title: t, cost: clampCost(cost), redeemed: [] }] }))
    setTitle('')
    setMsg(null)
  }
  const redeem = (id: string, c: number) => {
    update((r) => ({ ...r, spent: r.spent + c, list: r.list.map((x) => (x.id === id ? { ...x, redeemed: [...x.redeemed, today] } : x)) }))
    confetti(100)
  }
  return (
    <Card>
      <CardHeader title="🛍️ My reward list" description={`Treats you choose, bought with points. You have ${left.toLocaleString()} to spend.`} />
      <CardBody className="space-y-3 pt-0">
        {prefs.list.length === 0 && <p className="text-sm text-muted">Nothing here yet. Add things that make you happy: a boba run, an episode, a walk with a friend.</p>}
        <ul className="space-y-2">
          {prefs.list.map((x, i) => {
            const can = left >= x.cost
            return (
              <li key={x.id} className={cn('flex flex-wrap items-center gap-2 rounded-lg p-2.5', COLOR_CLASS[COLORS[i % COLORS.length]].chip)}>
                <span className="min-w-0 flex-1 text-sm font-medium">{x.title}{x.redeemed.length > 0 && <span className="ml-1 text-xs opacity-80">· redeemed {x.redeemed.length}×</span>}</span>
                <span className="text-sm tabular-nums">{x.cost} pts</span>
                <Button size="sm" variant="secondary" disabled={!can} onClick={() => redeem(x.id, x.cost)} title={can ? 'Spend the points' : `${x.cost - left} more points needed`}>Redeem</Button>
                <Button size="sm" variant="ghost" aria-label={`Remove ${x.title}`} onClick={() => update((r) => ({ ...r, list: r.list.filter((y) => y.id !== x.id) }))}><Trash2 className="size-4" /></Button>
              </li>
            )
          })}
        </ul>
        <div className="flex flex-wrap items-end gap-2">
          <Field label="Reward" className="min-w-40 flex-1">{(id) => <Input id={id} value={title} maxLength={LIMITS.title} onChange={(e) => setTitle(e.target.value)} placeholder="Boba with friends" />}</Field>
          <Field label="Points" className="w-24">{(id) => <Input id={id} type="number" min={1} max={LIMITS.cost} value={cost} onChange={(e) => setCost(e.target.value)} />}</Field>
          <Button onClick={add}><Plus className="size-4" /> Add</Button>
        </div>
        {msg && <Alert tone="error">{msg}</Alert>}
      </CardBody>
    </Card>
  )
}

function BadgeCabinet({ list }: { list: Badge[] }) {
  const groups = (Object.keys(GROUP_LABEL) as BadgeGroup[]).filter((g) => g !== 'subject')
  const earned = list.filter((b) => b.unlockedOn && b.group !== 'subject').length
  const total = list.filter((b) => b.group !== 'subject').length
  return (
    <Card>
      <CardHeader title="🏅 Achievement badges" description={`${earned} of ${total} earned. Each one shows the day you earned it, or how close you are.`} />
      <CardBody className="space-y-4 pt-0">
        {groups.map((g) => (
          <section key={g}>
            <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted">{GROUP_LABEL[g]}</h3>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {list.filter((b) => b.group === g).map((b, i) => <BadgeTile key={b.id} b={b} i={i} />)}
            </ul>
          </section>
        ))}
      </CardBody>
    </Card>
  )
}

const TINT_SOFT = ['bg-tint-1-soft', 'bg-tint-2-soft', 'bg-tint-3-soft', 'bg-tint-4-soft', 'bg-tint-5-soft', 'bg-tint-9-soft', 'bg-tint-10-soft']

function BadgeTile({ b, i }: { b: Badge; i: number }) {
  const got = b.unlockedOn != null
  return (
    <li className={cn('flex flex-col items-center rounded-xl border p-3 text-center', got ? cn('border-transparent', TINT_SOFT[i % TINT_SOFT.length]) : 'border-dashed border-line bg-surface')} title={b.detail}>
      <span className={cn('relative text-3xl', got ? 'wrapped-pop' : 'grayscale opacity-40')} style={{ animationDelay: `${i * 50}ms` }}>
        {b.emoji}
        {!got && <Lock className="absolute -bottom-1 -right-2 size-3.5 text-muted" aria-hidden />}
      </span>
      <p className="mt-1 text-sm font-semibold text-ink">{b.name}</p>
      <p className="text-xs text-muted">{b.detail}</p>
      {got ? (
        <p className="mt-1 text-xs font-medium text-ink">Earned {shortDay(b.unlockedOn!)}</p>
      ) : (
        <div className="mt-1.5 w-full">
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full rounded-full bg-accent" style={{ width: `${Math.round((b.have / b.need) * 100)}%` }} /></div>
          <p className="mt-0.5 text-[11px] tabular-nums text-muted">{b.have.toLocaleString()} / {b.need.toLocaleString()}</p>
        </div>
      )}
    </li>
  )
}

function SubjectAwards({ list }: { list: Badge[] }) {
  return (
    <Card>
      <CardHeader title="🏆 Subject awards" description={`Bronze, silver and gold for ${TIERS.map((t) => t.need).join(', ')} right answers in each section.`} />
      <CardBody className="pt-0">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SECTION_ORDER.map((s) => {
            const mine = list.filter((b) => b.section === s)
            const have = mine[0]?.have ?? 0
            const next = mine.find((b) => !b.unlockedOn)
            return (
              <li key={s} className={cn('rounded-xl p-3', SECTION_INFO[s].tint)}>
                <p className="text-sm font-semibold">{SECTION_INFO[s].emoji} {SECTION_INFO[s].short}</p>
                <p className="mt-1 flex gap-2 text-3xl">
                  {mine.map((b) => <span key={b.id} title={b.unlockedOn ? `${b.name}: earned ${shortDay(b.unlockedOn)}` : `${b.name}: ${b.detail}`} className={b.unlockedOn ? 'wrapped-pop' : 'opacity-25 grayscale'}>{b.emoji}</span>)}
                </p>
                <p className="mt-1 text-xs">{next ? `${Math.min(mine.find((b) => b.id === next.id)!.have, next.need)} / ${next.need} right for ${next.tier}` : `All three earned (${have}+ right)`}</p>
              </li>
            )
          })}
        </ul>
      </CardBody>
    </Card>
  )
}

function ThemesCard({ prefs, level: lv, update }: { prefs: RewardPrefs; level: number; update: (c: (r: RewardPrefs) => RewardPrefs) => void }) {
  return (
    <Card>
      <CardHeader title="🎨 Unlockable themes" description="New app colors as your level goes up. They work in light and dark mode." />
      <CardBody className="pt-0">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {THEMES.map((t) => {
            const unlocked = lv >= t.level
            const chosen = prefs.theme === t.id
            const p = t.primary ? `var(--app-${t.primary})` : 'var(--color-forest-700)'
            const a = t.accent ? `var(--app-${t.accent === 'accent' ? 'tint-6' : t.accent})` : 'var(--color-gold-600)'
            return (
              <li key={t.id}>
                <button
                  type="button"
                  disabled={!unlocked}
                  aria-pressed={chosen}
                  onClick={() => update((r) => ({ ...r, theme: t.id }))}
                  className={cn('w-full rounded-xl border-2 p-2 text-left text-sm transition', chosen ? 'border-ink' : 'border-line hover:border-muted', !unlocked && 'cursor-not-allowed opacity-50')}
                >
                  <span className="block h-8 rounded-lg" style={{ backgroundImage: `linear-gradient(90deg, ${p} 50%, ${a} 50%)` }} />
                  <span className="mt-1 block font-medium text-ink">{t.emoji} {t.name}</span>
                  <span className="block text-xs text-muted">{unlocked ? (chosen ? 'In use' : 'Unlocked') : `🔒 Level ${t.level}`}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </CardBody>
    </Card>
  )
}

function AvatarCard({ prefs, list, update }: { prefs: RewardPrefs; list: Badge[]; update: (c: (r: RewardPrefs) => RewardPrefs) => void }) {
  const got = new Set(list.filter((b) => b.unlockedOn).map((b) => b.id))
  const pick = (emoji: string) => update((r) => ({ ...r, avatar: { ...r.avatar, emoji } }))
  return (
    <Card>
      <CardHeader title="🙂 Your avatar" description="Shown next to your level at the top of every page. Badges unlock extra characters." />
      <CardBody className="space-y-3 pt-0">
        <div className="flex flex-wrap gap-1.5">
          {AVATAR_BASE.map((e) => (
            <button key={e} type="button" aria-pressed={prefs.avatar.emoji === e} onClick={() => pick(e)} className={cn('flex size-11 items-center justify-center rounded-full text-2xl transition hover:scale-110', prefs.avatar.emoji === e ? 'bg-accent-soft ring-2 ring-accent' : 'bg-surface-2')}>{e}</button>
          ))}
          {AVATAR_UNLOCKS.map((u) => {
            const open = got.has(u.badge)
            const badge = list.find((b) => b.id === u.badge)
            return (
              <button key={u.emoji} type="button" disabled={!open} aria-pressed={prefs.avatar.emoji === u.emoji} title={open ? `Unlocked by ${badge?.name}` : `Earn “${badge?.name}” to unlock`} onClick={() => pick(u.emoji)} className={cn('flex size-11 items-center justify-center rounded-full text-2xl transition', prefs.avatar.emoji === u.emoji ? 'bg-accent-soft ring-2 ring-accent' : 'bg-surface-2', open ? 'hover:scale-110' : 'cursor-not-allowed opacity-30 grayscale')}>
                {u.emoji}
              </button>
            )
          })}
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Ring color</p>
          <div className="flex flex-wrap gap-1.5">
            {COLORS.map((c: ColorId) => (
              <button key={c} type="button" aria-label={COLOR_CLASS[c].name} aria-pressed={prefs.avatar.ring === c} onClick={() => update((r) => ({ ...r, avatar: { ...r.avatar, ring: c } }))} className={cn('size-7 rounded-full', COLOR_CLASS[c].dot, prefs.avatar.ring === c && 'ring-2 ring-ink ring-offset-2 ring-offset-surface')} />
            ))}
          </div>
          <p className="mt-1 text-xs text-muted">A subject award gives your avatar a bronze, silver or gold frame on this page.</p>
        </div>
      </CardBody>
    </Card>
  )
}

function RestDaysCard({ prefs, today, update }: { prefs: RewardPrefs; today: string; update: (c: (r: RewardPrefs) => RewardPrefs) => void }) {
  const restingToday = prefs.restDates.includes(today)
  return (
    <Card>
      <CardHeader title="😴 Rest days" description="Rest is part of the plan. Rest days neither add to nor break your streak." />
      <CardBody className="space-y-3 pt-0">
        <div>
          <p className="mb-1 text-sm font-medium text-ink">Every week I rest on</p>
          <div className="flex flex-wrap gap-1.5">
            {WEEKDAYS.map((d, i) => {
              const on = prefs.restWeekdays.includes(i)
              return (
                <button key={d} type="button" aria-pressed={on} onClick={() => update((r) => ({ ...r, restWeekdays: on ? r.restWeekdays.filter((x) => x !== i) : [...r.restWeekdays, i].sort() }))} className={cn('rounded-full border px-3 py-1 text-sm', on ? 'border-tint-9 bg-tint-9-soft font-semibold text-tint-9' : 'border-line text-muted hover:text-ink')}>
                  {d}
                </button>
              )
            })}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" onClick={() => update((r) => ({ ...r, restDates: restingToday ? r.restDates.filter((x) => x !== today) : [...r.restDates, today] }))}>
            {restingToday ? 'Undo rest day today' : '😴 Make today a rest day'}
          </Button>
          {prefs.restDates.filter((d) => d !== today).length > 0 && <span className="text-xs text-muted">Other rest days: {prefs.restDates.filter((d) => d !== today).slice(-5).map(shortDay).join(', ')}</span>}
        </div>
      </CardBody>
    </Card>
  )
}

function CustomizeCard({ prefs, update }: { prefs: RewardPrefs; update: (c: (r: RewardPrefs) => RewardPrefs) => void }) {
  const toggle = (id: PartId, on: boolean) => update((r) => ({ ...r, off: on ? r.off.filter((x) => x !== id) : [...r.off, id] }))
  return (
    <Card id="customize">
      <CardHeader title="⚙️ Customize" icon={<Gift className="size-4" />} description="Gamification is optional. Switch off anything you don't want; nothing you earned is lost." />
      <CardBody className="space-y-4 pt-0">
        <ul className="grid gap-1.5 sm:grid-cols-2">
          {PARTS.map((p) => {
            const on = !prefs.off.includes(p.id)
            return (
              <li key={p.id}>
                <button type="button" role="switch" aria-checked={on} onClick={() => toggle(p.id, !on)} className={cn('flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm transition', on ? 'border-line' : 'border-dashed border-line opacity-70')}>
                  <span className="min-w-0 flex-1"><span className="block font-medium text-ink">{p.label}</span><span className="block text-xs text-muted">{p.detail}</span></span>
                  <span aria-hidden className={cn('relative h-5 w-9 shrink-0 rounded-full transition', on ? 'bg-primary' : 'bg-line')}><span className={cn('absolute top-0.5 size-4 rounded-full bg-surface shadow transition-all', on ? 'left-[1.125rem]' : 'left-0.5')} /></span>
                </button>
              </li>
            )
          })}
        </ul>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Celebration animations">
            {(id) => <Select id={id} value={prefs.celebration} onChange={(e) => { const v = e.target.value as CelebrationStyle; update((r) => ({ ...r, celebration: v })); if (v !== 'off') window.setTimeout(() => confetti(70), 50) }}>
              <option value="confetti">🎉 Confetti</option>
              <option value="emoji">🧬 Emoji rain</option>
              <option value="off">Off</option>
            </Select>}
          </Field>
          <Field label="Challenge difficulty">
            {(id) => <Select id={id} value={prefs.difficulty} onChange={(e) => update((r) => ({ ...r, difficulty: e.target.value as Difficulty }))}>
              <option value="easy">Easy (half size)</option>
              <option value="normal">Normal</option>
              <option value="hard">Hard (1.5×)</option>
            </Select>}
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
          <Button variant="secondary" onClick={() => update((r) => ({ ...r, on: false }))}>Switch all rewards off</Button>
          <p className="text-xs text-muted">Points and levels have their own switch in <Link to="/settings#show-hide" className="text-primary hover:underline">Settings → Show or hide</Link>.</p>
        </div>
      </CardBody>
    </Card>
  )
}
