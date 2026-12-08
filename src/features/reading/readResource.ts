import { AiLimitError, type Repository } from '@/data/repository'
import type { SectionText, TagResult } from '@/data/types'
import type { NewResourceSection, Resource } from '@/data/types'
import { DriveError, downloadDriveFile } from '@/lib/googleDrive'
import { extractPdfPages, type PdfTextResult } from '@/lib/pdfText'
import { batches, splitIntoSections } from './sections'

/** Largest file the browser will try to read (bigger PDFs can run out of memory). */
export const MAX_READ_BYTES = 250 * 1024 * 1024

/** True for PDFs the app can download: imported from Drive or uploaded. */
export function canRead(r: Resource): boolean {
  const isPdf = r.mime_type === 'application/pdf' || /\.pdf$/i.test(r.title) || /\.pdf($|\?)/i.test(r.url ?? '')
  return isPdf && ((r.source === 'google_drive' && Boolean(r.external_id)) || (r.source === 'upload' && Boolean(r.storage_path)))
}

export interface ReadDeps {
  repo: Repository
  /** Returns a Google Drive token, asking the user to sign in if needed. `fresh` forces a new one. */
  getDriveToken(fresh?: boolean): Promise<string>
  extract?: (data: ArrayBuffer, onProgress?: (done: number, total: number) => void) => Promise<PdfTextResult>
  download?: (token: string, fileId: string) => Promise<ArrayBuffer>
  /** Waits between retries (replaced in tests). */
  sleep?: (ms: number) => Promise<void>
}

/** How many times to wait and retry when the per-minute AI limit is hit. */
export const MINUTE_LIMIT_RETRIES = 4

/** Error kept on a file when Gemini stayed overloaded; temporary, so it doesn't stop the run. */
export const BUSY_FAILED = 'Gemini was too busy (high demand). This file will be tried again on the next run.'

export interface ReadOutcome {
  /** paused = text saved, tagging stopped by the AI limit; the next run continues without downloading again. */
  status: 'tagged' | 'no_text' | 'failed' | 'unsupported' | 'paused'
  pages?: number
  sections?: number
  error?: string
}

async function fetchBytes(r: Resource, deps: ReadDeps): Promise<ArrayBuffer> {
  if (r.source === 'upload') return deps.repo.downloadUpload(r)
  const download = deps.download ?? downloadDriveFile
  try {
    return await download(await deps.getDriveToken(), r.external_id!)
  } catch (e) {
    if (e instanceof DriveError && e.status === 401) return download(await deps.getDriveToken(true), r.external_id!)
    throw e
  }
}

const defaultSleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/** Tags one batch, waiting and retrying when the per-minute limit is hit. Daily limits are rethrown. */
async function tagWithRetry(batch: SectionText[], deps: ReadDeps, onStep: (label: string) => void): Promise<TagResult> {
  const sleep = deps.sleep ?? defaultSleep
  for (let attempt = 0; ; attempt++) {
    try {
      return await deps.repo.tagSections(batch)
    } catch (e) {
      if (!(e instanceof AiLimitError) || e.limit === 'day') throw e
      if (attempt >= MINUTE_LIMIT_RETRIES) {
        // Still overloaded after several tries: fail this file only; the next run retries it.
        if (e.limit === 'busy') throw new Error(BUSY_FAILED)
        throw e
      }
      const wait = Math.min(Math.max(e.retryAfterSec ?? 30, 5), 90) + attempt * 10
      onStep(e.limit === 'busy' ? `Gemini is busy; trying again in ${wait} s…` : `AI limit for this minute reached; waiting ${wait} s…`)
      await sleep(wait * 1000)
    }
  }
}

/**
 * Downloads one PDF, extracts its text, saves it page by page, splits it into
 * sections, asks the AI which AAMC categories each section covers, and saves
 * the result. Failures are recorded on the resource so they show in the UI.
 */
export async function readAndTag(r: Resource, deps: ReadDeps, onStep: (label: string) => void = () => {}): Promise<ReadOutcome> {
  const { repo } = deps
  if (!canRead(r)) {
    await repo.updateResource(r.id, { text_status: 'unsupported', text_error: 'Only PDFs from Drive or uploads can be read for now.' })
    return { status: 'unsupported' }
  }
  try {
    if (r.size_bytes != null && r.size_bytes > MAX_READ_BYTES) throw new Error('This file is larger than 250 MB, too big to read in the browser.')
    // Text saved by an earlier run (stopped by the AI limit): continue without downloading again.
    let pages = r.text_status === 'read' || r.text_status === 'failed' ? await repo.listPages(r.id) : []
    if (pages.length === 0) {
      onStep('Downloading…')
      const bytes = await fetchBytes(r, deps)
      onStep('Reading text…')
      const result = await (deps.extract ?? extractPdfPages)(bytes, (done, total) => onStep(`Reading page ${done} of ${total}…`))
      if (result.textPages === 0) {
        await repo.updateResource(r.id, { text_status: 'no_text', page_count: result.pages.length, text_error: 'No text layer (scanned pages). Text recognition (OCR) is not available yet.', text_read_at: new Date().toISOString() })
        return { status: 'no_text', pages: result.pages.length }
      }
      pages = result.pages
      onStep('Saving text…')
      await repo.savePages(r.id, pages)
      await repo.updateResource(r.id, { text_status: 'read', page_count: pages.length, text_error: null, text_read_at: new Date().toISOString() })
    }
    const sections = splitIntoSections(pages)
    const tagged: NewResourceSection[] = []
    const groups = batches(sections)
    for (let b = 0; b < groups.length; b++) {
      onStep(`Tagging with AI (${b + 1} of ${groups.length})…`)
      let result: TagResult
      try {
        result = await tagWithRetry(groups[b], deps, onStep)
      } catch (e) {
        if (!(e instanceof AiLimitError)) throw e
        await repo.updateResource(r.id, { text_status: 'read', page_count: pages.length, text_error: e.message.slice(0, 500) })
        return { status: 'paused', pages: pages.length, error: e.message }
      }
      groups[b].forEach((s, i) => {
        const t = result.sections.find((x) => x.index === i)
        tagged.push({ start_page: s.start_page, end_page: s.end_page, heading: t?.heading ?? null, category_codes: t?.codes ?? [], tagged_by: 'ai', model: result.model })
      })
    }
    await repo.saveSections(r.id, tagged)
    await repo.updateResource(r.id, { text_status: 'tagged', page_count: pages.length, text_error: null, text_read_at: new Date().toISOString() })
    return { status: 'tagged', pages: pages.length, sections: tagged.length }
  } catch (e) {
    const error = (e instanceof Error ? e.message : String(e)).slice(0, 500)
    try {
      await repo.updateResource(r.id, { text_status: 'failed', text_error: error })
    } catch {
      /* the original error is what matters */
    }
    return { status: 'failed', error }
  }
}
