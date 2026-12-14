export const EXPERIMENT_PREFIX = 'Experiment passage'

/** A passage split into prose and the simple pipe tables experiment passages carry ("| a | b |"). */
export type PassageBlock = { kind: 'text'; text: string } | { kind: 'table'; caption: string | null; headers: string[]; rows: string[][] }

const isRow = (l: string) => /^\s*\|.*\|\s*$/.test(l)
const cells = (l: string) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim())

export function passageBlocks(passage: string): PassageBlock[] {
  const lines = passage.split('\n')
  const out: PassageBlock[] = []
  let text: string[] = []
  const flush = () => {
    const t = text.join('\n').trim()
    if (t) out.push({ kind: 'text', text: t })
    text = []
  }
  for (let i = 0; i < lines.length; i++) {
    // A table: header row, then a --- separator row, then data rows.
    if (isRow(lines[i]) && i + 1 < lines.length && /^\s*\|(\s*:?-{3,}:?\s*\|)+\s*$/.test(lines[i + 1])) {
      const prev = text[text.length - 1] ?? ''
      const caption = /^Table \d+\./.test(prev.trim()) ? (text.pop() ?? null) : null
      flush()
      const headers = cells(lines[i])
      const rows: string[][] = []
      i += 2
      while (i < lines.length && isRow(lines[i])) rows.push(cells(lines[i++]))
      i--
      out.push({ kind: 'table', caption: caption?.trim() ?? null, headers, rows })
    } else text.push(lines[i])
  }
  flush()
  return out
}
