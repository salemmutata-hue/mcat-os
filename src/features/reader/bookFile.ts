import type { Repository } from '@/data/repository'
import type { Resource } from '@/data/types'
import { DriveError, downloadDriveFile } from '@/lib/googleDrive'
import { cachedDriveToken, forgetDriveToken } from '@/lib/driveToken'

/**
 * Gets a book's PDF bytes for the reader. A copy is kept in the browser's own
 * storage (Cache Storage, on this device only), so a book opens instantly the
 * second time and doesn't need Google sign-in again.
 */

const CACHE = 'mcat-os-books-v1'
const key = (id: string) => `/__books/${id}`

/** True for books the reader can open: PDFs imported from Drive or uploaded. */
export function canOpenInReader(r: Pick<Resource, 'mime_type' | 'title' | 'url' | 'source' | 'external_id' | 'storage_path'>): boolean {
  const isPdf = r.mime_type === 'application/pdf' || /\.pdf$/i.test(r.title) || /\.pdf($|\?)/i.test(r.url ?? '')
  return isPdf && ((r.source === 'google_drive' && Boolean(r.external_id)) || (r.source === 'upload' && Boolean(r.storage_path)))
}

/** Where a book opens in the app: optionally at a page, or at a tagged section (pages `page`–`end`). */
export function readerUrl(resourceId: string, page?: number | null, end?: number | null): string {
  if (!page) return `/library/${resourceId}/read`
  return `/library/${resourceId}/read?page=${page}${end && end > page ? `&end=${end}` : ''}`
}

async function openCache(): Promise<Cache | null> {
  try {
    return typeof caches === 'undefined' ? null : await caches.open(CACHE)
  } catch {
    return null
  }
}

export async function cachedBook(id: string): Promise<ArrayBuffer | null> {
  const cache = await openCache()
  const hit = await cache?.match(key(id)).catch(() => undefined)
  return hit ? hit.arrayBuffer() : null
}

/** Keeps a copy of a book on this device (for example right after uploading it). */
export async function keepBook(id: string, bytes: ArrayBuffer) {
  const cache = await openCache()
  // Full storage or private browsing: the book still opens, it just isn't kept.
  await cache?.put(key(id), new Response(bytes.slice(0), { headers: { 'content-type': 'application/pdf' } })).catch(() => {})
}

/** Removes this device's saved copy (the book itself is untouched). */
export async function forgetBook(id: string) {
  const cache = await openCache()
  await cache?.delete(key(id)).catch(() => false)
}

export class NeedsDriveSignIn extends Error {
  constructor() {
    super('Sign in to Google to open this book from your Drive.')
  }
}

/** Loads the book: this device's copy, else Drive (needs a fresh token) or your uploads. */
export async function loadBook(r: Resource, repo: Repository, deps: { download?: typeof downloadDriveFile } = {}): Promise<ArrayBuffer> {
  const hit = await cachedBook(r.id)
  if (hit) return hit
  let bytes: ArrayBuffer
  if (r.source === 'upload') bytes = await repo.downloadUpload(r)
  else {
    const token = cachedDriveToken()
    if (!token) throw new NeedsDriveSignIn()
    try {
      bytes = await (deps.download ?? downloadDriveFile)(token, r.external_id!)
    } catch (e) {
      if (e instanceof DriveError && e.status === 401) {
        forgetDriveToken()
        throw new NeedsDriveSignIn()
      }
      throw e
    }
  }
  await keepBook(r.id, bytes)
  return bytes
}
