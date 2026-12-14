import type { MapEntry } from '@/features/content-map/contentMap'

/** How you did on one outline point: got it, partly, or missed. */
export type Mark = 'got' | 'partly' | 'missed'

export const RECALL_PREFIX = 'Blank-page recall'

/** A note or drawing saved by a blank-page recall attempt (matched by its title). */
export const isRecallTitle = (title: string) => title.startsWith(`${RECALL_PREFIX} · `)

/** A Mistake Notebook entry logged from a blank-page recall miss. */
export const isRecallMistake = (m: { description: string }) => m.description.startsWith(`${RECALL_PREFIX} (`)

/** Title for a saved attempt; the score sits in the title so the history needs no extra storage. */
export function recallTitle(entry: Pick<MapEntry, 'code' | 'name'>, day: string, score: { got: number; total: number } | null): string {
  const s = score ? ` · ${score.got}/${score.total}` : ''
  return `${RECALL_PREFIX} · ${entry.code} ${entry.name}`.slice(0, 160) + ` · ${day}${s}`
}

/** Past attempts for a subtopic, newest first, read back from note titles. */
export function pastAttempts(notes: { id: string; title: string; created_at: string }[], code: string) {
  const re = new RegExp(`^${RECALL_PREFIX} · ${code.replace('.', '\\.')} .* · (\\d{4}-\\d{2}-\\d{2})(?: · (\\d+)/(\\d+))?$`)
  return notes
    .map((n) => ({ n, m: re.exec(n.title) }))
    .filter((x) => x.m)
    .map(({ n, m }) => ({ id: n.id, day: m![1], got: m![2] ? Number(m![2]) : null, total: m![3] ? Number(m![3]) : null }))
    .sort((a, b) => b.day.localeCompare(a.day))
}

/** Points counted for the score: half credit for "partly". Unmarked points count as missed. */
export function scoreOf(marks: (Mark | undefined)[], total: number): { got: number; total: number; share: number } {
  const got = marks.reduce((a, m) => a + (m === 'got' ? 1 : m === 'partly' ? 0.5 : 0), 0)
  return { got: Math.round(got * 2) / 2, total, share: total ? got / total : 0 }
}

/** The note saved with your attempt: what you wrote, then each point with its mark. */
export function recallBody(entry: Pick<MapEntry, 'code' | 'name' | 'items'>, text: string, marks: (Mark | undefined)[], drew: boolean): string {
  const sym = { got: '✅', partly: '🟡', missed: '❌' } as const
  const lines = [`What I remembered (${entry.code} ${entry.name}):`, text.trim() || (drew ? '(drawn; see the handwritten note)' : '(nothing written)'), '', 'Checked against the AAMC outline:']
  entry.items.forEach((item, i) => lines.push(`${sym[marks[i] ?? 'missed']} ${item.startsWith('- ') ? `  ${item.slice(2)}` : item}`))
  const missed = entry.items.filter((_, i) => (marks[i] ?? 'missed') === 'missed').map((x) => x.replace(/^- /, ''))
  if (missed.length) lines.push('', `Missed: ${missed.join('; ')}`)
  return lines.join('\n').slice(0, 100000)
}
