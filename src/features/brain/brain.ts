import { OUTLINE_TOPICS, type Discipline } from '@/data/aamcOutline'
import { isConfident } from '@/data/catalog'
import { CONTENT_CATEGORIES, categoryTitle } from '@/data/curriculum'
import type { Flashcard, FlashcardReview, NewStudyTask, NotebookItem, PracticeQuestion, QuestionAttempt, RecallCheck, Topic } from '@/data/types'
import { timedSetIds } from '@/features/endurance/endurance'
import { SCIENCE_SECONDS_PER_QUESTION } from '@/features/practice-sets/testMode'
import { isLearnRecall } from '@/features/learn/source'
import { questionKey } from '@/features/review/review'
import { compare, proportion, type Proportion } from '@/lib/stats'

/**
 * The digital brain model: a learning profile for every AAMC concept, built
 * only from what you actually did (answers, card reviews, explain-it-back
 * checks). Each dimension is a count of hits out of observations, so every
 * percentage has its sample size, and nothing is shown below MIN_EVIDENCE.
 *
 * A "concept" is a Content Map subtopic (1A.5) when the evidence is coded that
 * finely, and its AAMC content category (1A) otherwise. Category rows include
 * all evidence under them; subtopic rows only evidence coded to that subtopic.
 */

export type Dimension =
  | 'recall'
  | 'application'
  | 'evidence'
  | 'explain'
  | 'speed'
  | 'confidence'
  | 'retention'
  | 'pressure'
  | 'unfamiliar'
  | 'connections'

export interface DimensionInfo {
  id: Dimension
  label: string
  short: string
  emoji: string
  /** What counts as one observation, and what counts as a hit. */
  how: string
  tint: string
}

export const DIMENSIONS: DimensionInfo[] = [
  { id: 'recall', label: 'Recall', short: 'Recall', emoji: '🧠', tint: 'bg-tint-1', how: 'Flashcard reviews you remembered (Hard, Good or Easy), plus right answers on knowledge questions (AAMC skill 1, and Level 1 in the learning dashboard), plus each Quick Recall fact by your latest answer.' },
  { id: 'application', label: 'Application', short: 'Apply', emoji: '🛠️', tint: 'bg-tint-2', how: 'Right answers on questions that make you use the idea: reasoning and problem-solving (skill 2) and questions from your files with no skill tag.' },
  { id: 'evidence', label: 'Experimental evidence', short: 'Evidence', emoji: '🔬', tint: 'bg-tint-3', how: 'Right answers on research-design and data/graph questions (skills 3 and 4), and logged questions you marked experimental or data.' },
  { id: 'explain', label: 'Explaining it', short: 'Explain', emoji: '🗣️', tint: 'bg-tint-4', how: 'Explain it back checks the AI rated "Mostly there" or "Complete". Matched to a concept by the topic name you typed, so it is the AI\'s judgment, not a test score.' },
  { id: 'speed', label: 'Speed', short: 'Speed', emoji: '⏱️', tint: 'bg-tint-5', how: 'Answers finished within exam pace (about 97 seconds per question, the science-section pace).' },
  { id: 'confidence', label: 'Confidence', short: 'Sure', emoji: '💪', tint: 'bg-tint-6', how: 'Of your right answers, how many you marked Completely or Mostly confident. Low means you get it right but it doesn\'t feel solid yet.' },
  { id: 'retention', label: 'Retention', short: 'Retain', emoji: '🗓️', tint: 'bg-tint-10', how: 'Card reviews 7+ days after the last one that you remembered, and questions you got right when you met them again 7+ days later.' },
  { id: 'pressure', label: 'Under pressure', short: 'Timed', emoji: '🔥', tint: 'bg-tint-12', how: 'Right answers in timed tests (answers that were all saved at the end of a timed set).' },
  { id: 'unfamiliar', label: 'Unfamiliar material', short: 'New', emoji: '🧭', tint: 'bg-tint-7', how: 'Right answers the first time you ever saw a question. Redos are left out.' },
  { id: 'connections', label: 'Connections', short: 'Links', emoji: '🕸️', tint: 'bg-tint-8', how: 'Right answers on questions tagged with this concept and a different AAMC category, so they make you link ideas.' },
]

