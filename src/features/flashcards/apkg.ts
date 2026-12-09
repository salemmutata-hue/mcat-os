import { unzipSync } from 'fflate'
import { decompress as zstd } from 'fzstd'
import type { Database, SqlJsStatic } from 'sql.js'
import type { FlashcardSchedule, NewFlashcard, NewFlashcardReview } from '@/data/types'
import { htmlToText } from './anki'

/**
 * Reads an Anki package (.apkg or .colpkg) in the browser: the collection is
 * a SQLite database (read with sql.js), media files sit next to it in the
 * zip. Both the older format (collection.anki2 / .anki21, JSON media list)
 * and the current one (collection.anki21b and media compressed with zstd,
 * media list in protobuf) are supported.
 *
 * Cards keep their Anki scheduling (converted to FSRS) and their review
 * history, so streaks, the heatmap and true retention carry over. Card text
 * becomes plain text; pictures and sounds become `[image:name]` and
 * `[audio:name]` tokens that point at the uploaded media files.
 *
 * Everything in the package is untrusted content: it is turned into text,
 * never run or shown as HTML.
 */

export const MEDIA_TOKEN = /\[(image|audio):([^\]\n]+)\]/g

export interface ApkgCard extends NewFlashcard {
  /** Anki's card id, to attach its review history. */
  ankiId: number
  /** Media file names the card uses. */
  media: string[]
}

export interface ApkgReview extends NewFlashcardReview {
  ankiCardId: number
}

export interface ApkgParse {
  format: 'anki2' | 'anki21' | 'anki21b'
  cards: ApkgCard[]
  reviews: ApkgReview[]
  /** Media file names used by the cards, with their sizes in bytes. */
  media: Map<string, number>
  mediaBytes: number
  /** Reads one media file's bytes (decompressed). */
  readMedia(name: string): Uint8Array | null
  decks: string[]
  skipped: { empty: number; tooLong: number }
}

const ZSTD_MAGIC = [0x28, 0xb5, 0x2f, 0xfd]
const isZstd = (b: Uint8Array) => ZSTD_MAGIC.every((m, i) => b[i] === m)
const unz = (b: Uint8Array) => (isZstd(b) ? zstd(b) : b)

// ---------- protobuf (just enough for Anki's media list and notetype configs) ----------

interface PbField { field: number; wire: number; value: number | Uint8Array }

export function readProtobuf(buf: Uint8Array): PbField[] {
  const out: PbField[] = []
  let i = 0
  const varint = () => {
    let result = 0
    let shift = 0
    for (;;) {
      if (i >= buf.length) throw new Error('Truncated protobuf')
      const b = buf[i++]
      result += (b & 0x7f) * 2 ** shift
      if (!(b & 0x80)) return result
      shift += 7
    }
  }
  while (i < buf.length) {
    const key = varint()
    const field = Math.floor(key / 8)
    const wire = key & 7
    if (wire === 0) out.push({ field, wire, value: varint() })
    else if (wire === 2) {
      const len = varint()
      out.push({ field, wire, value: buf.subarray(i, i + len) })
      i += len
    } else if (wire === 1) i += 8
    else if (wire === 5) i += 4
    else throw new Error(`Unsupported protobuf wire type ${wire}`)
  }
  return out
}

const utf8 = new TextDecoder()

/** Zip entry name → media file name; `sizes` gets the real (uncompressed) sizes when the list has them. */
function mediaList(raw: Uint8Array | undefined, sizes: Map<string, number>): Map<string, string> {
  const out = new Map<string, string>()
  if (!raw) return out
  const bytes = unz(raw)
  const text = utf8.decode(bytes)
  if (text.trim().startsWith('{')) {
    for (const [k, v] of Object.entries(JSON.parse(text) as Record<string, string>)) out.set(k, v)
    return out
  }
  readProtobuf(bytes).forEach((entry, index) => {
    if (entry.field !== 1 || !(entry.value instanceof Uint8Array)) return
    const f = readProtobuf(entry.value)
    const name = f.find((x) => x.field === 1)?.value
    const legacy = f.find((x) => x.field === 255)?.value
    const size = f.find((x) => x.field === 2)?.value
    if (!(name instanceof Uint8Array)) return
    const n = utf8.decode(name)
    out.set(String(typeof legacy === 'number' ? legacy : index), n)
    if (typeof size === 'number') sizes.set(n, size)
  })
  return out
}

// ---------- templates ----------

interface NoteType { cloze: boolean; fields: string[]; templates: Map<number, { q: string; a: string }> }

