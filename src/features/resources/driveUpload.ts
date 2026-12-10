import type { Repository } from '@/data/repository'
import type { Resource, UploadMeta } from '@/data/types'
import { ensureUploadFolder, uploadToDrive } from '@/lib/googleDrive'
import { keepBook } from '@/features/reader/bookFile'

type Fetch = typeof fetch
const FOLDER_KEY = 'mcat-os:drive-upload-folder'

function savedFolder(): string | null {
  try {
    return localStorage.getItem(FOLDER_KEY)
  } catch {
    return null
  }
}

/** The "MCAT OS" folder in your Drive (remembered on this device). */
export async function uploadFolder(token: string, fetchFn: Fetch = fetch): Promise<string> {
  const id = await ensureUploadFolder(token, fetchFn, savedFolder())
  try {
    localStorage.setItem(FOLDER_KEY, id)
  } catch {
    /* not remembered; found again next time */
  }
  return id
}

/**
 * Puts a file from this computer into your Drive's "MCAT OS" folder and adds
 * it to the library as a Drive book. Only the link and details are saved in
 * your account; the file itself lives in Drive. PDFs are also kept on this
 * device so the reader opens them straight away.
 */
export async function uploadFileToDrive(
  file: File,
  meta: UploadMeta & { checksum?: string | null },
  deps: { repo: Repository; token: string; folderId: string; fetch?: Fetch },
): Promise<Resource> {
  const f = await uploadToDrive(deps.token, file, deps.folderId, deps.fetch)
  const resource = await deps.repo.createResource({
    title: meta.title ?? file.name,
    url: f.webViewLink,
    kind: meta.kind,
    subject: meta.subject,
    topic_id: meta.topic_id,
    description: meta.description,
    folder_path: meta.folder_path ? `MCAT OS / ${meta.folder_path}`.slice(0, 1000) : 'MCAT OS',
    source: 'google_drive',
    external_id: f.id,
    mime_type: f.mimeType || file.type || null,
    size_bytes: file.size,
    checksum: meta.checksum ?? null,
  })
  if (resource.mime_type === 'application/pdf' && file.size <= 250 * 1024 * 1024) {
    await keepBook(resource.id, await file.arrayBuffer()).catch(() => {})
  }
  return resource
}