export const DIMENSION_INFO = Object.fromEntries(DIMENSIONS.map((d) => [d.id, d])) as Record<Dimension, DimensionInfo>

/** The four columns of the main table; the rest are in each concept's detail. */
export const MAIN_DIMENSIONS: Dimension[] = ['recall', 'application', 'retention', 'evidence']

/** A percentage is shown only from this many observations. */
export const MIN_EVIDENCE = 5
/** A gap between two dimensions is called clear only with this many on each side and non-overlapping ranges. */
export const MIN_CLEAR = 10
/** A gap of at least this much (with MIN_EVIDENCE on each side) is shown as possible. */
export const POSSIBLE_GAP = 0.2
/** Days between two meetings for a hit to count as retention. */
export const RETENTION_DAYS = 7

export type Source = 'practice' | 'logged' | 'card' | 'explain' | 'game'

/** One thing you did that says something about one dimension of one or more concepts. */
export interface Observation {
  dim: Dimension
  hit: boolean
  codes: string[]
  at: string
  source: Source
  /** What it came from (one answer can say something about several dimensions). */
  ref: string
}

export interface ExplainCheck {
  topic: string
  rating: number
  at: string
}

export interface BrainInput {
  answered: PracticeQuestion[]
  attempts: QuestionAttempt[]
  topics: Topic[]
  cards: Flashcard[]
  reviews: FlashcardReview[]
  explains: ExplainCheck[]
  /** Quick Recall: the latest answer to each fact. */
  facts?: { id: string; code: string; right: boolean; at: string }[]
}

export const categoryOf = (code: string) => code.split('.')[0]
const DAY = 86400000
const ms = (iso: string) => new Date(iso).getTime()
const VALID_CATEGORIES = new Set(CONTENT_CATEGORIES.map((c) => c.code))
const VALID_SUBTOPICS = new Set(Object.values(OUTLINE_TOPICS).flat().map((t) => t.code))

/** Keeps only science codes MCAT OS knows (CARS skills and typos are dropped). */
export function cleanCodes(codes: (string | null | undefined)[]): string[] {
  return [...new Set(codes.filter((c): c is string => !!c && (VALID_SUBTOPICS.has(c) || VALID_CATEGORIES.has(c))))]
}

function topicCodes(topics: Topic[]): Map<string, string[]> {
  return new Map(topics.map((t) => [t.id, cleanCodes([t.outline_code, ...(t.category_codes ?? [])])]))
}

// ---------------------------------------------------------------------------
// Explain it back: read the saved checks from the tutor chat.

/**
 * Explain it back saves a question item ("🗣️ Explain it back: <topic>") and then
 * an answer item whose data holds the AI's recall check. Pairs them in order.
 */
export function explainChecks(items: Pick<NotebookItem, 'kind' | 'body' | 'data' | 'created_at'>[]): ExplainCheck[] {
  const sorted = [...items].sort((a, b) => a.created_at.localeCompare(b.created_at))
  const out: ExplainCheck[] = []
  let topic: string | null = null
  for (const it of sorted) {
    if (it.kind === 'question') {
      const m = /^🗣️ Explain it back: (.+)$/mu.exec(it.body.split('\n')[0] ?? '')
      topic = m ? m[1].trim() : null
      continue
    }
    if (it.kind === 'answer' && topic) {
      const recall = (it.data as { recall?: RecallCheck } | null)?.recall
      if (recall && typeof recall.rating === 'number') out.push({ topic, rating: recall.rating, at: it.created_at })
      topic = null
    }
  }
  return out
}

const STOP = new Set(['and', 'the', 'of', 'in', 'on', 'for', 'with', 'to', 'a', 'an', 'vs', 'versus', 'how', 'what', 'its', 'their', 'between', 'role', 'basic', 'general', 'concept', 'concepts', 'other'])
const tokens = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOP.has(w))
    .map((w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w))

const SUBTOPIC_WORDS = Object.values(OUTLINE_TOPICS)
  .flat()
  .map((t) => ({ code: t.code, name: new Set(tokens(t.name)), all: new Set(tokens([t.name, ...t.items].join(' '))) }))

/**
 * The Content Map subtopics a typed topic name points to: every word you typed
 * appears in the subtopic's name or bullet points. Too many matches (3+) means
 * it is too vague to place, so nothing is returned.
 */
