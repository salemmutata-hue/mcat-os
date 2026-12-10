import { FolderUp, Upload } from 'lucide-react'
import { useState } from 'react'
import { useData } from '@/data/DataProvider'
import { signInToDriveForUploads } from '@/lib/driveToken'
import { cn } from '@/lib/cn'
import { uploadFileToDrive, uploadFolder } from './driveUpload'
import { Alert, Badge, Button, Field, Input, Select } from '@/components/ui'
import { labelOf, RESOURCE_KINDS, SUBJECTS } from '@/data/catalog'
import { MAX_UPLOAD_BYTES } from '@/data/repository'
import type { Resource, Topic, UploadMeta } from '@/data/types'
import { formatBytes, sha256Hex } from '@/lib/hash'
import { guessKind, guessSubject, titleFromName } from './driveClassify'
import { normalizeName } from './duplicates'

const ACCEPT = '.pdf,.doc,.docx,.ppt,.pptx,.txt,.epub,.png,.jpg,.jpeg,.xlsx,.csv,.apkg'

/** Folder names for a file picked as part of a folder ("MCAT/Biology/x.pdf" → ["MCAT", "Biology"]). */
function folderParts(file: File): string[] {
  const rel = (file as File & { webkitRelativePath?: string }).webkitRelativePath ?? ''
  return rel.split('/').slice(0, -1).filter(Boolean)
}

type Status = 'ready' | 'too_big' | 'duplicate' | 'uploading' | 'done' | 'failed'
export type UploadDest = 'drive' | 'supabase'
const DEST_KEY = 'mcat-os:upload-destination'
interface Row {
  file: File
  status: Status
  note?: string
}

