/**
 * Daily experiment & data drills: short, original practice items made by the
 * app itself (no AI, no copied questions). Each day gets the same set on every
 * device because the generator is seeded with the date. Items train AAMC
 * Skill 3 (research design) and Skill 4 (data and statistical reasoning).
 */

export interface ChartSeries { name: string; points: [number, number][] }
export interface Chart { type: 'line' | 'bar'; title: string; xLabel: string; yLabel: string; series: ChartSeries[]; categories?: string[] }
export interface Table { caption: string; headers: string[]; rows: (string | number)[][] }

export type DrillKind = 'graph' | 'table' | 'design' | 'stats'
export interface DrillItem {
  id: string
  kind: DrillKind
  skill: 3 | 4
  setup?: string
  chart?: Chart
  table?: Table
  prompt: string
  choices: string[]
  answer: number
  explain: string
}

/** Small seeded random number generator (mulberry32). */
export function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function seedOf(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

type R = () => number
const pick = <T>(r: R, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]
const int = (r: R, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1))

/** Puts the right answer among the wrong ones at a random place. */
function shuffleIn(r: R, right: string, wrong: string[], fill?: () => string): { choices: string[]; answer: number } {
  const others = [...new Set(wrong.filter((w) => w !== right))].slice(0, 3)
  // Numbers can collide (e.g. a 0% change): top up with nearby values so there are always 4 choices.
  for (let tries = 0; fill && others.length < 3 && tries < 50; tries++) {
    const w = fill()
    if (w !== right && !others.includes(w)) others.push(w)
  }
  const answer = Math.floor(r() * (others.length + 1))
  const choices = [...others]
  choices.splice(answer, 0, right)
  return { choices, answer }
}

// ---------- Graphs ----------

const LINE_SETUPS = [
  { title: 'Enzyme activity vs temperature', x: 'Temperature (°C)', y: 'Activity (µmol/min)', xs: [10, 20, 30, 40, 50, 60], a: 'Enzyme A', b: 'Enzyme B' },
  { title: 'Plasma drug level after one dose', x: 'Time (h)', y: 'Concentration (mg/L)', xs: [0, 1, 2, 4, 6, 8], a: 'Oral', b: 'Injected' },
  { title: 'Words recalled over a week', x: 'Days since learning', y: 'Words recalled', xs: [0, 1, 2, 3, 5, 7], a: 'Spaced study', b: 'Massed study' },
  { title: 'Reaction rate vs substrate', x: '[S] (mM)', y: 'Rate (µM/s)', xs: [0, 2, 4, 6, 8, 10], a: 'No inhibitor', b: 'With inhibitor' },
] as const

function lineItem(r: R, n: number): DrillItem {
  const s = pick(r, LINE_SETUPS)
  const peakAt = int(r, 1, 4)
  const curve = (scale: number, peak: number) => s.xs.map((x, i) => [x, Math.max(1, Math.round(scale * (1 - Math.abs(i - peak) / 5) + int(r, 0, 3)))] as [number, number])
  const a = curve(int(r, 30, 60), peakAt)
  const b = curve(int(r, 20, 45), Math.min(5, peakAt + 1))
  const chart: Chart = { type: 'line', title: s.title, xLabel: s.x, yLabel: s.y, series: [{ name: s.a, points: a }, { name: s.b, points: b }] }
  const q = n % 3
  if (q === 0) {
    const i = int(r, 0, s.xs.length - 1)
    const v = a[i][1]
    const { choices, answer } = shuffleIn(r, String(v), [String(b[i][1]), String(v + int(r, 4, 9)), String(Math.max(0, v - int(r, 4, 9))), String(a[(i + 1) % a.length][1])], () => String(v + int(r, -12, 12)))
    return { id: `line-${n}`, kind: 'graph', skill: 4, chart, prompt: `What is the value for ${s.a} at ${s.xs[i]} on the x-axis?`, choices, answer, explain: `Find ${s.xs[i]} on the x-axis, go up to the ${s.a} line, and read across: ${v}.` }
  }
  if (q === 1) {
    const best = a.reduce((m, p) => (p[1] > m[1] ? p : m))
    const { choices, answer } = shuffleIn(r, String(best[0]), s.xs.map(String), () => String(int(r, 0, 100)))
    return { id: `line-${n}`, kind: 'graph', skill: 4, chart, prompt: `At which x value does ${s.a} reach its highest value?`, choices, answer, explain: `${s.a} peaks at ${best[0]} (${best[1]}). Look for the highest point on that line only.` }
  }
  const i = int(r, 1, s.xs.length - 1)
  const from = a[0][1]
  const to = a[i][1]
  const pct = Math.round(((to - from) / from) * 100)
  const fmt = (p: number) => `${p > 0 ? '+' : ''}${p}%`
  const { choices, answer } = shuffleIn(r, fmt(pct), [fmt(Math.round(((to - from) / to) * 100)), fmt(to - from), fmt(-pct), fmt(pct + int(r, 15, 40))], () => fmt(pct + int(r, -60, 60)))
  return { id: `line-${n}`, kind: 'graph', skill: 4, chart, prompt: `About what is the percent change in ${s.a} from ${s.xs[0]} to ${s.xs[i]}?`, choices, answer, explain: `Percent change = (new − old) ÷ old × 100 = (${to} − ${from}) ÷ ${from} × 100 ≈ ${fmt(pct)}. Divide by the starting value, not the ending one.` }
}

