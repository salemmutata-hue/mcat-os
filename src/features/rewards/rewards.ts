import type { ColorId } from '@/lib/personalize'
import { addDays, parseDateKey, startOfWeek, toDateKey } from '@/lib/dates'
import { activityByDay, comebacks, dayOf, gradedAnswers, sectionOfCodes, type Badge, type History } from './badges'

/**
 * Rewards and customization: all optional. The settings live in
 * profiles.preferences.rewards (no migration). Everything that counts as
 * "earned" (badges, challenge progress, mystery boxes, streak freezes) is
 * worked out from real activity; only your choices and what you spent or
 * opened are stored.
 */

export const PARTS = [
  { id: 'badges', label: '🏅 Badges and subject awards', detail: 'Milestones from your real activity.' },
  { id: 'challenges', label: '🎯 Weekly challenges', detail: 'Three goals a week; finishing all three earns a streak freeze.' },
  { id: 'mystery', label: '🎁 Mystery rewards', detail: 'A box to open for every 200 points.' },
  { id: 'list', label: '🛍️ My reward list', detail: 'Treats you choose, bought with points.' },
  { id: 'themes', label: '🎨 Unlockable themes', detail: 'New app colors as you level up.' },
  { id: 'avatar', label: '🙂 Avatar', detail: 'Shown next to your level at the top.' },
  { id: 'streak', label: '🛡️ Streak protection and rest days', detail: 'Rest days and freezes keep your streak alive.' },
] as const
export type PartId = (typeof PARTS)[number]['id']

export type CelebrationStyle = 'confetti' | 'emoji' | 'off'
export type Difficulty = 'easy' | 'normal' | 'hard'

export interface OwnReward { id: string; title: string; cost: number; redeemed: string[] }
export interface MysteryPrize { at: string; kind: PrizeKind; text: string }
export type PrizeKind = 'freeze' | 'sticker' | 'fact' | 'own'

export interface RewardPrefs {
  v: 1
  /** When this was last changed (ms), so the newer copy wins when syncing. */
  at: number
  on: boolean
  off: PartId[]
  celebration: CelebrationStyle
  difficulty: Difficulty
  theme: ThemeId
  avatar: { emoji: string; ring: ColorId }
  list: OwnReward[]
  /** Points spent on your own rewards (levels still use everything you earned). */
  spent: number
  prizes: MysteryPrize[]
  /** Weekdays you rest (0 = Sunday … 6 = Saturday). */
  restWeekdays: number[]
  /** Extra single rest days (YYYY-MM-DD). */
  restDates: string[]
}

export const DEFAULT_REWARDS: RewardPrefs = {
  v: 1, at: 0, on: true, off: [], celebration: 'confetti', difficulty: 'normal', theme: 'classic',
  avatar: { emoji: '🧑‍⚕️', ring: 'accent' }, list: [], spent: 0, prizes: [], restWeekdays: [], restDates: [],
}

export const LIMITS = { title: 60, cost: 5000, list: 30, prizes: 200, restDates: 60 }

const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

