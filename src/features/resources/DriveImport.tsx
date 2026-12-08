import { CloudDownload, FolderOpen } from 'lucide-react'
import { useState } from 'react'
import { Alert, Badge, Button, Field, Input } from '@/components/ui'
import { labelOf, RESOURCE_KINDS, SUBJECTS } from '@/data/catalog'
import type { NewResource, Resource } from '@/data/types'
import { env } from '@/lib/env'
import { getFolderName, listFolderTree, parseFolderId, requestDriveToken } from '@/lib/googleDrive'
import { toNewResource } from './driveClassify'

const FOLDER_KEY = 'mcat-os:drive-folder'

type Step =
  | { name: 'idle' }
  | { name: 'working'; label: string }
  | { name: 'preview'; rootName: string; items: NewResource[]; fresh: NewResource[]; folders: number; truncated: boolean }
  | { name: 'done'; added: number; skipped: number; updated: number }

/**
 * Lists a Google Drive folder (names, types, links; no file contents) and
 * imports the files as resources, with suggested type and subject.
 */
export function DriveImport({
  existing,
  onImport,
  onClose,
  clientId = env.googleClientId,
  deps = { requestDriveToken, getFolderName, listFolderTree },
}: {
  existing: Resource[]
  onImport(items: NewResource[]): Promise<{ added: number; skipped: number; updated: number } | undefined>
  onClose(): void
  clientId?: string
  deps?: { requestDriveToken: typeof requestDriveToken; getFolderName: typeof getFolderName; listFolderTree: typeof listFolderTree }
}) {
  const [link, setLink] = useState(() => localStorage.getItem(FOLDER_KEY) ?? '')
  const [step, setStep] = useState<Step>({ name: 'idle' })
  const [error, setError] = useState<string | null>(null)

  if (!clientId) {
    return (
      <Alert tone="warning" title="Google Drive isn't connected yet">
        This needs a free Google sign-in setup (a Google Cloud “Client ID”). Until it's added, paste links with “Add link” or “Add several”.
      </Alert>
    )
  }

  async function scan() {
    setError(null)
    const folderId = parseFolderId(link)
    if (!folderId) {
      setError('Paste the link to a Google Drive folder (it contains “/folders/”).')
      return
    }
    localStorage.setItem(FOLDER_KEY, link.trim())
    try {
      setStep({ name: 'working', label: 'Waiting for Google sign-in…' })
      const token = await deps.requestDriveToken(clientId)
      setStep({ name: 'working', label: 'Reading folder…' })
      const rootName = await deps.getFolderName(token, folderId)
      const tree = await deps.listFolderTree(token, folderId, { onProgress: (n) => setStep({ name: 'working', label: `Listing files… ${n} found` }) })
      const items = tree.files.map((f) => toNewResource(f, rootName))
      const have = new Set(existing.filter((r) => r.source === 'google_drive').map((r) => r.external_id))
      setStep({ name: 'preview', rootName, items, fresh: items.filter((i) => !have.has(i.external_id ?? null)), folders: tree.folders, truncated: tree.truncated })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong while reading Google Drive.')
      setStep({ name: 'idle' })
    }
  }

  async function runImport(items: NewResource[]) {
    setError(null)
    setStep({ name: 'working', label: `Saving ${items.length} file${items.length === 1 ? '' : 's'}…` })
    const result = await onImport(items)
    if (result) setStep({ name: 'done', ...result })
    else setStep({ name: 'idle' })
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Lists every file in a Drive folder (including subfolders and shortcuts) and adds each one as a resource. Only names, file types and links are read, not the files themselves. Type and subject are guessed from file and folder names; you can change them afterwards.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <Field label="Google Drive folder link" className="flex-1">
          {(id) => <Input id={id} type="url" placeholder="https://drive.google.com/drive/folders/…" value={link} onChange={(e) => setLink(e.target.value)} />}
        </Field>
        <Button onClick={scan} loading={step.name === 'working'} disabled={step.name === 'working'}>
          <FolderOpen className="size-4" /> {step.name === 'preview' || step.name === 'done' ? 'Scan again' : 'Connect & scan'}
        </Button>
      </div>

      {step.name === 'working' && <p role="status" className="text-sm text-muted">{step.label}</p>}
      {error && <Alert tone="error">{error}</Alert>}

      {step.name === 'preview' && (
        <div className="space-y-3">
          <p className="text-sm text-ink">
            <strong>{step.rootName}</strong>: {step.items.length} file{step.items.length === 1 ? '' : 's'} in {step.folders + 1} folder{step.folders ? 's' : ''}.{' '}
            {step.fresh.length === step.items.length ? 'All are new.' : `${step.fresh.length} new, ${step.items.length - step.fresh.length} already in your library.`}
          </p>
          {step.truncated && <Alert tone="warning">The folder is very large, so the list stopped early. Import this part, then scan a subfolder for the rest.</Alert>}
          {step.fresh.length > 0 && (
            <ul className="max-h-80 divide-y divide-line overflow-y-auto rounded-lg border border-line" aria-label="Files to import">
              {step.fresh.slice(0, 300).map((r) => (
                <li key={r.external_id} className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 text-sm">
                  <span className="min-w-0 flex-1 truncate text-ink" title={r.title}>{r.title}</span>
                  <Badge>{labelOf(RESOURCE_KINDS, r.kind)}</Badge>
                  {r.subject && <Badge tone="primary">{labelOf(SUBJECTS, r.subject)}</Badge>}
                  <span className="w-full truncate text-xs text-muted">{r.folder_path}</span>
                </li>
              ))}
              {step.fresh.length > 300 && <li className="px-3 py-2 text-xs text-muted">…and {step.fresh.length - 300} more</li>}
            </ul>
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            {step.fresh.length === 0 ? (
              <Button onClick={() => runImport(step.items)}><CloudDownload className="size-4" /> Update file details</Button>
            ) : (
              <Button onClick={() => runImport(step.items)}>
                <CloudDownload className="size-4" /> Import {step.fresh.length} file{step.fresh.length === 1 ? '' : 's'}
              </Button>
            )}
          </div>
        </div>
      )}

      {step.name === 'done' && (
        <Alert tone="success">
          Imported {step.added} resource{step.added === 1 ? '' : 's'}{step.skipped ? ` (${step.skipped} were already there${step.updated ? `, ${step.updated} got updated file details` : ''})` : ''}. Scan again any time to pick up new files.
        </Alert>
      )}
    </div>
  )
}