const BAR_SETUPS = [
  { title: 'Cortisol after a stress task', y: 'Cortisol (nmol/L)', groups: ['Control', 'Task', 'Task + support'] },
  { title: 'Bacterial colonies by antibiotic', y: 'Colonies per plate', groups: ['None', 'Drug P', 'Drug Q', 'P + Q'] },
  { title: 'Reaction time by sleep', y: 'Reaction time (ms)', groups: ['4 h', '6 h', '8 h'] },
] as const

function barItem(r: R, n: number): DrillItem {
  const s = pick(r, BAR_SETUPS)
  const vals = s.groups.map(() => int(r, 20, 95))
  const chart: Chart = { type: 'bar', title: s.title, xLabel: 'Group', yLabel: s.y, categories: [...s.groups], series: [{ name: s.y, points: vals.map((v, i) => [i, v]) }] }
  const lo = vals.indexOf(Math.min(...vals))
  const hi = vals.indexOf(Math.max(...vals))
  const ratio = (vals[hi] / vals[lo]).toFixed(1)
  const { choices, answer } = shuffleIn(r, `${ratio}×`, [`${(vals[lo] / vals[hi]).toFixed(1)}×`, `${(Number(ratio) + 1).toFixed(1)}×`, `${Math.max(1.1, Number(ratio) - 0.7).toFixed(1)}×`, `${vals[hi] - vals[lo]}×`], () => `${(1 + r() * 4).toFixed(1)}×`)
  return { id: `bar-${n}`, kind: 'graph', skill: 4, chart, prompt: `The highest bar (${s.groups[hi]}) is about how many times the lowest bar (${s.groups[lo]})?`, choices, answer, explain: `${vals[hi]} ÷ ${vals[lo]} ≈ ${ratio}. "Times as large" is a ratio, not a difference.` }
}

// ---------- Tables ----------

function tableItem(r: R, n: number): DrillItem {
  const groups = ['Placebo', 'Low dose', 'High dose']
  const totals = groups.map(() => int(r, 40, 60))
  const improved = totals.map((t) => int(r, Math.round(t * 0.2), Math.round(t * 0.8)))
  const rates = improved.map((x, i) => x / totals[i])
  const best = rates.indexOf(Math.max(...rates))
  const most = improved.indexOf(Math.max(...improved))
  const table: Table = { caption: 'Patients who improved after 8 weeks', headers: ['Group', 'Patients', 'Improved'], rows: groups.map((g, i) => [g, totals[i], improved[i]]) }
  const wrong = groups.filter((_, i) => i !== best)
  const { choices, answer } = shuffleIn(r, groups[best], [...wrong, 'All groups improved at the same rate'])
  const note = most !== best ? ` Careful: ${groups[most]} has the most patients who improved (${improved[most]}), but not the highest share.` : ''
  return {
    id: `table-${n}`, kind: 'table', skill: 4, table, prompt: 'Which group had the highest proportion of patients improve?', choices, answer,
    explain: `Divide improved by patients: ${groups.map((g, i) => `${g} ${Math.round(rates[i] * 100)}%`).join(', ')}.${note}`,
  }
}

// ---------- Experimental design ----------