/** Reads whatever is saved, dropping anything malformed. */
export function cleanRewards(raw: unknown): RewardPrefs {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_REWARDS }
  const r = raw as Record<string, unknown>
  const partIds = PARTS.map((p) => p.id as string)
  const avatar = (r.avatar ?? {}) as Record<string, unknown>
  return {
    v: 1,
    at: typeof r.at === 'number' ? r.at : 0,
    on: r.on !== false,
    off: Array.isArray(r.off) ? (r.off.filter((x) => partIds.includes(x as string)) as PartId[]) : [],
    celebration: r.celebration === 'emoji' || r.celebration === 'off' ? r.celebration : 'confetti',
    difficulty: r.difficulty === 'easy' || r.difficulty === 'hard' ? r.difficulty : 'normal',
    theme: THEMES.some((t) => t.id === r.theme) ? (r.theme as ThemeId) : 'classic',
    avatar: { emoji: str(avatar.emoji, 16) || DEFAULT_REWARDS.avatar.emoji, ring: (typeof avatar.ring === 'string' ? avatar.ring : 'accent') as ColorId },
    list: Array.isArray(r.list)
      ? r.list
          .filter((x): x is Record<string, unknown> => !!x && typeof x === 'object')
          .map((x) => ({ id: str(x.id, 40) || Math.random().toString(36).slice(2), title: str(x.title, LIMITS.title), cost: clampCost(x.cost), redeemed: Array.isArray(x.redeemed) ? x.redeemed.filter(isDay).slice(-100) : [] }))
          .filter((x) => x.title.trim())
          .slice(0, LIMITS.list)
      : [],
    spent: typeof r.spent === 'number' && r.spent >= 0 ? Math.floor(r.spent) : 0,
    prizes: Array.isArray(r.prizes)
      ? r.prizes
          .filter((x): x is MysteryPrize => !!x && typeof x === 'object' && isDay((x as MysteryPrize).at) && ['freeze', 'sticker', 'fact', 'own'].includes((x as MysteryPrize).kind))
          .map((x) => ({ at: x.at, kind: x.kind, text: str(x.text, 200) }))
          .slice(-LIMITS.prizes)
      : [],
    restWeekdays: Array.isArray(r.restWeekdays) ? [...new Set(r.restWeekdays.filter((d): d is number => Number.isInteger(d) && (d as number) >= 0 && (d as number) <= 6))].sort() : [],
    restDates: Array.isArray(r.restDates) ? [...new Set(r.restDates.filter(isDay))].sort().slice(-LIMITS.restDates) : [],
  }
}

export function clampCost(v: unknown): number {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.min(LIMITS.cost, Math.max(1, n)) : 50
}

/** Is this part switched on (and rewards as a whole)? */
export const partOn = (p: RewardPrefs, id: PartId) => p.on && !p.off.includes(id)

// ---------- themes ----------

export const THEMES = [
  { id: 'classic', name: 'Classic', emoji: '🌿', primary: null, accent: null, level: 1 },
  { id: 'ocean', name: 'Ocean', emoji: '🌊', primary: 'tint-10', accent: 'tint-5', level: 2 },
  { id: 'grape', name: 'Grape soda', emoji: '🍇', primary: 'tint-2', accent: 'tint-3', level: 3 },
  { id: 'sunset', name: 'Sunset', emoji: '🌅', primary: 'tint-4', accent: 'tint-7', level: 4 },
  { id: 'lagoon', name: 'Lagoon', emoji: '🐢', primary: 'tint-5', accent: 'tint-8', level: 5 },
  { id: 'galaxy', name: 'Galaxy', emoji: '🌌', primary: 'tint-9', accent: 'tint-3', level: 6 },
  { id: 'candy', name: 'Cotton candy', emoji: '🍬', primary: 'tint-3', accent: 'tint-10', level: 8 },
  { id: 'royal', name: 'Royal', emoji: '👑', primary: 'tint-1', accent: 'accent', level: 10 },
] as const
export type ThemeId = (typeof THEMES)[number]['id']

export const themeInfo = (id: ThemeId) => THEMES.find((t) => t.id === id) ?? THEMES[0]

/** CSS variables a theme sets on the page (tokens only, so light and dark both work). */
export function themeVars(id: ThemeId): Record<string, string> {
  const t = themeInfo(id)
  const vars: Record<string, string> = {}
  if (t.primary) {
    vars['--app-primary'] = `var(--app-${t.primary})`
    vars['--app-primary-soft'] = `var(--app-${t.primary}-soft)`
  }
  if (t.accent && t.accent !== 'accent') {
    vars['--app-accent'] = `var(--app-${t.accent})`
    vars['--app-accent-soft'] = `var(--app-${t.accent}-soft)`
  }
  return vars
}

export const THEME_VARS = ['--app-primary', '--app-primary-soft', '--app-accent', '--app-accent-soft']

// ---------- avatar ----------