export function matchConcepts(text: string): string[] {
  const words = [...new Set(tokens(text))]
  if (!words.length) return []
  const hits = SUBTOPIC_WORDS.filter((s) => words.every((w) => s.all.has(w)))
  if (hits.length <= 2) return hits.map((h) => h.code)
  const byName = hits.filter((s) => words.every((w) => s.name.has(w)))
  return byName.length && byName.length <= 2 ? byName.map((h) => h.code) : []
}

// ---------------------------------------------------------------------------
// Observations.

/** Science pace; CARS codes are not concepts here, so every concept uses it. */
const PACE = SCIENCE_SECONDS_PER_QUESTION

/** Every observation in your data, each tagged with the concepts it is about. */
export function observations(input: BrainInput): Observation[] {
  const out: Observation[] = []
  const tc = topicCodes(input.topics)
  let ref = ''
  const push = (dim: Dimension, hit: boolean, codes: string[], at: string, source: Source) => {
    if (codes.length) out.push({ dim, hit, codes, at, source, ref })
  }

  // Practice set answers.
  const answered = input.answered.filter((q) => q.answered_at && q.is_correct != null).sort((a, b) => a.answered_at!.localeCompare(b.answered_at!))
  const timed = timedSetIds(answered)
  const lastSeen = new Map<string, number>()
  for (const q of answered) {
    const codes = cleanCodes(q.category_codes)
    if (!codes.length) continue
    const at = q.answered_at!
    ref = `q:${q.id}`
    const right = q.is_correct === true
    if (q.skill === 1) push('recall', right, codes, at, 'practice')
    else if (q.skill === 3 || q.skill === 4) push('evidence', right, codes, at, 'practice')
    else push('application', right, codes, at, 'practice')
    if (q.time_seconds && q.time_seconds > 0) push('speed', q.time_seconds <= PACE, codes, at, 'practice')
    if (right && q.confidence) push('confidence', isConfident(q.confidence), codes, at, 'practice')
    if (timed.has(q.set_id)) push('pressure', right, codes, at, 'practice')
    const key = questionKey(q)
    const prev = lastSeen.get(key)
    if (prev == null) push('unfamiliar', right, codes, at, 'practice')
    else if (ms(at) - prev >= RETENTION_DAYS * DAY) push('retention', right, codes, at, 'practice')
    lastSeen.set(key, ms(at))
    if (new Set(codes.map(categoryOf)).size > 1) push('connections', right, codes, at, 'practice')
  }

  // Logged attempts (Question Log, Content Map), leaving out the ones a practice set already saved.
  const fromSets = new Set(input.answered.map((q) => q.attempt_id).filter(Boolean))
  for (const a of input.attempts) {
    if (fromSets.has(a.id)) continue
    const codes = cleanCodes([a.category_code, ...(a.topic_id ? (tc.get(a.topic_id) ?? []) : [])])
    if (!codes.length) continue
    const at = a.attempted_at
    ref = `a:${a.id}`
    if (a.question_type === 'experimental' || a.question_type === 'data') push('evidence', a.is_correct, codes, at, 'logged')
    else if (isLearnRecall(a.source)) push('recall', a.is_correct, codes, at, 'logged')
    else push('application', a.is_correct, codes, at, 'logged')
    if (a.time_seconds && a.time_seconds > 0) push('speed', a.time_seconds <= PACE, codes, at, 'logged')
    if (a.is_correct && a.confidence) push('confidence', isConfident(a.confidence), codes, at, 'logged')
  }

  // Flashcard reviews: recall, and retention when the gap was a week or more.
  const cardCodes = new Map(input.cards.map((c) => [c.id, cleanCodes([c.category_code, ...(c.topic_id ? (tc.get(c.topic_id) ?? []) : [])])]))
  for (const [i, r] of input.reviews.entries()) {
    ref = `r:${r.id ?? i}`
    const codes = cardCodes.get(r.card_id) ?? []
    if (!codes.length || r.state === 0) continue
    const remembered = r.rating > 1
    push('recall', remembered, codes, r.review, 'card')
    if (r.state === 2 && r.elapsed_days >= RETENTION_DAYS) push('retention', remembered, codes, r.review, 'card')
  }

  // Explain it back.
  for (const [i, e] of input.explains.entries()) {
    ref = `e:${i}`
    push('explain', e.rating >= 3, matchConcepts(e.topic), e.at, 'explain')
  }

  // Quick Recall: one observation per fact, so replaying can't pile up evidence.
  for (const f of input.facts ?? []) {
    ref = `f:${f.id}`
    push('recall', f.right, cleanCodes([f.code]), f.at, 'game')
  }

  return out
}

