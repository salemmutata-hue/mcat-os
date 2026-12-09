import type { Flashcard, NewFlashcard } from '@/data/types'

/**
 * Anki "Notes in Plain Text" files (File → Export in Anki, or any
 * tab/semicolon/comma separated list). The first field is the front and the
 * second the back. Header lines such as `#separator:tab`, `#html:true`,
 * `#deck column:3` and `#tags column:4` are honoured. Plain-text exports carry
 * no review history, so imported cards start as new.
 */
export interface AnkiParse {
  cards: NewFlashcard[]
  skipped: number
}

const SEPARATORS: Record<string, string> = { tab: '\t', semicolon: ';', comma: ',', space: ' ', pipe: '|', colon: ':' }

/** Splits one line on the separator, honouring "quoted" fields with "" escapes. */
function splitFields(text: string, sep: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  let atStart = true
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else quoted = false
      } else field += ch
      continue
    }
    if (ch === '"' && atStart) {
      quoted = true
      atStart = false
      continue
    }
    if (ch === sep) {
      row.push(field)
      field = ''
      atStart = true
      continue
    }
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      rows.push(row)
      row = []
      field = ''
      atStart = true
      continue
    }
    field += ch
    atStart = false
  }
  if (field || row.length) {
    row.push(field)
    rows.push(row)
  }
  return rows
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

/** Anki fields are HTML: keep line breaks, drop tags, decode entities. Images and sounds become a note. */
export function htmlToText(html: string): string {
  return html
    .replace(/<img[^>]*>/gi, '[picture]')
    .replace(/\[sound:[^\]]*\]/g, '[sound]')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(div|p|li|h[1-6])>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
      if (e[0] === '#') {
        const n = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10)
        return Number.isFinite(n) ? String.fromCodePoint(n) : m
      }
      return ENTITIES[e.toLowerCase()] ?? m
    })
    .replace(/\{\{c\d+::(.*?)(::.*?)?\}\}/g, '[$1]')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function guessSeparator(lines: string[]): string {
  const sample = lines.slice(0, 20).join('\n')
  const count = (c: string) => sample.split(c).length - 1
  if (count('\t') > 0) return '\t'
  if (count(';') >= count(',') && count(';') > 0) return ';'
  return ','
}

export function parseAnkiText(text: string, fallbackDeck = 'Imported from Anki'): AnkiParse {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/)
  let sep: string | null = null
  let html = true
  let deckCol: number | null = null
  let tagsCol: number | null = null
  let guidCol: number | null = null
  let notetypeCol: number | null = null
  let body = 0
  for (; body < lines.length && lines[body].startsWith('#'); body++) {
    const m = /^#([a-z ]+):(.*)$/i.exec(lines[body].trim())
    if (!m) continue
    const key = m[1].trim().toLowerCase()
    const val = m[2].trim()
    if (key === 'separator') sep = SEPARATORS[val.toLowerCase()] ?? (val.length === 1 ? val : null)
    else if (key === 'html') html = val.toLowerCase() === 'true'
    else if (key === 'deck column') deckCol = Number(val) - 1
    else if (key === 'tags column') tagsCol = Number(val) - 1
    else if (key === 'guid column') guidCol = Number(val) - 1
    else if (key === 'notetype column') notetypeCol = Number(val) - 1
  }
  const rest = lines.slice(body)
  const rows = splitFields(rest.join('\n'), sep ?? guessSeparator(rest))
  const meta = new Set([deckCol, tagsCol, guidCol, notetypeCol].filter((x): x is number => x != null && x >= 0))
  const clean = (s: string) => (html ? htmlToText(s) : s.trim())
  const cards: NewFlashcard[] = []
  let skipped = 0
  for (const row of rows) {
    if (row.every((f) => !f.trim())) continue
    const fields = row.filter((_, i) => !meta.has(i))
    const front = clean(fields[0] ?? '')
    const back = clean(fields.slice(1).filter((f) => f.trim()).join('\n\n'))
    if (!front || !back || front.length > 5000 || back.length > 10000) {
      skipped++
      continue
    }
    const deck = deckCol != null && row[deckCol]?.trim() ? row[deckCol].trim().split('::').pop()!.slice(0, 120) : fallbackDeck
    const tags = tagsCol != null && row[tagsCol] ? row[tagsCol].split(/\s+/).filter(Boolean).slice(0, 30) : []
    cards.push({ front, back, deck, tags, source: 'anki' })
  }
  return { cards, skipped }
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function field(s: string) {
  const v = escapeHtml(s).replace(/\r?\n/g, '<br>').replace(/\t/g, ' ')
  return /"/.test(v) ? `"${v.replace(/"/g, '""')}"` : v
}

/** A file Anki can import (File → Import): front, back, deck and tags, one card per line. */
export function toAnkiText(cards: Pick<Flashcard, 'front' | 'back' | 'deck' | 'tags'>[]): string {
  const head = ['#separator:tab', '#html:true', '#deck column:3', '#tags column:4']
  const rows = cards.map((c) => [field(c.front), field(c.back), field(`MCAT OS::${c.deck}`), c.tags.map((t) => t.replace(/\s+/g, '_')).join(' ')].join('\t'))
  return [...head, ...rows].join('\n') + '\n'
}