/** Literal ring classes (Tailwind needs them spelled out). */
export const RING_CLASS: Record<string, string> = {
  'tint-1': 'ring-tint-1', 'tint-2': 'ring-tint-2', 'tint-3': 'ring-tint-3', 'tint-4': 'ring-tint-4', 'tint-5': 'ring-tint-5', 'tint-6': 'ring-tint-6',
  'tint-7': 'ring-tint-7', 'tint-8': 'ring-tint-8', 'tint-9': 'ring-tint-9', 'tint-10': 'ring-tint-10', 'tint-11': 'ring-tint-11', 'tint-12': 'ring-tint-12',
  accent: 'ring-accent', primary: 'ring-primary', danger: 'ring-danger',
}


export const AVATAR_BASE = ['🧑‍⚕️', '👩‍⚕️', '👨‍⚕️', '🧑‍🔬', '👩‍🔬', '👨‍🔬', '🧑‍🎓', '🦊', '🐼', '🐨', '🐸', '🐯', '🐧', '🐙', '🦄', '🐝']
/** Extra avatars unlocked by badges. */
export const AVATAR_UNLOCKS: { emoji: string; badge: string }[] = [
  { emoji: '🦉', badge: 'owl' },
  { emoji: '🐦', badge: 'lark' },
  { emoji: '🦈', badge: 'c100' },
  { emoji: '🦁', badge: 'm10' },
  { emoji: '🧠', badge: 'q1000' },
  { emoji: '🔥', badge: 's7' },
  { emoji: '🌟', badge: 's30' },
  { emoji: '🎓', badge: 'fl5' },
  { emoji: '🧘', badge: 'deep60' },
  { emoji: '💎', badge: 'perfect' },
]

/** Ring style from your best subject award. */
export function avatarFrame(list: Badge[]): 'gold' | 'silver' | 'bronze' | null {
  const got = new Set(list.filter((b) => b.group === 'subject' && b.unlockedOn).map((b) => b.tier))
  return got.has('gold') ? 'gold' : got.has('silver') ? 'silver' : got.has('bronze') ? 'bronze' : null
}

// ---------- weekly challenges ----------

export interface ChallengeDef { id: string; emoji: string; label: (n: number) => string; base: number }

export const CHALLENGES: ChallengeDef[] = [
  { id: 'questions', emoji: '✍️', label: (n) => `Answer ${n} practice questions`, base: 100 },
  { id: 'cards', emoji: '🃏', label: (n) => `Review ${n} flashcards`, base: 200 },
  { id: 'days', emoji: '📅', label: (n) => `Study on ${n} different days`, base: 5 },
  { id: 'minutes', emoji: '⏱️', label: (n) => `Log ${Math.round(n / 60)} hours of study`, base: 300 },
  { id: 'tasks', emoji: '📋', label: (n) => `Finish ${n} planner tasks`, base: 6 },
  { id: 'comebacks', emoji: '🔁', label: (n) => `Get ${n} previously missed questions right`, base: 10 },
  { id: 'checkins', emoji: '🪞', label: (n) => `Do ${n} evening check-ins`, base: 4 },
  { id: 'cars', emoji: '📚', label: (n) => `Answer ${n} CARS questions`, base: 20 },
  { id: 'right', emoji: '✅', label: (n) => `Get ${n} answers right`, base: 70 },
]

const SCALE: Record<Difficulty, number> = { easy: 0.5, normal: 1, hard: 1.5 }

function hash(s: string) {
  let h = 2166136261
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  return h
}

export interface Challenge { id: string; emoji: string; label: string; target: number; done: number; finishedOn: string | null }

export function weekStart(day: string): string {
  return toDateKey(startOfWeek(parseDateKey(day)))
}

/** The three challenges of the week starting `start` (same for everyone with that week and difficulty). */
export function challengeDefs(start: string, difficulty: Difficulty): { def: ChallengeDef; target: number }[] {
  const pool = [...CHALLENGES]
  const out: { def: ChallengeDef; target: number }[] = []
  let h = hash(start)
  while (out.length < 3) {
    const i = h % pool.length
    const def = pool.splice(i, 1)[0]
    const raw = def.base * SCALE[difficulty]
    const target = def.id === 'minutes' ? Math.max(60, Math.round(raw / 60) * 60) : Math.max(1, Math.round(raw))
    out.push({ def, target })
    h = hash(`${h}`)
  }
  return out
}

