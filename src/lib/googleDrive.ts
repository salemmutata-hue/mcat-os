/**
 * Minimal Google Drive client that runs entirely in the browser.
 *
 * Sign-in uses Google Identity Services' token flow: Google shows its own
 * consent window and hands back a short-lived (about 1 hour) read-only access
 * token. The token is kept in memory only and never stored or sent to our
 * database. Only file names, types, folders and links are read here; file
 * contents are not downloaded.
 */

export const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.readonly'
const GIS_SRC = 'https://accounts.google.com/gsi/client'
export const FOLDER_MIME = 'application/vnd.google-apps.folder'
const SHORTCUT_MIME = 'application/vnd.google-apps.shortcut'

/** Limits so a huge or looping folder tree can't run forever. */
export const MAX_FILES = 5000
export const MAX_DEPTH = 10

export class DriveError extends Error {
  status?: number
  /** popup_blocked: the browser refused the Google window because it wasn't opened from a click. */
  code?: 'popup_blocked' | 'popup_closed'
  constructor(message: string, status?: number, code?: DriveError['code']) {
    super(message)
    this.name = 'DriveError'
    this.status = status
    this.code = code
  }
}

/** Extracts a folder id from a Drive folder link (or accepts a bare id). */
export function parseFolderId(input: string): string | null {
  const text = input.trim()
  const m = text.match(/\/folders\/([A-Za-z0-9_-]{10,})/) ?? text.match(/[?&]id=([A-Za-z0-9_-]{10,})/)
  if (m) return m[1]
  return /^[A-Za-z0-9_-]{10,}$/.test(text) ? text : null
}

interface TokenResponse {
  access_token?: string
  error?: string
  error_description?: string
}
interface GoogleOauth2 {
  initTokenClient(config: {
    client_id: string
    scope: string
    callback: (r: TokenResponse) => void
    error_callback?: (e: { type?: string; message?: string }) => void
  }): { requestAccessToken(overrides?: { prompt?: string }): void }
}
declare global {
  interface Window {
    google?: { accounts?: { oauth2?: GoogleOauth2 } }
  }
}

let gisLoading: Promise<GoogleOauth2> | null = null

function loadGis(): Promise<GoogleOauth2> {
  if (window.google?.accounts?.oauth2) return Promise.resolve(window.google.accounts.oauth2)
  gisLoading ??= new Promise<GoogleOauth2>((resolve, reject) => {
    const script = document.createElement('script')
    script.src = GIS_SRC
    script.async = true
    script.onload = () => (window.google?.accounts?.oauth2 ? resolve(window.google.accounts.oauth2) : reject(new DriveError('Google sign-in did not load.')))
    script.onerror = () => {
      gisLoading = null
      reject(new DriveError('Could not load Google sign-in. Check your connection or ad blocker and try again.'))
    }
    document.head.appendChild(script)
  })
  return gisLoading
}

/** Opens Google's consent window and resolves with a read-only access token. */
export function requestDriveToken(clientId: string): Promise<string> {
  return requestGoogleToken(clientId, DRIVE_SCOPE)
}

/** Opens Google's consent window for `scope` (space-separated) and resolves with a short-lived access token. */
export async function requestGoogleToken(clientId: string, scope: string): Promise<string> {
  const oauth2 = await loadGis()
  return new Promise((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: clientId,
      scope,
      callback: (r) => {
        if (r.access_token) resolve(r.access_token)
        else reject(new DriveError(r.error === 'access_denied' ? 'Google access was not granted.' : `Google sign-in failed: ${r.error_description ?? r.error ?? 'unknown error'}.`))
      },
      error_callback: (e) =>
        reject(
          e.type === 'popup_closed'
            ? new DriveError('The Google window was closed before access was granted.', undefined, 'popup_closed')
            : e.type === 'popup_failed_to_open'
              ? new DriveError('The browser blocked the Google window. Allow pop-ups for this site and try again.', undefined, 'popup_blocked')
              : new DriveError(`Google sign-in failed${e.message ? `: ${e.message}` : '.'}`),
        ),
    })
    client.requestAccessToken()
  })
}

export interface DriveFile {
  id: string
  name: string
  mimeType: string
  webViewLink: string
  /** Present for uploaded binary files (not native Google Docs). */
  md5Checksum?: string
  size?: number
  /** Folder names from the scanned root down to this file's folder. */
  path: string[]
}