// ---------------------------------------------------------------------------
// Profiles.

export interface ConceptProfile {
  code: string
  name: string
  dims: Record<Dimension, Proportion>
  /** Distinct things you did (answers, reviews, checks) behind this concept. */
  total: number
  /** Most recent observation (ISO), or null. */
  lastAt: string | null
  /** How many of those things came from each source. */
  sources: Record<Source, number>
  /** Other categories that appeared on the same questions. */
  linked: string[]
}

function emptyDims(): Record<Dimension, { k: number; n: number }> {
  return Object.fromEntries(DIMENSIONS.map((d) => [d.id, { k: 0, n: 0 }])) as Record<Dimension, { k: number; n: number }>
}

function profileOf(code: string, name: string, list: Observation[]): ConceptProfile {
  const counts = emptyDims()
  const sources: Record<Source, number> = { practice: 0, logged: 0, card: 0, explain: 0, game: 0 }
  const linked = new Set<string>()
  const refs = new Set<string>()
  let lastAt: string | null = null
  for (const o of list) {
    counts[o.dim].n++
    if (o.hit) counts[o.dim].k++
    if (!refs.has(o.ref)) sources[o.source]++
    refs.add(o.ref)
    if (!lastAt || o.at > lastAt) lastAt = o.at
    for (const c of o.codes) if (categoryOf(c) !== categoryOf(code)) linked.add(categoryOf(c))
  }
  const dims = Object.fromEntries(DIMENSIONS.map((d) => [d.id, proportion(counts[d.id].k, counts[d.id].n)])) as Record<Dimension, Proportion>
  return { code, name, dims, total: refs.size, lastAt, sources, linked: [...linked].sort() }
}

export interface CategoryProfile extends ConceptProfile {
  subtopics: ConceptProfile[]
}

/** Profiles for every AAMC science category, each with the subtopics that have their own evidence. */
export function brainProfiles(obs: Observation[]): CategoryProfile[] {
  const byCategory = new Map<string, Observation[]>()
  const bySubtopic = new Map<string, Observation[]>()
  for (const o of obs) {
    for (const cat of new Set(o.codes.map(categoryOf))) byCategory.set(cat, [...(byCategory.get(cat) ?? []), o])
    for (const c of o.codes) if (c.includes('.')) bySubtopic.set(c, [...(bySubtopic.get(c) ?? []), o])
  }
  return CONTENT_CATEGORIES.map((cat) => {
    const subs = (OUTLINE_TOPICS[cat.code] ?? []).filter((t) => bySubtopic.has(t.code)).map((t) => profileOf(t.code, t.name, bySubtopic.get(t.code)!))
    return { ...profileOf(cat.code, categoryTitle(cat.code), byCategory.get(cat.code) ?? []), subtopics: subs }
  })
}

// ---------------------------------------------------------------------------
// Subjects: one dashboard per discipline, as the AAMC outline tags them.

export const DISCIPLINES: { id: Discipline; name: string; emoji: string }[] = [
  { id: 'BC', name: 'Biochemistry', emoji: '🧪' },
  { id: 'BIO', name: 'Biology', emoji: '🧬' },
  { id: 'GC', name: 'General Chemistry', emoji: '⚗️' },
  { id: 'OC', name: 'Organic Chemistry', emoji: '🧫' },
  { id: 'PHY', name: 'Physics', emoji: '🧲' },
  { id: 'PSY', name: 'Psychology', emoji: '🧠' },
  { id: 'SOC', name: 'Sociology', emoji: '👥' },
]

/** Categories with at least one subtopic the outline tags with this discipline. */
export function categoriesOf(d: Discipline): string[] {
  return CONTENT_CATEGORIES.filter((c) => (OUTLINE_TOPICS[c.code] ?? []).some((t) => t.disciplines.includes(d))).map((c) => c.code)
}