/** Dated events of each kind, used for challenge progress. */
function events(h: History): Record<string, { day: string; n: number }[]> {
  const graded = gradedAnswers(h.answered)
  const one = (day: string, n = 1) => ({ day, n })
  const active = [...activityByDay(h)].filter(([, n]) => n > 0).map(([d]) => one(d))
  return {
    questions: graded.map((q) => one(dayOf(q.answered_at))),
    right: graded.filter((q) => q.is_correct).map((q) => one(dayOf(q.answered_at))),
    cars: graded.filter((q) => sectionOfCodes(q.category_codes) === 'cars').map((q) => one(dayOf(q.answered_at))),
    cards: h.reviews.map((r) => one(dayOf(r.review))),
    days: active,
    minutes: h.sessions.map((s) => one(dayOf(s.started_at), Math.max(0, s.actual_minutes))),
    tasks: h.tasks.filter((t) => t.status === 'done' && t.completed_at).map((t) => one(dayOf(t.completed_at!))),
    comebacks: comebacks(h.answered).map((q) => one(dayOf(q.answered_at))),
    checkins: h.checkIns.map((c) => one(c.day)),
  }
}

export function weekChallenges(h: History, start: string, difficulty: Difficulty, ev = events(h)): Challenge[] {
  const end = toDateKey(addDays(parseDateKey(start), 6))
  return challengeDefs(start, difficulty).map(({ def, target }) => {
    const list = (ev[def.id] ?? []).filter((e) => e.day >= start && e.day <= end).sort((a, b) => a.day.localeCompare(b.day))
    let done = 0
    let finishedOn: string | null = null
    for (const e of list) {
      done += e.n
      if (done >= target && !finishedOn) finishedOn = e.day
    }
    return { id: def.id, emoji: def.emoji, label: def.label(target), target, done, finishedOn }
  })
}

/** Days on which a whole week of challenges was finished (each earns one streak freeze). */
export function challengeWeeksDone(h: History, from: string, today: string, difficulty: Difficulty): string[] {
  const ev = events(h)
  const out: string[] = []
  for (let s = weekStart(from); s <= today; s = toDateKey(addDays(parseDateKey(s), 7))) {
    const list = weekChallenges(h, s, difficulty, ev)
    if (list.every((c) => c.finishedOn)) out.push(list.map((c) => c.finishedOn!).sort().at(-1)!)
  }
  return out
}

// ---------- points you can spend, mystery boxes ----------

export const BOX_EVERY = 200

export function boxes(totalPoints: number, prefs: RewardPrefs) {
  const earned = Math.floor(totalPoints / BOX_EVERY)
  const opened = prefs.prizes.length
  return { earned, opened, ready: Math.max(0, earned - opened), toNext: BOX_EVERY - (totalPoints % BOX_EVERY) }
}

export const spendable = (totalPoints: number, prefs: RewardPrefs) => Math.max(0, totalPoints - prefs.spent)

export const STICKERS = ['🧬', '🫀', '🧠', '⚛️', '🔬', '🧪', '🦠', '💊', '🩺', '🫁', '🦴', '👁️', '🧲', '⚡', '🌡️', '🔭', '🪐', '🌈', '🦋', '🐙']

/** Original fun facts (well-established science, written for MCAT OS). */
export const FACTS = [
  'Your kidneys filter roughly 180 liters of plasma a day and send only about 1–2 liters out as urine.',
  'Hemoglobin’s four subunits bind oxygen cooperatively, which is why its saturation curve is S-shaped.',
  'A single action potential lasts only about 1–2 milliseconds in a typical neuron.',
  'Water’s high specific heat comes from hydrogen bonding, which soaks up energy before molecules speed up.',
  'Enzymes speed reactions by lowering activation energy; they never change ΔG of the reaction.',
  'The light-dependent reactions of photosynthesis split water, which is where the O₂ we breathe comes from.',
  'In a converging lens, an object inside the focal length gives an upright, virtual, magnified image.',
  'Glycolysis happens in the cytosol and needs no oxygen, which is why it is so ancient.',
  'Myelin lets signals jump between nodes of Ranvier: saltatory conduction.',
  'Le Châtelier: add product and the equilibrium shifts back toward the reactants.',
]

