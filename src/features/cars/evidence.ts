import type { TrainingEntry } from '@/data/types'

/**
 * Evidence mode: before you submit a CARS answer you mark the passage lines
 * that support it. In review those lines are compared with the lines the
 * explanation and the correct answer point to. The comparison works on shared
 * words (no AI), so it is shown as a best guess for you to judge.
 */

const KEY = 'mcat-os:evidence-mode'
export const evidenceModeOn = () => {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}
export const setEvidenceMode = (on: boolean) => {
  try {
    localStorage.setItem(KEY, on ? '1' : '0')
  } catch {
    /* private mode: the toggle just won't stick */
  }
}

/** At most this many marked lines per question, each up to 600 characters. */
export const MAX_EVIDENCE = 6
export const MAX_EVIDENCE_CHARS = 600

/** Adds a selected stretch of passage text as evidence (trimmed, no duplicates, no pieces of one you already have). */
export function addEvidence(list: string[], text: string): string[] {
  const t = text.replace(/\s+/g, ' ').trim().slice(0, MAX_EVIDENCE_CHARS)
  if (t.length < 3 || list.length >= MAX_EVIDENCE) return list
  if (list.some((x) => x.includes(t))) return list
  return [...list.filter((x) => !t.includes(x)), t]
}

const STOP = new Set('a about above after again against all also am an and any are as at be because been before being below between both but by can could did do does doing down during each either few for from further had has have having he her here hers herself him himself his how however i if in into is it its itself just less like may me might more most much must my myself neither no nor not now of off on once one only or other our ours ourselves out over own passage author authors same she should since so some such than that the their theirs them themselves then there these they this those though through thus to too under until up upon us very was we were what when where whether which while who whom why will with within would yet you your yours answer choice correct incorrect question because passage states suggests argues claims'.split(' '))