const fieldName = (tag: string) => tag.split(':').at(-1)!.trim()

/** Renders `{{c1::answer::hint}}` for cloze number `n`. */
export function renderCloze(text: string, n: number, side: 'q' | 'a'): string {
  return text.replace(/\{\{c(\d+)::([\s\S]*?)(?:::([\s\S]*?))?\}\}/g, (_m, num: string, answer: string, hint?: string) => {
    if (Number(num) !== n) return answer
    return side === 'q' ? `[${hint?.trim() || '...'}]` : `[${answer}]`
  })
}

/** A small Anki template renderer: fields, {{#F}}/{{^F}} sections, cloze and common filters. */
export function renderTemplate(tmpl: string, fields: Record<string, string>, opts: { side: 'q' | 'a'; cloze: number | null }): string {
  let out = tmpl
  // Sections, innermost first, until none are left.
  for (let guard = 0; guard < 20; guard++) {
    const next = out.replace(/\{\{([#^])([^}]+)\}\}((?:(?!\{\{[#^])[\s\S])*?)\{\{\/\2\}\}/g, (_m, kind: string, name: string, body: string) => {
      const filled = !!(fields[fieldName(name)] ?? '').replace(/<[^>]*>/g, '').trim() || /<img|\[sound:/i.test(fields[fieldName(name)] ?? '')
      return (kind === '#') === filled ? body : ''
    })
    if (next === out) break
    out = next
  }
  return out.replace(/\{\{([^}]+)\}\}/g, (_m, tag: string) => {
    const t = tag.trim()
    if (t === 'FrontSide') return ''
    if (/^tts\b/.test(t) || /^type:/.test(t)) return ''
    const value = fields[fieldName(t)] ?? ''
    if (/(^|:)cloze:/.test(t + ':') || t.startsWith('cloze:')) return opts.cloze ? renderCloze(value, opts.cloze, opts.side) : value
    return value
  })
}

/** Anki HTML to plain text, keeping pictures and sounds as media tokens. */
export function ankiHtmlToText(html: string): string {
  const withTokens = html
    .replace(/<(style|script)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<img[^>]*?\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>/gi, (_m, a?: string, b?: string, c?: string) => {
      const src = (a ?? b ?? c ?? '').replace(/&amp;/g, '&')
      let name = src
      try {
        name = decodeURIComponent(src)
      } catch {
        /* keep as is */
      }
      return /^(https?:|data:)/i.test(name) || !name ? '' : `\n[image:${name}]\n`
    })
    .replace(/\[sound:([^\]]+)\]/g, '\n[audio:$1]\n')
    .replace(/<hr[^>]*>/gi, '\n')
  return htmlToText(withTokens)
}

export function mediaNames(text: string): string[] {
  return [...text.matchAll(MEDIA_TOKEN)].map((m) => m[2]!)
}

// ---------- scheduling ----------

const DAY = 86_400_000

/** Anki's card fields to an FSRS schedule (Anki's own FSRS values are used when it has them). */
export function ankiSchedule(c: { type: number; queue: number; due: number; ivl: number; factor: number; reps: number; lapses: number; left: number; data: string }, crtSeconds: number, lastReviewMs: number | null, now: Date): FlashcardSchedule {
  const state = (c.type >= 0 && c.type <= 3 ? c.type : 0) as FlashcardSchedule['state']
  let memory: { s?: number; d?: number } = {}
  try {
    memory = c.data ? (JSON.parse(c.data) as { s?: number; d?: number }) : {}
  } catch {
    memory = {}
  }
  const dayStart = crtSeconds * 1000
  let due = now.getTime()
  if (state === 2) due = dayStart + c.due * DAY
  else if (state === 1 || state === 3) due = c.due > 1_000_000_000 ? c.due * 1000 : dayStart + c.due * DAY
  const ivlDays = c.ivl > 0 ? c.ivl : 0
  const stability = memory.s ?? (state === 0 ? 0 : Math.max(0.1, ivlDays || 0.1))
  const difficulty = memory.d ?? (state === 0 ? 0 : Math.min(10, Math.max(1, 5 + (2500 - (c.factor || 2500)) / 200)))
  const last = lastReviewMs ?? (state === 0 ? null : due - ivlDays * DAY)
  return {
    due: new Date(due).toISOString(),
    stability,
    difficulty,
    elapsed_days: last ? Math.max(0, Math.round((now.getTime() - last) / DAY)) : 0,
    scheduled_days: ivlDays,
    learning_steps: state === 1 || state === 3 ? Math.max(0, c.left % 1000) : 0,
    reps: Math.max(0, c.reps),
    lapses: Math.max(0, c.lapses),
    state,
    last_review: last ? new Date(last).toISOString() : null,
  }
}

// ---------- reading ----------

function rows<T extends Record<string, unknown>>(db: Database, sql: string): T[] {
  const res = db.exec(sql)
  if (!res.length) return []
  const { columns, values } = res[0]
  return values.map((v) => Object.fromEntries(columns.map((c, i) => [c, v[i]])) as T)
}

function hasTable(db: Database, name: string): boolean {
  return rows(db, `select name from sqlite_master where type = 'table' and name = '${name}'`).length > 0
}

function noteTypes(db: Database): Map<number, NoteType> {
  const out = new Map<number, NoteType>()
  if (hasTable(db, 'notetypes')) {
    for (const nt of rows<{ id: number; config: Uint8Array }>(db, 'select id, config from notetypes')) {
      const kind = readProtobuf(nt.config ?? new Uint8Array()).find((f) => f.field === 1 && f.wire === 0)?.value
      out.set(Number(nt.id), { cloze: kind === 1, fields: [], templates: new Map() })
    }
    for (const f of rows<{ ntid: number; ord: number; name: string }>(db, 'select ntid, ord, name from fields order by ntid, ord')) out.get(Number(f.ntid))?.fields.push(f.name)
    for (const t of rows<{ ntid: number; ord: number; config: Uint8Array }>(db, 'select ntid, ord, config from templates')) {
      const cfg = readProtobuf(t.config ?? new Uint8Array())
      const str = (n: number) => {
        const v = cfg.find((f) => f.field === n)?.value
        return v instanceof Uint8Array ? utf8.decode(v) : ''
      }
      out.get(Number(t.ntid))?.templates.set(Number(t.ord), { q: str(1), a: str(2) })
    }
    return out
  }
  const [col] = rows<{ models: string }>(db, 'select models from col')
  const models = JSON.parse(col?.models || '{}') as Record<string, { type: number; flds: { name: string; ord: number }[]; tmpls: { ord: number; qfmt: string; afmt: string }[] }>
  for (const [id, m] of Object.entries(models)) {
    out.set(Number(id), {
      cloze: m.type === 1,
      fields: [...m.flds].sort((a, b) => a.ord - b.ord).map((f) => f.name),
      templates: new Map(m.tmpls.map((t) => [t.ord, { q: t.qfmt, a: t.afmt }])),
    })
  }
  return out
}

function deckNames(db: Database): Map<number, string> {
  const out = new Map<number, string>()
  if (hasTable(db, 'decks')) {
    for (const d of rows<{ id: number; name: string }>(db, 'select id, name from decks')) out.set(Number(d.id), d.name.split('\x1f').join('::'))
    return out
  }
  const [col] = rows<{ decks: string }>(db, 'select decks from col')
  for (const [id, d] of Object.entries(JSON.parse(col?.decks || '{}') as Record<string, { name: string }>)) out.set(Number(id), d.name)
  return out
}

const cap = (s: string, n: number) => (s.length > n ? s.slice(0, n) : s)

/** Reads an Anki package. `sql` is an initialised sql.js. */
export function readApkg(bytes: Uint8Array, sql: SqlJsStatic, now: Date = new Date()): ApkgParse {
  const names = ['collection.anki21b', 'collection.anki21', 'collection.anki2']
  const top = unzipSync(bytes, { filter: (f) => names.includes(f.name) || f.name === 'media' })
  const which = names.find((n) => top[n])
  if (!which) throw new Error('This is not an Anki package: there is no collection inside.')
  const format = which.slice('collection.'.length) as ApkgParse['format']
  const db = new sql.Database(unz(top[which]))
  try {
    const [col] = rows<{ crt: number }>(db, 'select crt from col')
    const crt = Number(col?.crt ?? 0)
    const types = noteTypes(db)
    const decks = deckNames(db)
    const notes = new Map(rows<{ id: number; mid: number; tags: string; flds: string }>(db, 'select id, mid, tags, flds from notes').map((n) => [Number(n.id), n]))
    const revlog = rows<{ id: number; cid: number; ease: number; ivl: number; lastIvl: number; time: number; type: number }>(db, 'select id, cid, ease, ivl, lastIvl, time, type from revlog order by id')
    const lastReview = new Map<number, number>()
    for (const r of revlog) if (r.ease > 0) lastReview.set(Number(r.cid), Number(r.id))

    const cards: ApkgCard[] = []
    const skipped = { empty: 0, tooLong: 0 }
    const cardRows = rows<{ id: number; nid: number; did: number; ord: number; type: number; queue: number; due: number; ivl: number; factor: number; reps: number; lapses: number; left: number; odid: number; odue: number; data: string }>(
      db,
      'select id, nid, did, ord, type, queue, due, ivl, factor, reps, lapses, left, odid, odue, data from cards order by nid, ord',
    )
    for (const c of cardRows) {
      const note = notes.get(Number(c.nid))
      const nt = note && types.get(Number(note.mid))
      if (!note || !nt) {
        skipped.empty++
        continue
      }
      const values = String(note.flds).split('\x1f')
      const fields = Object.fromEntries(nt.fields.map((f, i) => [f, values[i] ?? '']))
      const tmpl = nt.cloze ? nt.templates.get(0) : nt.templates.get(Number(c.ord))
      if (!tmpl) {
        skipped.empty++
        continue
      }
      const cloze = nt.cloze ? Number(c.ord) + 1 : null
      const front = ankiHtmlToText(renderTemplate(tmpl.q, fields, { side: 'q', cloze }))
      const back = ankiHtmlToText(renderTemplate(tmpl.a, fields, { side: 'a', cloze }))
      if (!front || !back) {
        skipped.empty++
        continue
      }
      if (front.length > 5000 || back.length > 10000) skipped.tooLong++
      const inFiltered = Number(c.odid) !== 0
      const deck = cap(decks.get(Number(inFiltered ? c.odid : c.did)) ?? 'Imported from Anki', 300)
      const schedule = ankiSchedule({ ...c, due: Number(inFiltered && c.odue ? c.odue : c.due), data: String(c.data ?? '') }, crt, lastReview.get(Number(c.id)) ?? null, now)
      const frontText = cap(front, 5000)
      const backText = cap(back, 10000)
      cards.push({
        ankiId: Number(c.id),
        deck,
        front: frontText,
        back: backText,
        source: 'anki',
        source_ref: `anki:${note.id}:${c.ord}`,
        tags: String(note.tags ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 30).map((t) => cap(t, 100)),
        ...schedule,
        media: [...new Set([...mediaNames(frontText), ...mediaNames(backText)])],
        // Suspended in Anki stays suspended (queue -1); buried cards are not.
        ...(Number(c.queue) === -1 ? { suspended: true } : {}),
      } as ApkgCard)
    }

    const seenCard = new Set<number>()
    const reviews: ApkgReview[] = []
    for (const r of revlog) {
      if (r.ease < 1 || r.ease > 4 || r.type === 4 || r.type === 5) continue
      const cid = Number(r.cid)
      const at = Number(r.id)
      const first = !seenCard.has(cid)
      seenCard.add(cid)
      const ivlDays = r.ivl > 0 ? r.ivl : 0
      const lastDays = r.lastIvl > 0 ? r.lastIvl : 0
      reviews.push({
        ankiCardId: cid,
        rating: r.ease as 1 | 2 | 3 | 4,
        state: (r.type === 0 ? (first ? 0 : 1) : r.type === 2 ? 3 : 2) as 0 | 1 | 2 | 3,
        due: new Date(at + (r.ivl > 0 ? r.ivl * DAY : -r.ivl * 1000)).toISOString(),
        stability: 0,
        difficulty: 0,
        elapsed_days: lastDays,
        last_elapsed_days: lastDays,
        scheduled_days: ivlDays ? lastDays : 0,
        learning_steps: 0,
        duration_ms: Math.min(86_400_000, Math.max(0, Number(r.time) || 0)),
        review: new Date(at).toISOString(),
      })
    }

    // Media: zip entry → name, only for files the cards use.
    const realSizes = new Map<string, number>()
    const list = mediaList(top.media, realSizes)
    const byName = new Map([...list.entries()].map(([entry, name]) => [name, entry]))
    const used = new Set(cards.flatMap((c) => c.media))
    const media = new Map<string, number>()
    const wanted = new Set<string>()
    for (const n of used) {
      const entry = byName.get(n)
      if (entry != null) wanted.add(entry)
    }
    // Sizes come from the zip directory without unpacking everything.
    unzipSync(bytes, {
      filter: (f) => {
        if (wanted.has(f.name)) {
          const n = list.get(f.name)!
          media.set(n, realSizes.get(n) ?? f.originalSize)
        }
        return false
      },
    })
    return {
      format,
      cards,
      reviews,
      media,
      mediaBytes: [...media.values()].reduce((s, n) => s + n, 0),
      readMedia(name: string) {
        const entry = byName.get(name)
        if (entry == null) return null
        const files = unzipSync(bytes, { filter: (f) => f.name === entry })
        return files[entry] ? unz(files[entry]) : null
      },
      decks: [...new Set(cards.map((c) => c.deck!))].sort(),
      skipped,
    }
  } finally {
    db.close()
  }
}

/** Puts uploaded media references into the card text; media that wasn't imported stays as its name. */
export function linkMedia(text: string, refs: Map<string, string>): string {
  return text.replace(MEDIA_TOKEN, (m, kind: string, name: string) => (refs.has(name) ? `[${kind}:${refs.get(name)}]` : m))
}

/** Lazily loads sql.js and its WebAssembly file (only when someone imports a package). */
export async function loadSql(): Promise<SqlJsStatic> {
  const [{ default: init }, { default: wasmUrl }] = await Promise.all([import('sql.js'), import('sql.js/dist/sql-wasm.wasm?url')])
  return init({ locateFile: () => wasmUrl })
}

export interface ImportProgress {
  step: 'media' | 'cards' | 'history'
  done: number
  total: number
}

export interface ImportResult {
  cards: number
  reviews: number
  media: number
  alreadyHad: number
  mediaFailed: string[]
}

interface ImportRepo {
  createFlashcards(cards: NewFlashcard[]): Promise<{ id: string; source_ref: string | null }[]>
  importFlashcardReviews(reviews: (NewFlashcardReview & { card_id: string })[]): Promise<number>
  uploadFlashcardMedia(name: string, data: Blob): Promise<string>
}

/**
 * Saves a read package: uploads the media the new cards use, saves the cards
 * (skipping ones already imported from the same notes) and their history.
 */
export async function importApkg(parse: ApkgParse, repo: ImportRepo, existingRefs: Set<string>, opts: { media: boolean }, onProgress: (p: ImportProgress) => void = () => {}): Promise<ImportResult> {
  const fresh = parse.cards.filter((c) => !existingRefs.has(c.source_ref ?? ''))
  const refs = new Map<string, string>()
  const failed: string[] = []
  if (opts.media) {
    const names = [...new Set(fresh.flatMap((c) => c.media))].filter((n) => parse.media.has(n))
    let done = 0
    onProgress({ step: 'media', done, total: names.length })
    const queue = [...names]
    const worker = async () => {
      for (let name = queue.shift(); name != null; name = queue.shift()) {
        try {
          const bytes = parse.readMedia(name)
          if (!bytes) throw new Error('missing')
          refs.set(name, await repo.uploadFlashcardMedia(name, new Blob([bytes as BlobPart])))
        } catch {
          failed.push(name)
        }
        onProgress({ step: 'media', done: ++done, total: names.length })
      }
    }
    await Promise.all(Array.from({ length: 4 }, worker))
  }

  const idByRef = new Map<string, string>()
  const ankiIdByRef = new Map(fresh.map((c) => [c.source_ref!, c.ankiId]))
  for (let i = 0; i < fresh.length; i += 500) {
    onProgress({ step: 'cards', done: i, total: fresh.length })
    const batch = fresh.slice(i, i + 500).map(({ ankiId: _a, media: _m, ...card }) => ({ ...card, front: linkMedia(card.front, refs).slice(0, 5000), back: linkMedia(card.back, refs).slice(0, 10000) }))
    for (const saved of await repo.createFlashcards(batch)) if (saved.source_ref) idByRef.set(saved.source_ref, saved.id)
  }
  onProgress({ step: 'cards', done: fresh.length, total: fresh.length })

  const cardIdByAnki = new Map<number, string>()
  for (const [ref, id] of idByRef) cardIdByAnki.set(ankiIdByRef.get(ref)!, id)
  const history = parse.reviews.filter((r) => cardIdByAnki.has(r.ankiCardId)).map(({ ankiCardId, ...r }) => ({ ...r, card_id: cardIdByAnki.get(ankiCardId)! }))
  let reviews = 0
  for (let i = 0; i < history.length; i += 2000) {
    onProgress({ step: 'history', done: i, total: history.length })
    reviews += await repo.importFlashcardReviews(history.slice(i, i + 2000))
  }
  onProgress({ step: 'history', done: history.length, total: history.length })
  return { cards: idByRef.size, reviews, media: refs.size, alreadyHad: parse.cards.length - fresh.length, mediaFailed: failed }
}
