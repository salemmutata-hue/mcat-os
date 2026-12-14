/**
 * Turning a document of mnemonics the user found (a PDF, a picture or a
 * text file) into candidates they can review before saving. Text is read
 * in the browser; the AI only sees it when the user asks it to read.
 */
import type { Repository } from '@/data/repository'
import type { FoundMnemonic, MnemonicPart, NewMnemonic } from '@/data/types'
import { extractPdfPages, renderPdfPages } from '@/lib/pdfText'
import { shrinkImage } from '@/lib/image'

export const MAX_FILE_BYTES = 25 * 1024 * 1024
/** Characters of text sent to the AI per request. */
export const CHUNK_CHARS = 50000
/** Scanned pages read as pictures, at most. */
export const MAX_IMAGE_PAGES = 10

export interface ReadDoc {
  name: string
  /** Text pages (PDF) or the whole text (text file). */
  pages: string[]
  /** PDF pages with (almost) no text: scans that need reading as pictures. */
  scannedPages: number[]
  /** The file itself, kept for drawing scanned pages or sending a picture. */
  bytes: ArrayBuffer
  kind: 'pdf' | 'image' | 'text'
  mime: string
}

/** Reads a file in the browser. Nothing leaves the device here. */
export async function readDoc(file: File, onProgress?: (done: number, total: number) => void): Promise<ReadDoc> {
  if (file.size > MAX_FILE_BYTES) throw new Error('That file is over 25 MB. Split it or upload fewer pages.')
  const bytes = await file.arrayBuffer()
  const name = file.name
  if (file.type === 'application/pdf' || /\.pdf$/i.test(name)) {
    const r = await extractPdfPages(bytes.slice(0), onProgress)
    const scannedPages = r.pages.map((t, i) => (t.replace(/\s/g, '').length < 40 ? i + 1 : 0)).filter(Boolean)
    return { name, pages: r.pages, scannedPages, bytes, kind: 'pdf', mime: 'application/pdf' }
  }
  if (file.type.startsWith('image/')) return { name, pages: [], scannedPages: [], bytes, kind: 'image', mime: file.type }
  if (file.type.startsWith('text/') || /\.(txt|md|csv)$/i.test(name)) {
    return { name, pages: [new TextDecoder().decode(bytes).slice(0, 500000)], scannedPages: [], bytes, kind: 'text', mime: 'text/plain' }
  }
  throw new Error('Upload a PDF, a picture (JPEG, PNG, WebP) or a text file.')
}

/** Joins pages into pieces of at most `max` characters, never splitting a page unless it alone is too long. */
export function chunkPages(pages: string[], max = CHUNK_CHARS): string[] {
  const out: string[] = []
  let cur = ''
  for (const p of pages.map((x) => x.trim()).filter(Boolean)) {
    if (cur && cur.length + p.length + 2 > max) {
      out.push(cur)
      cur = ''
    }
    if (p.length > max) {
      for (let i = 0; i < p.length; i += max) out.push(p.slice(i, i + max))
      continue
    }
    cur = cur ? `${cur}\n\n${p}` : p
  }
  if (cur) out.push(cur)
  return out
}

/** Has the AI read the document: text in pieces, scanned pages and pictures one at a time. */
export async function aiRead(repo: Repository, doc: ReadDoc, onStep?: (label: string) => void): Promise<FoundMnemonic[]> {
  const found: FoundMnemonic[] = []
  const chunks = chunkPages(doc.pages)
  for (let i = 0; i < chunks.length; i++) {
    onStep?.(chunks.length > 1 ? `Reading part ${i + 1} of ${chunks.length}…` : 'Reading the text…')
    found.push(...(await repo.extractMnemonics({ text: chunks[i] })).mnemonics)
  }
  if (doc.kind === 'image') {
    onStep?.('Reading the picture…')
    const img = await shrinkImage(new Blob([doc.bytes], { type: doc.mime }))
    found.push(...(await repo.extractMnemonics({ image: { mime: img.mime, data: img.data } })).mnemonics)
  }
  if (doc.kind === 'pdf' && doc.scannedPages.length) {
    const pages = doc.scannedPages.slice(0, MAX_IMAGE_PAGES)
    onStep?.(`Drawing ${pages.length} scanned page${pages.length === 1 ? '' : 's'}…`)
    const images = await renderPdfPages(doc.bytes.slice(0), pages)
    for (let i = 0; i < images.length; i++) {
      onStep?.(`Reading scanned page ${images[i].page} (${i + 1} of ${images.length})…`)
      found.push(...(await repo.extractMnemonics({ image: { mime: images[i].mime, data: images[i].data } })).mnemonics)
    }
  }
  return dedupe(found)
}