const DESIGNS = [
  { setup: 'Researchers gave rats 0, 5 or 10 mg/kg of a new drug and timed how long each rat took to find a hidden platform in a water maze.', iv: 'The dose of the drug', dv: 'Time to find the platform', control: 'Rats given 0 mg/kg', confound: 'Rats in the high-dose group were also older' },
  { setup: 'Students were randomly assigned to study with flashcards or by rereading, then took the same quiz one week later.', iv: 'The study method', dv: 'Quiz score one week later', control: 'There is no untreated group; the two methods are compared', confound: 'The flashcard group studied for twice as long' },
  { setup: 'Cells were grown at pH 6, 7 or 8, and the amount of a protein they made was measured by Western blot.', iv: 'The pH of the growth medium', dv: 'The amount of protein made', control: 'Cells at the usual pH 7', confound: 'The pH 8 dishes were kept in a warmer incubator' },
  { setup: 'Volunteers rated their mood after watching a funny, sad or neutral video clip.', iv: 'The type of video clip', dv: 'Self-rated mood', control: 'The neutral clip', confound: 'Volunteers chose which clip to watch' },
  { setup: 'A survey asked 2,000 adults how many hours they slept and how many colds they had last year.', iv: 'None is manipulated: this is a correlational study', dv: 'None is manipulated: this is a correlational study', control: 'There is no control group in a survey', confound: 'People with stressful jobs may sleep less and get sick more' },
  { setup: 'Plants were watered with 0, 1 or 2 g/L of fertilizer, and their height was measured after 30 days.', iv: 'The fertilizer concentration', dv: 'Plant height after 30 days', control: 'Plants watered with 0 g/L', confound: 'The 2 g/L plants sat by a sunnier window' },
] as const

const DESIGN_ASK = ['iv', 'dv', 'control', 'confound'] as const

function designItem(r: R, n: number): DrillItem {
  const d = pick(r, DESIGNS)
  const correlational = d.iv.startsWith('None')
  const ask = correlational ? pick(r, ['iv', 'confound'] as const) : DESIGN_ASK[n % 4]
  const label = { iv: 'the independent variable', dv: 'the dependent variable', control: 'the control', confound: 'a possible confound' }[ask]
  const others = DESIGNS.filter((x) => x !== d)
  const wrong = DESIGN_ASK.filter((k) => k !== ask).map((k) => d[k]).concat(others.map((o) => o[ask]))
  const { choices, answer } = shuffleIn(r, d[ask], wrong)
  const why = {
    iv: correlational ? 'In a survey nothing is changed by the researchers, so there is no true independent variable: you can only find a correlation.' : 'The independent variable is what the researchers change on purpose.',
    dv: 'The dependent variable is what is measured to see the effect.',
    control: 'The control is the comparison that does not get the treatment (or gets the usual condition).',
    confound: 'A confound is a second difference between groups that could also explain the result.',
  }[ask]
  return { id: `design-${n}`, kind: 'design', skill: 3, setup: d.setup, prompt: `What is ${label}?`, choices, answer, explain: why }
}

// ---------- Statistics ----------

const STATS: { prompt: string; right: string; wrong: string[]; explain: string }[] = [
  { prompt: 'A study reports p = 0.03 with α = 0.05. What does that mean?', right: 'If there were no real effect, results this extreme would happen about 3% of the time', wrong: ['There is a 97% chance the hypothesis is true', 'The effect is large', 'The result is not significant'], explain: 'A p-value is the chance of data this extreme if the null hypothesis were true. It says nothing about effect size or the chance the hypothesis is true.' },
  { prompt: 'Two variables have r = −0.85. Which statement is best?', right: 'They have a strong negative linear relationship', wrong: ['One causes the other to fall', 'They have a weak relationship', '85% of one is explained by the other'], explain: 'The sign gives the direction and |r| the strength. Correlation is not causation, and r² (not r) is the variance explained: 0.72 here.' },
  { prompt: 'Error bars (95% CI) for two group means overlap a lot. What can you say?', right: 'The difference may not be statistically significant', wrong: ['The groups are definitely identical', 'The difference is definitely significant', 'The sample size was too large'], explain: 'Heavy overlap of 95% confidence intervals suggests the difference may not be significant; it does not prove the groups are equal.' },
  { prompt: 'A researcher rejects a true null hypothesis. What is this?', right: 'A Type I error (false positive)', wrong: ['A Type II error (false negative)', 'Statistical power', 'A confound'], explain: 'Type I = rejecting a true null (false positive). Type II = failing to reject a false null (false negative).' },
  { prompt: 'Which change most increases a study\'s statistical power?', right: 'A larger sample size', wrong: ['A smaller α such as 0.01', 'More variability in the measurements', 'A smaller true effect'], explain: 'Power rises with sample size, effect size and α, and falls with more variability.' },
  { prompt: 'Neither the participants nor the researchers know who got the drug. This is…', right: 'A double-blind design', wrong: ['A single-blind design', 'A crossover design', 'A cohort study'], explain: 'Double-blind hides group assignment from both participants and experimenters, reducing placebo effects and observer bias.' },
  { prompt: 'Results from a study repeat when the same test is run again on the same people. That is…', right: 'Reliability', wrong: ['Validity', 'Generalizability', 'Randomization'], explain: 'Reliability = consistency of a measure. Validity = whether it measures what it claims to.' },
  { prompt: 'A distribution has a long tail to the right. Which is usually true?', right: 'Mean > median', wrong: ['Mean < median', 'Mean = median = mode', 'The mode is the largest'], explain: 'In a right (positive) skew, extreme high values pull the mean above the median.' },
]