/** Uploads files from this computer into private storage as resources. */
export function UploadForm({
  existing,
  topics,
  fixedTopicId,
  available,
  onUpload,
  onClose,
  signIn = signInToDriveForUploads,
  driveFetch,
}: {
  existing: Resource[]
  topics?: Topic[]
  fixedTopicId?: string
  /** False in local mode, where there is no storage. */
  available: boolean
  onUpload(file: File, meta: UploadMeta & { checksum?: string | null }): Promise<{ ok: boolean; error?: string }>
  onClose(): void
  /** Replaced in tests. */
  signIn?: () => Promise<string>
  driveFetch?: typeof fetch
}) {
  const { repo } = useData()
  const [rows, setRows] = useState<Row[]>([])
  const [topicId, setTopicId] = useState(fixedTopicId ?? '')
  const [running, setRunning] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dest, setDestState] = useState<UploadDest>(() => {
    try {
      return localStorage.getItem(DEST_KEY) === 'supabase' ? 'supabase' : 'drive'
    } catch {
      return 'drive'
    }
  })
  function setDest(d: UploadDest) {
    setDestState(d)
    try {
      localStorage.setItem(DEST_KEY, d)
    } catch {
      /* not remembered */
    }
  }
  const tooBig = (f: File) => dest === 'supabase' && f.size > MAX_UPLOAD_BYTES

  function choose(files: FileList | null) {
    // Skip hidden/system files that come along with a folder (".DS_Store", "desktop.ini").
    const picked = [...(files ?? [])].filter((f) => !/^\.|^desktop\.ini$|^thumbs\.db$/i.test(f.name))
    const sigs = new Set(existing.filter((r) => r.size_bytes != null).map((r) => `${r.size_bytes}|${normalizeName(r.title)}`))
    setRows(
      picked.map((file) =>
        sigs.has(`${file.size}|${normalizeName(file.name)}`)
          ? { file, status: 'duplicate', note: 'Already in your library (same name and size). Skipped.' }
          : { file, status: 'ready' },
      ),
    )
  }

  const set = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)))

  async function start() {
    setError(null)
    setRunning(true)
    let drive: { token: string; folderId: string } | null = null
    if (dest === 'drive') {
      try {
        // Sign-in first, while this is still the click (browsers block the window otherwise).
        const token = await signIn()
        drive = { token, folderId: await uploadFolder(token, driveFetch) }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
        setRunning(false)
        return
      }
    }
    const known = new Set(existing.map((r) => r.checksum).filter(Boolean))
    for (let i = 0; i < rows.length; i++) {
      const { file, status } = rows[i]
      if (status !== 'ready' && status !== 'failed') continue
      if (tooBig(file)) continue
      set(i, { status: 'uploading', note: undefined })
      let checksum: string | null = null
      try {
        checksum = `sha256:${await sha256Hex(file)}`
      } catch {
        /* fingerprint is optional */
      }
      if (checksum && known.has(checksum)) {
        set(i, { status: 'duplicate', note: 'Identical to a file already in your library. Skipped.' })
        continue
      }
      const folders = folderParts(file)
      const meta = {
        title: titleFromName(file.name).slice(0, 200),
        kind: guessKind(file.name, folders, file.type),
        subject: guessSubject(file.name, ...[...folders].reverse()),
        folder_path: folders.length ? folders.join(' / ').slice(0, 1000) : null,
        topic_id: topicId || null,
        checksum,
      }
      let res: { ok: boolean; error?: string }
      if (drive) {
        try {
          await uploadFileToDrive(file, meta, { repo, token: drive.token, folderId: drive.folderId, fetch: driveFetch })
          res = { ok: true }
        } catch (e) {
          res = { ok: false, error: e instanceof Error ? e.message : String(e) }
        }
      } else res = await onUpload(file, meta)
      if (res.ok && checksum) known.add(checksum)
      set(i, res.ok ? { status: 'done' } : { status: 'failed', note: res.error ?? 'Upload failed.' })
    }
    setRunning(false)
  }

  const pending = rows.filter((r) => (r.status === 'ready' || r.status === 'failed') && !tooBig(r.file)).length
  const destBtn = (d: UploadDest, title: string, text: string) => (
    <button type="button" role="radio" aria-checked={dest === d} onClick={() => setDest(d)} disabled={running}
      className={cn('flex-1 rounded-lg border p-3 text-left text-sm', dest === d ? 'border-primary bg-primary-soft' : 'border-line hover:bg-surface-2')}>
      <span className="block font-semibold text-ink">{title}</span>
      <span className="block text-xs text-muted">{text}</span>
    </button>
  )
  const done = rows.filter((r) => r.status === 'done').length

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row" role="radiogroup" aria-label="Where to keep the files">
        {destBtn('drive', '📁 My Google Drive (recommended)', 'Goes into a "MCAT OS" folder in your Drive: 15 GB free, no size limit per file. Google asks once to let MCAT OS add files (it can only see files it made).')}
        {destBtn('supabase', '🔒 App storage', "Private Supabase storage: 1 GB in total on the free plan, up to 50 MB per file.")}
      </div>
      {dest === 'supabase' && !available && (
        <Alert tone="warning" title="App storage needs the synced version">
          Files are stored in your Supabase account, so this only works when you're signed in (not in local mode). Pick My Google Drive instead.
        </Alert>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Choose files" hint="Select several at once with Ctrl/Cmd or Shift.">
          {(id) => <Input id={id} type="file" multiple accept={ACCEPT} className="h-auto py-2" onChange={(e) => choose(e.target.files)} disabled={running} />}
        </Field>
        <Field label={<span className="inline-flex items-center gap-1"><FolderUp className="size-4" /> Or choose a whole folder</span>} hint="Includes subfolders; folder names are used to guess type and subject.">
          {(id) => <Input id={id} type="file" multiple {...{ webkitdirectory: '', directory: '' }} className="h-auto py-2" onChange={(e) => choose(e.target.files)} disabled={running} />}
        </Field>
      </div>
      {!fixedTopicId && topics && (
        <Field label="Topic for these files">
          {(id) => (
            <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
              <option value="">No topic</option>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
      )}
      {rows.length > 0 && (
        <ul className="divide-y divide-line rounded-lg border border-line" aria-label="Files to upload">
          {rows.map((r, i) => {
            const folders = folderParts(r.file)
            const kind = guessKind(r.file.name, folders, r.file.type)
            const subject = guessSubject(r.file.name, ...[...folders].reverse())
            return (
              <li key={`${r.file.name}-${i}`} className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 text-sm">
                <span className="min-w-0 flex-1 truncate text-ink">{r.file.name}</span>
                <span className="text-xs text-muted">{formatBytes(r.file.size)}</span>
                <Badge>{labelOf(RESOURCE_KINDS, kind)}</Badge>
                {subject && <Badge tone="primary">{labelOf(SUBJECTS, subject)}</Badge>}
                <Badge tone={r.status === 'done' ? 'primary' : r.status === 'failed' || (r.status === 'ready' && tooBig(r.file)) ? 'danger' : r.status === 'duplicate' ? 'accent' : 'neutral'}>
                  {r.status === 'ready' && tooBig(r.file) ? 'Too large' : { ready: 'Ready', too_big: 'Too large', duplicate: 'Duplicate', uploading: 'Uploading…', done: dest === 'drive' ? 'In your Drive' : 'Uploaded', failed: 'Failed' }[r.status]}
                </Badge>
                {folders.length > 0 && <span className="w-full truncate text-xs text-muted">{folders.join(' / ')}</span>}
                {r.status === 'ready' && tooBig(r.file) && <span className="w-full text-xs text-muted">Over 50 MB, the app storage limit. Pick My Google Drive to keep it there.</span>}
                {r.note && <span className="w-full text-xs text-muted">{r.note}</span>}
              </li>
            )
          })}
        </ul>
      )}
      {done > 0 && !running && <Alert tone="success">Uploaded {done} file{done === 1 ? '' : 's'}.</Alert>}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose} disabled={running}>Close</Button>
        <Button onClick={start} loading={running} disabled={pending === 0 || (dest === 'supabase' && !available)}><Upload className="size-4" /> Upload {pending || ''} file{pending === 1 ? '' : 's'}</Button>
      </div>
    </div>
  )
}