/** Drops repeats (same phrase, ignoring case and spacing). */
export function dedupe(list: FoundMnemonic[]): FoundMnemonic[] {
  const seen = new Set<string>()
  return list.filter((m) => {
    const k = m.phrase.toLowerCase().replace(/\s+/g, ' ').trim()
    if (!k || seen.has(k)) return false
    seen.add(k)
    return true
  })
}

const SEP = /\s*(?::|=|\s[-–—]\s|[–—])\s*/
const ACRONYM = /^[A-Z][A-Z0-9'’]*(?:[ -][A-Z0-9'’]+){0,4}[!?.]?$/
const PART = /^(?:[•·*\-–]\s*)?([A-Za-z0-9][A-Za-z0-9'’]{0,14})\s*(?:[:=)]|\s[-–—]|[–—])\s*(.+)$/

/**
 * A no-AI scan for the common layouts: a heading like "FLAT PEG: anterior
 * pituitary hormones" (or the other way round), or a quoted sentence after
 * a title, followed by lines like "F – FSH". Anything else needs the AI.
 */
export function quickScan(text: string): FoundMnemonic[] {
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean)
  const out: FoundMnemonic[] = []
  let cur: FoundMnemonic | null = null
  let letters: string[] = []

  for (const line of lines) {
    // A piece of the mnemonic we're on: "F – FSH" whose cue starts with the next expected letter or word.
    if (cur && cur.parts.length < letters.length) {
      const m = PART.exec(line)
      const want = letters[cur.parts.length]
      if (m && m[1].toLowerCase() === want.toLowerCase()) {
        cur.parts.push({ cue: m[1], meaning: m[2].trim().slice(0, 300) })
        continue
      }
    }
    const head = parseHeading(line)
    if (head) {
      cur = { title: head.title, phrase: head.phrase, parts: [], notes: '', codes: [] }
      letters = cuesOf(head.phrase)
      out.push(cur)
      continue
    }
  }
  // Pieces the file didn't spell out stay as cues with no meaning yet.
  return dedupe(out.map((m) => ({ ...m, parts: [...m.parts, ...cuesOf(m.phrase).slice(m.parts.length).map((cue) => ({ cue, meaning: '' }))] })))
}

/** The letters of an acronym, or the words of a sentence. */
function cuesOf(phrase: string): string[] {
  const words = phrase.replace(/[“”"!?.,]/g, '').split(/\s+/).filter(Boolean)
  return words.every((w) => /^[A-Z0-9'’-]+$/.test(w)) && words.join('').length <= 14 ? words.join('').replace(/[^A-Z0-9]/g, '').split('') : words
}

function parseHeading(line: string): { title: string; phrase: string } | null {
  if (line.length > 200) return null
  // Title “Quoted sentence”
  const q = /^(.{3,120}?)\s*(?::|[-–—]|=)?\s*[“"](.{5,200})[”"]\s*$/.exec(line)
  if (q) return { title: clean(q[1]), phrase: q[2].trim() }
  const sides = line.split(SEP)
  if (sides.length !== 2) return null
  const [a, b] = sides.map((s) => s.trim())
  if (!a || !b) return null
  if (ACRONYM.test(a) && a.replace(/[^A-Z]/g, '').length >= 2 && !ACRONYM.test(b)) return { title: clean(b), phrase: a }
  if (ACRONYM.test(b) && b.replace(/[^A-Z]/g, '').length >= 2 && !ACRONYM.test(a)) return { title: clean(a), phrase: b }
  return null
}

function clean(s: string) {
  return s.replace(/^[•·*\-–\d.)\s]+/, '').replace(/[:\-–—=\s]+$/, '').trim().slice(0, 160)
}

/** What saving a reviewed candidate stores. */
export function toNewMnemonic(m: FoundMnemonic, extra: { topicId?: string | null; fileName: string }): NewMnemonic {
  const parts: MnemonicPart[] = m.parts.filter((p) => p.cue.trim() || p.meaning.trim())
  const from = `From your file: ${extra.fileName.slice(0, 200)}`
  return { title: m.title.trim(), phrase: m.phrase.trim(), parts, notes: m.notes.trim() ? `${m.notes.trim()}\n\n${from}` : from, category_codes: m.codes, topic_id: extra.topicId ?? null, source: 'mine' }
}