export const FREEZE_CAP = 3

/** Picks a prize. `rng` is injectable for tests. */
export function drawPrize(prefs: RewardPrefs, today: string, freezesBanked: number, rng: () => number = Math.random): MysteryPrize {
  const own = prefs.list.filter((x) => x.title.trim())
  const kinds: PrizeKind[] = ['sticker', 'sticker', 'fact']
  if (freezesBanked < FREEZE_CAP && partOn(prefs, 'streak')) kinds.push('freeze', 'freeze')
  if (own.length && partOn(prefs, 'list')) kinds.push('own', 'own')
  const kind = kinds[Math.floor(rng() * kinds.length)]
  if (kind === 'freeze') return { at: today, kind, text: 'A streak freeze 🧊' }
  if (kind === 'fact') return { at: today, kind, text: FACTS[Math.floor(rng() * FACTS.length)] }
  if (kind === 'own') return { at: today, kind, text: own[Math.floor(rng() * own.length)].title }
  return { at: today, kind: 'sticker', text: STICKERS[Math.floor(rng() * STICKERS.length)] }
}

// ---------- protected streak ----------

export interface StreakDay { day: string; kind: 'active' | 'rest' | 'freeze' | 'missed' | 'today' }

export interface ProtectedStreak {
  current: number
  /** Freezes left in the bank (max FREEZE_CAP). */
  banked: number
  freezesUsed: number
  restDaysUsed: number
  /** The last 14 days, oldest first, for a strip. */
  recent: StreakDay[]
}

export function isRestDay(day: string, prefs: Pick<RewardPrefs, 'restWeekdays' | 'restDates'>) {
  return prefs.restDates.includes(day) || prefs.restWeekdays.includes(parseDateKey(day).getDay())
}

/**
 * Walks every day from your first activity to today. Active days add to the
 * streak; rest days neither add nor break it; a missed day uses a banked
 * freeze if there is one, otherwise the streak starts over. Today never
 * breaks it (the day isn't over). Freezes come from finished challenge weeks
 * and mystery boxes, on the day they were earned.
 */
export function protectedStreak(activeDays: Set<string>, freezeEarned: string[], prefs: Pick<RewardPrefs, 'restWeekdays' | 'restDates'>, today: string, useProtection = true): ProtectedStreak {
  const first = [...activeDays].sort()[0]
  const earned = [...freezeEarned].sort()
  let bank = 0
  let current = 0
  let used = 0
  let rest = 0
  let ei = 0
  const marks = new Map<string, StreakDay['kind']>()
  if (first) {
    for (let d = first; d <= today; d = toDateKey(addDays(parseDateKey(d), 1))) {
      while (ei < earned.length && earned[ei] <= d) {
        if (useProtection) bank = Math.min(FREEZE_CAP, bank + 1)
        ei++
      }
      if (activeDays.has(d)) {
        current++
        marks.set(d, 'active')
      } else if (d === today) marks.set(d, 'today')
      else if (useProtection && isRestDay(d, prefs)) {
        rest++
        marks.set(d, 'rest')
      } else if (useProtection && bank > 0) {
        bank--
        used++
        marks.set(d, 'freeze')
      } else {
        current = 0
        used = 0
        rest = 0
        marks.set(d, 'missed')
      }
    }
  }
  const recent: StreakDay[] = []
  for (let i = 13; i >= 0; i--) {
    const day = toDateKey(addDays(parseDateKey(today), -i))
    recent.push({ day, kind: marks.get(day) ?? (day === today ? 'today' : 'missed') })
  }
  return { current, banked: bank, freezesUsed: used, restDaysUsed: rest, recent }
}