interface ApiFile {
  id: string
  name: string
  mimeType: string
  webViewLink?: string
  md5Checksum?: string
  size?: string
  shortcutDetails?: { targetId: string; targetMimeType: string }
}

type Fetch = typeof fetch

async function api<T>(token: string, path: string, params: Record<string, string>, fetchFn: Fetch): Promise<T> {
  const url = `https://www.googleapis.com/drive/v3/${path}?${new URLSearchParams(params)}`
  const res = await fetchFn(url, { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) {
    let detail = ''
    try {
      detail = ((await res.json()) as { error?: { message?: string } }).error?.message ?? ''
    } catch {
      /* body was not JSON */
    }
    const msg =
      res.status === 401 ? 'Your Google sign-in expired. Connect again.'
      : res.status === 403 ? `Google refused access${detail ? `: ${detail}` : ''}. Make sure the Drive API is enabled and you are signed in with the account that owns the folder.`
      : res.status === 404 ? 'That folder was not found. Check the link, and that it belongs to (or is shared with) the Google account you signed in with.'
      : `Google Drive error ${res.status}${detail ? `: ${detail}` : ''}.`
    throw new DriveError(msg, res.status)
  }
  return (await res.json()) as T
}

/** Reads the root folder's name. */
export async function getFolderName(token: string, folderId: string, fetchFn: Fetch = fetch): Promise<string> {
  const f = await api<ApiFile>(token, `files/${folderId}`, { fields: 'id,name,mimeType', supportsAllDrives: 'true' }, fetchFn)
  if (f.mimeType !== FOLDER_MIME) throw new DriveError('That link is a file, not a folder. Paste the link to the folder.')
  return f.name
}

/**
 * Lists every file under a folder, following subfolders and shortcuts.
 * Returns the files plus whether the listing was cut short by the limits.
 */
export async function listFolderTree(
  token: string,
  rootId: string,
  options: { fetchFn?: Fetch; onProgress?(count: number): void } = {},
): Promise<{ files: DriveFile[]; folders: number; truncated: boolean }> {
  const fetchFn = options.fetchFn ?? fetch
  const files: DriveFile[] = []
  const visited = new Set<string>([rootId])
  const queue: { id: string; path: string[] }[] = [{ id: rootId, path: [] }]
  let folders = 0
  let truncated = false

  while (queue.length) {
    const { id, path } = queue.shift()!
    let pageToken: string | undefined
    do {
      const page = await api<{ files: ApiFile[]; nextPageToken?: string }>(
        token,
        'files',
        {
          q: `'${id}' in parents and trashed = false`,
          fields: 'nextPageToken, files(id, name, mimeType, webViewLink, md5Checksum, size, shortcutDetails)',
          pageSize: '1000',
          orderBy: 'folder,name',
          supportsAllDrives: 'true',
          includeItemsFromAllDrives: 'true',
          ...(pageToken ? { pageToken } : {}),
        },
        fetchFn,
      )
      for (const f of page.files ?? []) {
        const targetId = f.shortcutDetails?.targetId ?? f.id
        const mime = f.mimeType === SHORTCUT_MIME ? (f.shortcutDetails?.targetMimeType ?? '') : f.mimeType
        if (mime === FOLDER_MIME) {
          if (visited.has(targetId)) continue
          visited.add(targetId)
          folders++
          if (path.length + 1 >= MAX_DEPTH) {
            truncated = true
            continue
          }
          queue.push({ id: targetId, path: [...path, f.name] })
        } else {
          if (visited.has(targetId)) continue
          visited.add(targetId)
          if (files.length >= MAX_FILES) {
            truncated = true
            continue
          }
          files.push({
            id: targetId,
            name: f.name,
            mimeType: mime,
            webViewLink: f.webViewLink ?? `https://drive.google.com/file/d/${targetId}/view`,
            // Shortcuts don't carry the target's checksum or size.
            ...(f.mimeType !== SHORTCUT_MIME && f.md5Checksum ? { md5Checksum: f.md5Checksum.toLowerCase() } : {}),
            ...(f.mimeType !== SHORTCUT_MIME && f.size ? { size: Number(f.size) } : {}),
            path,
          })
        }
      }
      options.onProgress?.(files.length)
      pageToken = page.nextPageToken
    } while (pageToken)
  }
  return { files, folders, truncated }
}

/** Downloads a Drive file's bytes (binary files such as PDFs, not native Google Docs). */
export async function downloadDriveFile(token: string, fileId: string, fetchFn: Fetch = fetch): Promise<ArrayBuffer> {
  const res = await fetchFn(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    throw new DriveError(
      res.status === 401 ? 'Your Google sign-in expired. Start again to sign in.'
      : res.status === 403 ? 'Google refused to download this file (it may be shared with download turned off).'
      : res.status === 404 ? 'This file is no longer in your Drive.'
      : `Google Drive error ${res.status} while downloading.`,
      res.status,
    )
  }
  return res.arrayBuffer()
}

/** Lets the app create files in your Drive and see only the files it created (not the rest of your Drive). */
export const DRIVE_FILE_SCOPE = 'https://www.googleapis.com/auth/drive.file'
/** The folder in your Drive that uploads from this computer go into. */
export const UPLOAD_FOLDER_NAME = 'MCAT OS'

async function driveJson<T>(res: Response, action: string): Promise<T> {
  if (!res.ok) {
    let detail = ''
    try {
      detail = ((await res.json()) as { error?: { message?: string } }).error?.message ?? ''
    } catch {
      /* no body */
    }
    throw new DriveError(
      res.status === 401 ? 'Your Google sign-in expired. Try again to sign in.'
      : res.status === 403 && /insufficient|scope/i.test(detail) ? 'Google did not give permission to save files to your Drive. Try again and tick the box that lets MCAT OS add files.'
      : res.status === 403 && /quota|storage/i.test(detail) ? 'Your Google Drive is full.'
      : `Google Drive error ${res.status} while trying to ${action}${detail ? `: ${detail}` : '.'}`,
      res.status,
    )
  }
  return res.json() as Promise<T>
}

/** Finds the "MCAT OS" folder the app made in your Drive, or makes it. */
export async function ensureUploadFolder(token: string, fetchFn: Fetch = fetch, known?: string | null): Promise<string> {
  const auth = { Authorization: `Bearer ${token}` }
  if (known) {
    const res = await fetchFn(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(known)}?fields=id,trashed&supportsAllDrives=true`, { headers: auth })
    if (res.ok && !((await res.json()) as { trashed?: boolean }).trashed) return known
  }
  const q = `name = '${UPLOAD_FOLDER_NAME}' and mimeType = '${FOLDER_MIME}' and 'root' in parents and trashed = false`
  const list = await driveJson<{ files: { id: string }[] }>(
    await fetchFn(`https://www.googleapis.com/drive/v3/files?${new URLSearchParams({ q, fields: 'files(id)', spaces: 'drive' })}`, { headers: auth }),
    'find the MCAT OS folder',
  )
  if (list.files[0]) return list.files[0].id
  const made = await driveJson<{ id: string }>(
    await fetchFn('https://www.googleapis.com/drive/v3/files?fields=id', {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: UPLOAD_FOLDER_NAME, mimeType: FOLDER_MIME, parents: ['root'] }),
    }),
    'make the MCAT OS folder',
  )
  return made.id
}

export interface UploadedDriveFile {
  id: string
  name: string
  mimeType: string
  webViewLink: string
  size?: string
}

/** Uploads one file into a Drive folder (resumable upload, so big books work). */
export async function uploadToDrive(token: string, file: File, folderId: string, fetchFn: Fetch = fetch): Promise<UploadedDriveFile> {
  const type = file.type || 'application/octet-stream'
  const start = await fetchFn('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,mimeType,webViewLink,size', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': type, 'X-Upload-Content-Length': String(file.size) },
    body: JSON.stringify({ name: file.name, parents: [folderId] }),
  })
  if (!start.ok) await driveJson(start, `upload ${file.name}`)
  const session = start.headers.get('Location')
  if (!session) throw new DriveError(`Google Drive did not start the upload of ${file.name}. Try again.`)
  const done = await fetchFn(session, { method: 'PUT', headers: { 'Content-Type': type }, body: file })
  const f = await driveJson<UploadedDriveFile>(done, `upload ${file.name}`)
  return { ...f, webViewLink: f.webViewLink ?? `https://drive.google.com/file/d/${f.id}/view` }
}
