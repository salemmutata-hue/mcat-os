/**
 * Thin wrapper over pdf.js for the reader: open a book from its bytes, draw a
 * page onto a canvas and lay the invisible text layer over it, so words can
 * be selected and highlighted.
 */
export type Viewport = { width: number; height: number; scale: number }
export type RenderTask = { promise: Promise<void>; cancel: () => void }
export interface PdfPage {
  getViewport(o: { scale: number }): Viewport
  render(o: { canvasContext: CanvasRenderingContext2D; viewport: Viewport; canvas?: HTMLCanvasElement }): RenderTask
  getTextContent(): Promise<unknown>
  cleanup(): void
}
export interface PdfBook {
  numPages: number
  getPage(n: number): Promise<PdfPage>
  destroy(): Promise<void>
}

async function lib() {
  const pdfjs = await import('pdfjs-dist')
  if (!pdfjs.GlobalWorkerOptions.workerSrc) {
    const worker = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default
  }
  return pdfjs
}

export async function openBook(bytes: ArrayBuffer): Promise<PdfBook> {
  const pdfjs = await lib()
  // pdf.js takes ownership of the buffer it is given, so pass a copy and keep ours.
  const task = pdfjs.getDocument({ data: new Uint8Array(bytes.slice(0)) })
  const doc = (await task.promise) as unknown as PdfBook
  // pdf.js 6 dropped destroy() from the document (it lives on the loading task now).
  // Without it, leaving the reader threw and blanked the whole app.
  if (typeof (doc as Partial<PdfBook>).destroy !== 'function') (doc as { destroy: () => Promise<void> }).destroy = () => task.destroy()
  return doc
}

/** Draws a page to fit `width` CSS pixels and lays the text layer on top. Returns a function that stops it. */
export function drawPage(page: PdfPage, canvas: HTMLCanvasElement, textDiv: HTMLDivElement, width: number): { done: Promise<void>; cancel: () => void } {
  let cancelled = false
  let task: RenderTask | null = null
  let textLayer: { render(): Promise<void>; cancel(): void } | null = null
  const done = (async () => {
    const base = page.getViewport({ scale: 1 })
    const scale = width / base.width
    const ratio = Math.min(2, window.devicePixelRatio || 1)
    const viewport = page.getViewport({ scale: scale * ratio })
    canvas.width = Math.floor(viewport.width)
    canvas.height = Math.floor(viewport.height)
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('This browser cannot draw the page.')
    task = page.render({ canvasContext: ctx, viewport, canvas })
    await task.promise
    if (cancelled) return
    const pdfjs = await lib()
    textDiv.replaceChildren()
    textDiv.style.setProperty('--total-scale-factor', String(scale))
    textDiv.style.setProperty('--scale-factor', String(scale))
    textLayer = new pdfjs.TextLayer({ textContentSource: (await page.getTextContent()) as never, container: textDiv, viewport: page.getViewport({ scale }) as never })
    if (cancelled) return
    await textLayer.render()
  })()
  return {
    done: done.catch((e) => {
      if (cancelled) return
      throw e
    }),
    cancel: () => {
      cancelled = true
      task?.cancel()
      textLayer?.cancel()
    },
  }
}
