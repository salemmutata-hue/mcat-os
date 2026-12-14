/**
 * Turning a document of mnemonics the user found (a PDF, a picture or a
 * text file) into candidates they can review before saving. Text is read
 * in the browser; the AI only sees it when the user asks it to read.
 */
import type { Repository } from '@/data/repository'
import type { FoundMnemonic, MnemonicPart, NewMnemonic } from '@/data/types'
import { readWithAi, type ReadDoc } from '@/lib/docImport'

export { CHUNK_CHARS, chunkPages, MAX_FILE_BYTES, MAX_IMAGE_PAGES, readDoc, type ReadDoc } from '@/lib/docImport'

/** Has the AI list the mnemonics in the document. */
export async function aiRead(repo: Repository, doc: ReadDoc, onStep?: (label: string) => void): Promise<FoundMnemonic[]> {
  return dedupe(await readWithAi(doc, async (req) => (await repo.extractMnemonics(req)).mnemonics, onStep))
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