export function subtopicInDiscipline(code: string, d: Discipline): boolean {
  return (OUTLINE_TOPICS[categoryOf(code)] ?? []).some((t) => t.code === code && t.disciplines.includes(d))
}

// ---------------------------------------------------------------------------
// Diagnosis: where a concept is strong in one way and weak in another.

export type Strength = 'clear' | 'possible'

export interface Finding {
  code: string
  name: string
  strength: Strength
  /** The weak dimension, which decides the next assignment. */
  weak: Dimension
  weakP: Proportion
  /** The strong dimension it is compared with, or null for "low on its own". */
  strong: Dimension | null
  strongP: Proportion | null
  text: string
}

const shown = (p: Proportion) => p.n >= MIN_EVIDENCE && p.rate != null

const PAIR_TEXT: Partial<Record<Dimension, Partial<Record<Dimension, string>>>> = {
  recall: {
    application: 'You know the facts but miss when you have to use them.',
    evidence: 'You know the facts but struggle with experiments and graphs about them.',
    retention: 'You remember it right after studying, but it fades after a week.',
    explain: 'You recognise the facts but can\'t yet explain how they fit together.',
  },
  application: {
    evidence: 'You can use the idea in plain questions, but experimental passages and graphs trip you up.',
    pressure: 'You do well untimed, but less well under the clock.',
    unfamiliar: 'Redos go well, but brand-new questions go less well, so some of it may be memory of the question.',
    connections: 'Fine on its own, weaker when a question mixes it with another area.',
    speed: 'You get it right but slowly.',
  },
}

function pairText(strong: Dimension, weak: Dimension): string {
  return PAIR_TEXT[strong]?.[weak] ?? `${DIMENSION_INFO[strong].label} is ahead of ${DIMENSION_INFO[weak].label.toLowerCase()}.`
}

/** The biggest gap inside one concept, if the evidence supports one. */
export function diagnose(p: ConceptProfile): Finding | null {
  const ready = DIMENSIONS.map((d) => d.id).filter((d) => shown(p.dims[d]))
  let best: Finding | null = null
  let bestGap = 0
  for (const s of ready) {
    for (const w of ready) {
      if (s === w) continue
      const sp = p.dims[s]
      const wp = p.dims[w]
      const gap = sp.rate! - wp.rate!
      if (gap <= 0) continue
      const strength: Strength | null = compare(sp, wp, MIN_CLEAR) === 'lower' ? 'clear' : gap >= POSSIBLE_GAP ? 'possible' : null
      if (!strength) continue
      const score = gap + (strength === 'clear' ? 1 : 0)
      if (score > bestGap) {
        bestGap = score
        best = { code: p.code, name: p.name, strength, weak: w, weakP: wp, strong: s, strongP: sp, text: pairText(s, w) }
      }
    }
  }
  if (best) return best
  // Nothing to compare with: a dimension that is clearly low on its own (likely range all under 60%).
  const low = ready.filter((d) => p.dims[d].n >= MIN_CLEAR && p.dims[d].high! < 0.6).sort((a, b) => p.dims[a].rate! - p.dims[b].rate!)[0]
  if (low) return { code: p.code, name: p.name, strength: 'clear', weak: low, weakP: p.dims[low], strong: null, strongP: null, text: `${DIMENSION_INFO[low].label} is low here.` }
  return null
}

/** Findings for every concept (subtopics first when they have their own), most solid first. */
export function findings(profiles: CategoryProfile[]): Finding[] {
  const out: Finding[] = []
  for (const cat of profiles) {
    const subs = cat.subtopics.map(diagnose).filter((f): f is Finding => !!f)
    out.push(...subs)
    const own = diagnose(cat)
    if (own && !subs.some((f) => f.weak === own.weak)) out.push(own)
  }
  const gap = (f: Finding) => (f.strongP ? f.strongP.rate! - f.weakP.rate! : 1 - f.weakP.rate!)
  return out.sort((a, b) => (a.strength === b.strength ? gap(b) - gap(a) : a.strength === 'clear' ? -1 : 1))
}

// ---------------------------------------------------------------------------
// Next assignment: what to do about each finding.

