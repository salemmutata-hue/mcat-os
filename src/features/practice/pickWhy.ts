/**
 * "Why did I pick that?": before the answer shows, you mark the two choices you
 * were between, what decided it and (CARS) the passage line that supports it.
 * It is kept as plain text in `question_attempts.my_reasoning`, so no new column
 * is needed; `parsePickWhy` reads it back. Why the wrong answer looked convincing
 * goes in `what_confused`.
 */
export interface PickWhy {
  /** Option indexes (0–3) you were torn between, at most two. */
  between: number[]
  decided: string
  /** CARS: the passage line that supports your choice. */
  line: string
}

const LETTERS = ['A', 'B', 'C', 'D']
const HEAD = 'Torn between'

export const emptyPick = (): PickWhy => ({ between: [], decided: '', line: '' })

/** Tap a choice: adds it, or removes it if already marked. A third tap replaces the older one. */
export function toggleBetween(between: number[], i: number): number[] {
  if (between.includes(i)) return between.filter((x) => x !== i)
  return [...between, i].slice(-2).sort((a, b) => a - b)
}

export function hasPick(p: PickWhy): boolean {
  return p.between.length > 0 || Boolean(p.decided.trim()) || Boolean(p.line.trim())
}

/** The text saved on the attempt. Empty when nothing was filled in. */
export function formatPickWhy(p: PickWhy): string {
  if (!hasPick(p)) return ''
  const lines = [`${HEAD}: ${p.between.length ? p.between.map((i) => LETTERS[i]).join(' and ') : '(not marked)'}`]
  if (p.decided.trim()) lines.push(`What decided it: ${p.decided.trim()}`)
  if (p.line.trim()) lines.push(`Line in the passage: “${p.line.trim().replace(/[“”]/g, '"')}”`)
  return lines.join('\n').slice(0, 10000)
}

/** Reads a saved pick back; null when the text wasn't written by `formatPickWhy`. */
export function parsePickWhy(text: string | null | undefined): PickWhy | null {
  if (!text?.startsWith(`${HEAD}: `)) return null
  const [first, ...rest] = text.split('\n')
  const between = [...first.slice(HEAD.length + 2).matchAll(/\b([A-D])\b/g)].map((m) => LETTERS.indexOf(m[1]))
  let decided = ''
  let line = ''
  for (const l of rest) {
    if (l.startsWith('What decided it: ')) decided = l.slice(17)
    else if (l.startsWith('Line in the passage: ')) line = l.slice(21).replace(/^“|”$/g, '')
    else if (decided) decided += `\n${l}`
  }
  return { between, decided, line }
}

export type PickOutcome = 'right' | 'runner-up' | 'outside' | 'unmarked'

/** What the pick says about a miss: was the right answer the other choice you were weighing? */
export function pickOutcome(p: PickWhy, selected: number | null, answer: number): PickOutcome {
  if (selected === answer) return 'right'
  if (!p.between.length) return 'unmarked'
  return p.between.includes(answer) ? 'runner-up' : 'outside'
}

export function outcomeLine(o: PickOutcome, answer: number): string {
  if (o === 'right') return 'Your deciding reason held up.'
  if (o === 'runner-up') return `The right answer (${LETTERS[answer]}) was the other choice you were weighing. Look at what tipped you away from it.`
  if (o === 'outside') return `The right answer (${LETTERS[answer]}) wasn't one of your two. Something earlier ruled it out too soon.`
  return ''
}

/** Across your misses with a pick: how often the right answer was your runner-up vs not in your two. */
export function pickPattern(attempts: { my_reasoning: string | null; is_correct: boolean; selected_answer: string | null; correct_answer: string | null }[]) {
  let runnerUp = 0
  let outside = 0
  let right = 0
  for (const a of attempts) {
    const p = parsePickWhy(a.my_reasoning)
    if (!p || !p.between.length) continue
    if (a.is_correct) {
      right++
      continue
    }
    const ans = LETTERS.indexOf(a.correct_answer ?? '')
    if (ans < 0) continue
    if (p.between.includes(ans)) runnerUp++
    else outside++
  }
  return { runnerUp, outside, right }
}
