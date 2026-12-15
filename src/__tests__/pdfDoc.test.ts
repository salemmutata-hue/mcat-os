import { describe, expect, it, vi } from 'vitest'

const taskDestroy = vi.fn(async () => {})
vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: { workerSrc: 'worker.js' },
  getDocument: () => ({ promise: Promise.resolve({ numPages: 3, getPage: async () => ({}) }), destroy: taskDestroy }),
}))

describe('openBook', () => {
  it('can always be closed, even though pdf.js 6 moved destroy() to the loading task', async () => {
    const { openBook } = await import('@/features/reader/pdfDoc')
    const book = await openBook(new ArrayBuffer(8))
    expect(book.numPages).toBe(3)
    await book.destroy()
    expect(taskDestroy).toHaveBeenCalledTimes(1)
  })
})
