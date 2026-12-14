/**
 * Pulls the text layer out of a PDF in the browser (pdf.js), page by page.
 * Scanned PDFs without a text layer come back as empty pages. Nothing is
 * sent anywhere from here.
 */
export interface PdfTextResult {
  pages: string[]
  /** Pages that had any text. */
  textPages: number
}

export async function extractPdfPages(data: ArrayBuffer, onProgress?: (done: number, total: number) => void): Promise<PdfTextResult> {
  const pdfjs = await import('pdfjs-dist')
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  }
  const task = pdfjs.getDocument({ data: new Uint8Array(data) })
  const doc = await task.promise
  const pages: string[] = []
  let textPages = 0
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const content = await page.getTextContent()
      let text = ''
      for (const item of content.items) {
        if (!('str' in item)) continue
        text += item.str + (item.hasEOL ? '\n' : ' ')
      }
      text = cleanPageText(text)
      if (text) textPages++
      pages.push(text)
      page.cleanup()
      onProgress?.(i, doc.numPages)
    }
  } finally {
    await task.destroy()
  }
  return { pages, textPages }
}

/** Collapses spacing and drops control characters; caps a page at 30k characters. */
export function cleanPageText(text: string): string {
  return text
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 30000)
}

/**
 * Draws chosen pages of a PDF as JPEG pictures (at most `max` pixels on the
 * long side), for pages that are scans with no text layer.
 */
export async function renderPdfPages(data: ArrayBuffer, pageNumbers: number[], max = 1600): Promise<{ page: number; mime: 'image/jpeg'; data: string }[]> {
  const pdfjs = await import('pdfjs-dist')
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  }
  const task = pdfjs.getDocument({ data: new Uint8Array(data) })
  const doc = await task.promise
  const out: { page: number; mime: 'image/jpeg'; data: string }[] = []
  try {
    for (const n of pageNumbers) {
      if (n < 1 || n > doc.numPages) continue
      const page = await doc.getPage(n)
      const base = page.getViewport({ scale: 1 })
      const viewport = page.getViewport({ scale: Math.min(3, max / Math.max(base.width, base.height)) })
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(viewport.width)
      canvas.height = Math.round(viewport.height)
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('This browser could not draw the PDF page.')
      ctx.fillStyle = '#fff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      await page.render({ canvasContext: ctx, viewport, canvas }).promise
      const url = canvas.toDataURL('image/jpeg', 0.85)
      out.push({ page: n, mime: 'image/jpeg', data: url.slice(url.indexOf(',') + 1) })
      page.cleanup()
    }
  } finally {
    await task.destroy()
  }
  return out
}
