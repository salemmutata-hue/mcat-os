/**
 * Draws one page of a PDF (by link) onto a canvas with pdf.js, so a book page
 * can be shown beside a note, including on iPad, where PDFs inside frames only
 * show their first page. pdf.js asks for byte ranges, so big books don't need
 * to be downloaded in full when the server allows that.
 */
type PdfDoc = { numPages: number; getPage: (n: number) => Promise<PdfPageProxy>; destroy: () => Promise<void> }
type PdfPageProxy = {
  getViewport: (o: { scale: number }) => { width: number; height: number }
  render: (o: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number }; canvas?: HTMLCanvasElement }) => RenderTask
  cleanup: () => void
}

type RenderTask = { promise: Promise<void>; cancel: () => void }

const docs = new Map<string, Promise<PdfDoc>>()
/** The drawing in progress on each canvas, so a newer one can stop it first. */
const active = new WeakMap<HTMLCanvasElement, RenderTask>()

/** Opens (once per link) a PDF document. */
export function openPdf(url: string): Promise<PdfDoc> {
  let doc = docs.get(url)
  if (!doc) {
    doc = (async () => {
      const pdfjs = await import('pdfjs-dist')
      if (!pdfjs.GlobalWorkerOptions.workerSrc) {
        const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
        pdfjs.GlobalWorkerOptions.workerSrc = worker.default
      }
      return (await pdfjs.getDocument({ url, disableAutoFetch: true, disableStream: true }).promise) as unknown as PdfDoc
    })()
    doc.catch(() => docs.delete(url))
    docs.set(url, doc)
  }
  return doc
}

/** Draws queued per canvas: each waits for (and stops) the one before it. */
const queue = new WeakMap<HTMLCanvasElement, Promise<unknown>>()

/** Renders page `n` to fit `width` CSS pixels; returns the page count. */
export function renderPdfPage(url: string, n: number, canvas: HTMLCanvasElement, width: number): Promise<number> {
  active.get(canvas)?.cancel()
  const prev = queue.get(canvas) ?? Promise.resolve()
  const next = prev.catch(() => {}).then(() => draw(url, n, canvas, width))
  queue.set(canvas, next)
  return next
}

async function draw(url: string, n: number, canvas: HTMLCanvasElement, width: number): Promise<number> {
  const doc = await openPdf(url)
  const page = await doc.getPage(Math.min(Math.max(1, n), doc.numPages))
  const base = page.getViewport({ scale: 1 })
  const ratio = typeof window !== 'undefined' ? Math.min(2, window.devicePixelRatio || 1) : 1
  const viewport = page.getViewport({ scale: (width / base.width) * ratio })
  canvas.width = Math.floor(viewport.width)
  canvas.height = Math.floor(viewport.height)
  canvas.style.width = `${Math.floor(viewport.width / ratio)}px`
  canvas.style.height = `${Math.floor(viewport.height / ratio)}px`
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser cannot draw the page.')
  const task = page.render({ canvasContext: ctx, viewport, canvas })
  active.set(canvas, task)
  try {
    await task.promise
  } finally {
    if (active.get(canvas) === task) active.delete(canvas)
    page.cleanup()
  }
  return doc.numPages
}