function statsItem(r: R, n: number): DrillItem {
  const s = pick(r, STATS)
  const { choices, answer } = shuffleIn(r, s.right, s.wrong)
  return { id: `stats-${n}`, kind: 'stats', skill: 4, prompt: s.prompt, choices, answer, explain: s.explain }
}

/** Today's set: 2 graphs, 1 table, 2 design, 1 stats. Same date → same set. */
export function dailyDrill(date: string): DrillItem[] {
  const r = rng(seedOf(`data-drill:${date}`))
  return [lineItem(r, int(r, 0, 2)), barItem(r, 1), tableItem(r, 2), designItem(r, int(r, 0, 3)), designItem(r, int(r, 0, 3) + 1), statsItem(r, 5)].map((it, i) => ({ ...it, id: `${date}-${i}-${it.id}` }))
}

export interface DrillDay {
  n: number
  correct: number
  /** Your choice for each item id, so a reload keeps your answers and past days can be reopened. */
  picks?: Record<string, number>
}
export type DrillHistory = Record<string, DrillDay>

export function cleanHistory(raw: unknown): DrillHistory {
  if (!raw || typeof raw !== 'object') return {}
  const out: DrillHistory = {}
  for (const [k, v] of Object.entries(raw)) {
    const d = v as Partial<DrillDay>
    if (!(/^\d{4}-\d{2}-\d{2}$/.test(k) && Number.isInteger(d?.n) && Number.isInteger(d?.correct) && d.correct! >= 0 && d.correct! <= d.n! && d.n! <= 50)) continue
    const day: DrillDay = { n: d.n!, correct: d.correct! }
    if (d.picks && typeof d.picks === 'object') {
      const picks = Object.fromEntries(Object.entries(d.picks).filter(([id, c]) => id.startsWith(k) && Number.isInteger(c) && (c as number) >= 0 && (c as number) < 8).slice(0, 50)) as Record<string, number>
      if (Object.keys(picks).length) day.picks = picks
    }
    out[k] = day
  }
  return out
}

/** A day counts once every item has an answer (older entries saved only finished days). */
export function isComplete(d: DrillDay | undefined): boolean {
  return !!d && (!d.picks || Object.keys(d.picks).length >= d.n)
}

/** Your result for a day from your picks. */
export function dayResult(date: string, picks: Record<string, number>): DrillDay {
  const items = dailyDrill(date)
  return { n: items.length, correct: items.filter((i) => picks[i.id] === i.answer).length, picks }
}

/** Days in a row with a finished drill, counting back from today (or yesterday if today isn't done yet). */
export function streak(h: DrillHistory, today: string): number {
  const day = (d: Date) => d.toISOString().slice(0, 10)
  const d = new Date(`${today}T12:00:00Z`)
  if (!isComplete(h[today])) d.setUTCDate(d.getUTCDate() - 1)
  let n = 0
  while (isComplete(h[day(d)])) {
    n++
    d.setUTCDate(d.getUTCDate() - 1)
  }
  return n
}

export interface KindTrend { kind: DrillKind; right: number; total: number; recentRight: number; recentTotal: number }

/** Right/total by kind of item, all time and in the last 7 drill days (only days saved with your answers). */
export function kindTrends(h: DrillHistory): KindTrend[] {
  const kinds: DrillKind[] = ['graph', 'table', 'design', 'stats']
  const out = new Map(kinds.map((k) => [k, { kind: k, right: 0, total: 0, recentRight: 0, recentTotal: 0 }]))
  const days = Object.keys(h).filter((d) => h[d].picks).sort()
  const recent = new Set(days.slice(-7))
  for (const day of days) {
    const picks = h[day].picks!
    for (const it of dailyDrill(day)) {
      if (picks[it.id] == null) continue
      const t = out.get(it.kind)!
      const ok = picks[it.id] === it.answer ? 1 : 0
      t.total++
      t.right += ok
      if (recent.has(day)) { t.recentTotal++; t.recentRight += ok }
    }
  }
  return kinds.map((k) => out.get(k)!)
}
