import { MEDIA_TOKEN } from './apkg'

export type Part = { kind: 'text'; text: string } | { kind: 'image' | 'audio'; ref: string }

export function splitCardText(text: string): Part[] {
  const out: Part[] = []
  let last = 0
  for (const m of text.matchAll(MEDIA_TOKEN)) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) })
    out.push({ kind: m[1] as 'image' | 'audio', ref: m[2]! })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) })
  return out
}

/** Card text for lists: media tokens become 🖼 and 🔊. */
export function cardPreview(text: string): string {
  return text.replace(MEDIA_TOKEN, (_m, kind: string) => (kind === 'image' ? '🖼' : '🔊')).replace(/\n{2,}/g, '\n').trim()
}

