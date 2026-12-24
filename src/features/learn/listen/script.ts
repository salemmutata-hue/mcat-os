import { shuffledOrder } from '../QuestionCard'
import type { Lesson, Slide } from '../types'
import { speakable } from './speakable'

/**
 * A lesson as something to listen to: lines read out one after another, with
 * silences where you answer out loud. Made from the same slides as the screen
 * version, so every lesson has one and nothing is written twice.
 */
export interface Line {
  /** Shown on screen, in lesson markup. */
  text: string
  /** Read out loud. */
  say: string
  /** Silence after the line, to answer in: a full one for questions, a short one for quick rounds. */
  wait?: 'long' | 'short'
  /** The question to show during the silence, when the line itself only says "your turn". */
  ask?: string
  /** Index of the part it belongs to. */
  part: number
}

export interface Part {
  title: string
  emoji: string
  /** The slide it came from; -1 for the opening and the ending. */
  slide: number
}

export interface Script {
  parts: Part[]
  lines: Line[]
  /** Slides that only work on screen: drawings to try, and questions about a picture. */
  onScreen: number
}

const EMOJI: Record<Slide['kind'], string> = { story: '📖', teach: '🎓', animate: '🎬', explore: '🖐️', mnemonic: '🧠', bubbles: '🫧', match: '🔗', check: '✋' }

/** The same order every time for the same question, so stopping and resuming doesn't move the choices. */
function seeded(id: string): () => number {
  let h = 2166136261
  for (const c of id) h = Math.imul(h ^ c.codePointAt(0)!, 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

const endsWell = (s: string) => /[.?!:]$/.test(s.replace(/\*+$/, ''))
const list = (xs: string[]) => xs.map((x) => (endsWell(x) ? x : `${x}.`)).join(' ')

export function lessonScript(lesson: Lesson): Script {
  const parts: Part[] = []
  const lines: Line[] = []
  let onScreen = 0
  const part = (title: string, emoji: string, slide: number) => parts.push({ title, emoji, slide })
  const add = (text: string, wait?: Line['wait'], ask?: string) => {
    const spoken = speakable(text)
    if (spoken) lines.push({ text, say: spoken, part: parts.length - 1, ...(wait ? { wait } : {}), ...(ask ? { ask } : {}) })
  }

  part(lesson.title, lesson.emoji, -1)
  add(lesson.title)
  add(lesson.blurb)

  lesson.slides.forEach((s, i) => {
    if (s.kind === 'explore') {
      onScreen++
      return
    }
    if (s.kind === 'check') {
      const q = s.question
      if (q.visual) {
        onScreen++
        return
      }
      part('Quick check', EMOJI.check, i)
      add(`Question. ${q.prompt}`)
      const order = shuffledOrder(q.options.length, seeded(q.id))
      order.forEach((o, k) => add(`${'ABCD'[k]}: ${q.options[o]}`))
      add('Say your answer out loud.', 'long', q.prompt)
      const right = order.indexOf(q.answer)
      add(`The answer is ${'ABCD'[right]}: ${q.options[q.answer]}`)
      add(q.why[q.answer])
      return
    }

    part(s.title, EMOJI[s.kind], i)
    add(s.title)
    if (s.kind === 'story') s.text.forEach((t) => add(t))
    if (s.kind === 'teach') {
      s.text.forEach((t) => add(t))
      if (s.remember) add(`Remember: ${s.remember}`)
      if (s.deeper) {
        add(`Going deeper: ${s.deeper.title}`)
        add(s.deeper.text)
      }
    }
    if (s.kind === 'animate') {
      if (s.intro) add(s.intro)
      s.steps.forEach((t) => add(t))
    }
    if (s.kind === 'mnemonic') {
      add(`A memory hook: “${s.phrase}”`)
      s.parts.forEach((p) => add(`${p.cue}: ${p.means}`))
      add('Now say the hook yourself, and what each part stands for.', 'long')
      add(`“${s.phrase}”`)
    }
    if (s.kind === 'bubbles')
      for (const r of s.rounds) {
        add(`Say everything you can think of for this: ${r.target.replace(/^Tap (?:what|everything that|every|the|all)\s+/, '')}`, 'long')
        add(`It could be: ${list(r.hits)}`)
        add(r.lesson)
      }
    if (s.kind === 'match') {
      add('A quick round. You hear one side, you say the other.')
      for (const [a, b] of s.pairs) {
        add(a, 'short')
        add(b)
      }
    }
  })

  part('End of the lesson', '🏁', -1)
  add('That was the lesson.')
  if (onScreen) add(`${onScreen === 1 ? 'One part needs' : `${onScreen} parts need`} the screen. Open the lesson later to try ${onScreen === 1 ? 'it' : 'them'}.`)
  return { parts, lines, onScreen }
}

/** Everyday speed of computer voices, in words a minute at 1×. */
const WPM = 165

/** Rough length in minutes, for the page to say "about". */
export function minutes(s: Script, waitSeconds: number, rate = 1): number {
  const words = s.lines.reduce((n, l) => n + l.say.split(' ').length, 0)
  const waits = s.lines.reduce((n, l) => n + (l.wait ? waitTime(l.wait, waitSeconds) : 0), 0)
  return Math.max(1, Math.round(words / (WPM * rate) + waits / 60))
}

export const waitTime = (w: NonNullable<Line['wait']>, seconds: number) => (w === 'long' ? seconds : Math.max(2, Math.round(seconds / 2)))
