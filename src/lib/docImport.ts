/**
 * Reading a document the user uploads (a PDF, a picture or a text file) in
 * the browser, and sending it to the AI piece by piece: text in chunks,
 * scanned PDF pages and pictures one at a time. Shared by the mnemonic and
 * equation uploads.
 */
import { extractPdfPages, renderPdfPages } from '@/lib/pdfText'
import { shrinkImage } from '@/lib/image'

export type AiDocRequest = { text: string } | { image: { mime: 'image/jpeg' | 'image/png' | 'image/webp'; data: string } }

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
export async function readWithAi<T>(doc: ReadDoc, ask: (req: AiDocRequest) => Promise<T[]>, onStep?: (label: string) => void): Promise<T[]> {
  const found: T[] = []
  const chunks = chunkPages(doc.pages)
  for (let i = 0; i < chunks.length; i++) {
    onStep?.(chunks.length > 1 ? `Reading part ${i + 1} of ${chunks.length}…` : 'Reading the text…')
    found.push(...(await ask({ text: chunks[i] })))
  }
  if (doc.kind === 'image') {
    onStep?.('Reading the picture…')
    const img = await shrinkImage(new Blob([doc.bytes], { type: doc.mime }))
    found.push(...(await ask({ image: { mime: img.mime, data: img.data } })))
  }
  if (doc.kind === 'pdf' && doc.scannedPages.length) {
    const pages = doc.scannedPages.slice(0, MAX_IMAGE_PAGES)
    onStep?.(`Drawing ${pages.length} scanned page${pages.length === 1 ? '' : 's'}…`)
    const images = await renderPdfPages(doc.bytes.slice(0), pages)
    for (let i = 0; i < images.length; i++) {
      onStep?.(`Reading scanned page ${images[i].page} (${i + 1} of ${images.length})…`)
      found.push(...(await ask({ image: { mime: images[i].mime, data: images[i].data } })))
    }
  }
  return found
}