/** Content words, cut to their first 6 letters so "argues" and "argued" match. */
export function contentWords(text: string): Set<string> {
  const out = new Set<string>()
  for (const w of text.toLowerCase().match(/[a-z][a-z'-]+/g) ?? []) {
    const clean = w.replace(/'s$/, '').replace(/[-']/g, '')
    if (clean.length < 3 || STOP.has(clean)) continue
    out.add(clean.slice(0, 6))
  }
  return out
}

/** The passage cut into sentences, with where each one starts. */
export function sentences(passage: string): { text: string; start: number }[] {
  const out: { text: string; start: number }[] = []
  const re = /[^.!?\n]+(?:[.!?]+["”’)]*|\n|$)/g
  for (let m = re.exec(passage); m; m = re.exec(passage)) {
    if (!m[0]) {
      re.lastIndex++
      continue
    }
    const raw = m[0]
    const lead = raw.length - raw.trimStart().length
    const text = raw.trim()
    if (text.length > 1) out.push({ text, start: m.index + lead })
  }
  return out
}

/** Text in quotation marks in the explanation that also appears in the passage. */
function quotes(explanation: string, passage: string): string[] {
  const flat = passage.replace(/\s+/g, ' ').toLowerCase()
  return [...explanation.matchAll(/["“]([^"”]{12,300})["”]/g)].map((m) => m[1].replace(/\s+/g, ' ').trim()).filter((q) => flat.includes(q.toLowerCase()))
}

export interface EvidenceReview {
  /** Passage sentences the explanation and correct answer point to (by quotes or shared words), best first. */
  support: string[]
  /** For each of your marked lines: whether it falls in one of the support sentences. */
  yours: { text: string; inSupport: boolean }[]
  /** matched: every marked line is a support line; partly: some are; elsewhere: none are; unknown: the explanation says too little to tell. */
  verdict: 'matched' | 'partly' | 'elsewhere' | 'unknown'
  /** Words your evidence shares with the correct answer, and with the answer you picked (when it was wrong). */
  sharedWithAnswer: string[]
  sharedWithPick: string[]
}

const flat = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase()

/**
 * Finds the passage sentences the explanation leans on and compares your
 * evidence with them. A sentence counts as support when the explanation quotes
 * it, or when it shares at least 3 content words with the explanation plus the
 * correct answer and is among the 3 closest matches.
 */
export function reviewEvidence(input: { passage: string; explanation: string; correct: string; picked?: string | null; evidence: string[] }): EvidenceReview {
  const { passage, explanation, correct, picked, evidence } = input
  const list = sentences(passage)
  const quoted = quotes(explanation, passage).map(flat)
  const key = contentWords(`${explanation} ${correct}`)
  const scored = list.map((s) => {
    const words = contentWords(s.text)
    let shared = 0
    for (const w of words) if (key.has(w)) shared++
    const isQuoted = quoted.some((q) => flat(s.text).includes(q) || q.includes(flat(s.text)))
    return { text: s.text, shared, isQuoted }
  })
  const byQuote = scored.filter((s) => s.isQuoted)
  const byWords = scored.filter((s) => !s.isQuoted && s.shared >= 3).sort((a, b) => b.shared - a.shared).slice(0, Math.max(0, 3 - byQuote.length))
  const support = [...byQuote, ...byWords].map((s) => s.text)
  const tooThin = contentWords(explanation).size < 5
  const yours = evidence.map((text) => {
    const t = flat(text)
    return { text, inSupport: support.some((s) => flat(s).includes(t) || t.includes(flat(s)) || overlapShare(t, flat(s)) >= 0.6) }
  })
  const hits = yours.filter((y) => y.inSupport).length
  const verdict: EvidenceReview['verdict'] = !support.length || tooThin ? 'unknown' : hits === yours.length && hits > 0 ? 'matched' : hits > 0 ? 'partly' : 'elsewhere'
  const ev = contentWords(evidence.join(' '))
  const sharedWith = (text: string | null | undefined) => (text ? [...contentWords(text)].filter((w) => ev.has(w)) : [])
  return { support, yours, verdict, sharedWithAnswer: sharedWith(correct), sharedWithPick: picked && flat(picked) !== flat(correct) ? sharedWith(picked) : [] }
}

/** Share of the words in `a` that are in `b` (for evidence that spans part of a sentence). */
function overlapShare(a: string, b: string): number {
  const wa = contentWords(a)
  if (!wa.size) return 0
  const wb = contentWords(b)
  let n = 0
  for (const w of wa) if (wb.has(w)) n++
  return n / wa.size
}

export const VERDICT_LABEL: Record<EvidenceReview['verdict'], { emoji: string; label: string; meaning: string; tint: string }> = {
  matched: { emoji: '🎯', label: 'Your evidence matches', meaning: 'The lines you marked are the ones the explanation leans on.', tint: 'bg-tint-5-soft text-tint-5' },
  partly: { emoji: '🧩', label: 'Partly the same lines', meaning: 'Some of your lines are the ones the explanation uses; others are not.', tint: 'bg-tint-2-soft text-tint-2' },
  elsewhere: { emoji: '🧭', label: 'Different lines', meaning: 'The explanation leans on other parts of the passage than the ones you marked.', tint: 'bg-tint-4-soft text-tint-4' },
  unknown: { emoji: '❔', label: 'Can’t compare', meaning: 'The explanation does not point clearly to lines in the passage. Judge your evidence yourself.', tint: 'bg-surface-2 text-muted' },
}

/** What is saved for one answered question in Evidence mode. */
export interface EvidenceData {
  evidence: string[]
  selected: number
  answer: number
  verdict: EvidenceReview['verdict']
  code: string | null
}

export function evidenceEntries(entries: TrainingEntry[]): (EvidenceData & { at: string })[] {
  return entries
    .filter((e) => e.kind === 'evidence')
    .map((e) => {
      const d = e.data as Partial<EvidenceData>
      if (!Array.isArray(d.evidence) || typeof d.selected !== 'number' || typeof d.answer !== 'number') return null
      const verdict = d.verdict && d.verdict in VERDICT_LABEL ? d.verdict : 'unknown'
      return { evidence: d.evidence.filter((x): x is string => typeof x === 'string'), selected: d.selected, answer: d.answer, verdict, code: d.code ?? null, at: e.created_at }
    })
    .filter((x): x is EvidenceData & { at: string } => x !== null)
}

export interface EvidenceStats {
  questions: number
  /** Per verdict: how many questions and how many of them you got right. */
  byVerdict: { verdict: EvidenceReview['verdict']; n: number; correct: number }[]
  /** Average number of lines you marked. */
  linesPerQuestion: number | null
}

export function evidenceStats(entries: TrainingEntry[]): EvidenceStats {
  const list = evidenceEntries(entries)
  return {
    questions: list.length,
    byVerdict: (['matched', 'partly', 'elsewhere', 'unknown'] as const).map((verdict) => {
      const l = list.filter((x) => x.verdict === verdict)
      return { verdict, n: l.length, correct: l.filter((x) => x.selected === x.answer).length }
    }),
    linesPerQuestion: list.length ? Math.round((list.reduce((n, x) => n + x.evidence.length, 0) / list.length) * 10) / 10 : null,
  }
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Cuts text into pieces marked by any of several layers of marks (e.g. your
 * evidence and the support lines). Matching ignores differences in spaces and
 * line breaks, since selected text comes back with spaces normalised.
 * Each piece lists the layers that cover it.
 */
export function layeredSegments(text: string, layers: string[][]): { text: string; layers: number[] }[] {
  const cover: number[] = new Array(text.length).fill(0)
  layers.forEach((marks, li) => {
    for (const m of marks) {
      const t = m.trim()
      if (!t) continue
      const re = new RegExp(t.split(/\s+/).map(escape).join('\\s+'), 'g')
      for (let x = re.exec(text); x; x = re.exec(text)) {
        if (!x[0]) {
          re.lastIndex++
          continue
        }
        for (let i = x.index; i < x.index + x[0].length; i++) cover[i] |= 1 << li
      }
    }
  })
  const out: { text: string; layers: number[] }[] = []
  let start = 0
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || cover[i] !== cover[start]) {
      const bits = cover[start]
      out.push({ text: text.slice(start, i), layers: layers.map((_, li) => li).filter((li) => bits & (1 << li)) })
      start = i
    }
  }
  return out.length ? out : [{ text, layers: [] }]
}
