import type { Repository } from '@/data/repository'
import type { CanvasNote, CanvasPage } from '@/data/types'
import { emptyContent, PAGE_SIZES } from './model'

/** Shrinks big photos (longest side ≤ maxSide) so notes stay quick to load. Returns the size too. */
export async function prepareImage(file: Blob, maxSide = 2000): Promise<{ blob: Blob; w: number; h: number }> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  if (scale === 1 && file.size < 1.5 * 1024 * 1024) {
    bitmap.close()
    return { blob: file, w, h }
  }
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not process the picture.'))), 'image/jpeg', 0.85))
  return { blob, w, h }
}

/**
 * Imports a PDF (for example a GoodNotes export) as a paged note: every page
 * becomes a picture you can write over. Nothing leaves the device except the
 * page pictures, which are stored privately.
 */
export async function importPdfAsNote(
  repo: Repository,
  file: File,
  place: { notebook_id?: string | null; topic_id?: string | null },
  onStep: (label: string) => void = () => {},
): Promise<CanvasNote> {
  onStep('Opening the PDF…')
  const pdfjs = await import('pdfjs-dist')
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  }
  const task = pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
  const doc = await task.promise
  if (doc.numPages > 200) {
    await task.destroy()
    throw new Error('That PDF has more than 200 pages. Split it into smaller parts first.')
  }
  const first = (await doc.getPage(1)).getViewport({ scale: 1 })
  const layout = first.width > first.height ? 'landscape' : 'portrait'
  const title = file.name.replace(/\.pdf$/i, '').slice(0, 200) || 'Imported PDF'
  const note = await repo.createCanvasNote({ ...place, title, layout, paper: 'blank', content: emptyContent(layout, 0) })
  const pages: CanvasPage[] = []
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      onStep(`Importing page ${i} of ${doc.numPages}…`)
      const page = await doc.getPage(i)
      const base = page.getViewport({ scale: 1 })
      const w = PAGE_SIZES[layout].w
      const h = Math.round((w * base.height) / base.width)
      const viewport = page.getViewport({ scale: (w * 1.5) / base.width })
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(viewport.width)
      canvas.height = Math.round(viewport.height)
      await page.render({ canvas, canvasContext: canvas.getContext('2d')!, viewport }).promise
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not draw a page.'))), 'image/jpeg', 0.85))
      pages.push({ w, h, bg: await repo.uploadCanvasImage(note.id, blob) })
      page.cleanup()
    }
  } finally {
    await task.destroy()
  }
  const content = { ...note.content, version: 1 as const, pages, strokes: [], texts: [], images: [] }
  await repo.updateCanvasNote(note.id, { content })
  return { ...note, content }
}