export interface Assignment {
  finding: Finding
  title: string
  why: string
  link: { to: string; label: string }
  task: NewStudyTask & { scheduled_date: string }
}

const ASSIGN: Record<Dimension, { what: string; type: NewStudyTask['task_type']; minutes: number; link: (code: string) => { to: string; label: string } }> = {
  recall: { what: 'Quick Recall rounds, then blank-page recall', type: 'flashcards', minutes: 20, link: (c) => ({ to: `/quick-recall?pick=${c.includes('.') ? c : (OUTLINE_TOPICS[c] ?? []).map((t) => t.code).join(',')}`, label: 'Quick Recall' }) },
  application: { what: '10 practice questions', type: 'practice_questions', minutes: 25, link: (c) => (c.includes('.') ? { to: `/content-map/${c}`, label: 'Practice this topic' } : { to: '/mixed', label: 'Mixed Practice' }) },
  evidence: { what: 'An experiment passage and a data drill', type: 'practice_questions', minutes: 30, link: () => ({ to: '/experiments', label: 'Experiment Passages' }) },
  explain: { what: 'Explain it back from memory', type: 'content_review', minutes: 15, link: () => ({ to: '/tutor?mode=recall', label: 'Explain it back' }) },
  speed: { what: 'A timing drill', type: 'practice_questions', minutes: 20, link: () => ({ to: '/drills', label: 'Timing Drills' }) },
  confidence: { what: 'A confidence check on these questions', type: 'practice_questions', minutes: 15, link: () => ({ to: '/calibration', label: 'Confidence Calibration' }) },
  retention: { what: 'A spaced review (cards + 5 old questions)', type: 'flashcards', minutes: 20, link: () => ({ to: '/flashcards', label: 'Flashcards' }) },
  pressure: { what: 'A short timed set', type: 'practice_questions', minutes: 25, link: () => ({ to: '/practice', label: 'Practice Sets' }) },
  unfamiliar: { what: 'Variations of questions you got right', type: 'practice_questions', minutes: 20, link: () => ({ to: '/training', label: 'Question Training' }) },
  connections: { what: 'A mixed set that links it with other areas', type: 'practice_questions', minutes: 25, link: () => ({ to: '/mixed', label: 'Mixed Practice' }) },
}

const pct = (x: number | null) => (x == null ? '—' : `${Math.round(x * 100)}%`)

/** The numbers behind a finding, e.g. "Recall 90% (20) vs application 50% (12)." */
export function findingWhy(f: Finding): string {
  return f.strong
    ? `${DIMENSION_INFO[f.strong].label} ${pct(f.strongP!.rate)} (${f.strongP!.n}) vs ${DIMENSION_INFO[f.weak].label.toLowerCase()} ${pct(f.weakP.rate)} (${f.weakP.n}).`
    : `${DIMENSION_INFO[f.weak].label} ${pct(f.weakP.rate)} from ${f.weakP.n} observations.`
}

/** Suggested minutes for the assignment that fixes a weak dimension. */
export const assignmentMinutes = (d: Dimension) => ASSIGN[d].minutes

export function assignmentFor(f: Finding, today: string): Assignment {
  const a = ASSIGN[f.weak]
  const label = `${f.code} ${f.name}`
  const why = findingWhy(f)
  return {
    finding: f,
    title: `${a.what} on ${label}`,
    why,
    link: a.link(f.code),
    task: {
      title: `Brain model: ${a.what.toLowerCase()} on ${label}`.slice(0, 200),
      task_type: a.type,
      priority: f.strength === 'clear' ? 'high' : 'medium',
      scheduled_date: today,
      estimated_minutes: a.minutes,
      notes: `From your brain model: ${f.text} ${why}`.slice(0, 2000),
    },
  }
}

/** Up to `max` assignments, one per concept, from the most solid findings. */
export function nextAssignments(list: Finding[], today: string, max = 3): Assignment[] {
  const seen = new Set<string>()
  const out: Assignment[] = []
  for (const f of list) {
    const cat = categoryOf(f.code)
    if (seen.has(cat)) continue
    seen.add(cat)
    out.push(assignmentFor(f, today))
    if (out.length >= max) break
  }
  return out
}
