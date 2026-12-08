import { FolderUp, Upload } from 'lucide-react'
import { useState } from 'react'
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
}: {
  existing: Resource[]
  topics?: Topic[]
  fixedTopicId?: string
  /** False in local mode, where there is no storage. */
  available: boolean
  onUpload(file: File, meta: UploadMeta & { checksum?: string | null }): Promise<{ ok: boolean; error?: string }>
  onClose(): void
}) {
  const [rows, setRows] = useState<Row[]>([])
  const [topicId, setTopicId] = useState(fixedTopicId ?? '')
  const [running, setRunning] = useState(false)

  if (!available) {
    return (
      <Alert tone="warning" title="Uploads need the synced version">
        Files are stored privately in your Supabase account, so uploading only works when you're signed in (not in local mode). You can still import from Google Drive or paste links.
      </Alert>
    )
  }

  function choose(files: FileList | null) {
    // Skip hidden/system files that come along with a folder (".DS_Store", "desktop.ini").
    const picked = [...(files ?? [])].filter((f) => !/^\.|^desktop\.ini$|^thumbs\.db$/i.test(f.name))
    const sigs = new Set(existing.filter((r) => r.size_bytes != null).map((r) => `${r.size_bytes}|${normalizeName(r.title)}`))
    setRows(
      picked.map((file) =>
        file.size > MAX_UPLOAD_BYTES
          ? { file, status: 'too_big', note: 'Over 50 MB, the free plan limit. Keep it in Drive and import from there.' }
          : sigs.has(`${file.size}|${normalizeName(file.name)}`)
            ? { file, status: 'duplicate', note: 'Already in your library (same name and size). Skipped.' }
            : { file, status: 'ready' },
      ),
    )
  }

  const set = (i: number, patch: Partial<Row>) => setRows((rs) => rs.map((r, j) => (j === i ? { ...r, ...patch } : r)))

  async function start() {
    setRunning(true)
    const known = new Set(existing.map((r) => r.checksum).filter(Boolean))
    for (let i = 0; i < rows.length; i++) {
      const { file, status } = rows[i]
      if (status !== 'ready' && status !== 'failed') continue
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
      const res = await onUpload(file, {
        title: titleFromName(file.name).slice(0, 200),
        kind: guessKind(file.name, folders, file.type),
        subject: guessSubject(file.name, ...[...folders].reverse()),
        folder_path: folders.length ? folders.join(' / ').slice(0, 1000) : null,
        topic_id: topicId || null,
        checksum,
      })
      if (res.ok && checksum) known.add(checksum)
      set(i, res.ok ? { status: 'done' } : { status: 'failed', note: res.error ?? 'Upload failed.' })
    }
    setRunning(false)
  }

  const pending = rows.filter((r) => r.status === 'ready' || r.status === 'failed').length
  const done = rows.filter((r) => r.status === 'done').length

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">Files are stored privately in your account (only you can open them) and count toward the free plan's 1 GB. Up to 50 MB per file.</p>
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
                <Badge tone={r.status === 'done' ? 'primary' : r.status === 'failed' || r.status === 'too_big' ? 'danger' : r.status === 'duplicate' ? 'accent' : 'neutral'}>
                  {{ ready: 'Ready', too_big: 'Too large', duplicate: 'Duplicate', uploading: 'Uploading…', done: 'Uploaded', failed: 'Failed' }[r.status]}
                </Badge>
                {folders.length > 0 && <span className="w-full truncate text-xs text-muted">{folders.join(' / ')}</span>}
                {r.note && <span className="w-full text-xs text-muted">{r.note}</span>}
              </li>
            )
          })}
        </ul>
      )}
      {done > 0 && !running && <Alert tone="success">Uploaded {done} file{done === 1 ? '' : 's'}.</Alert>}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose} disabled={running}>Close</Button>
        <Button onClick={start} loading={running} disabled={pending === 0}><Upload className="size-4" /> Upload {pending || ''} file{pending === 1 ? '' : 's'}</Button>
      </div>
    </div>
  )
}
