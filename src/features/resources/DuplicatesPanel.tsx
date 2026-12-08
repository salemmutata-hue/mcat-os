import { CopyCheck } from 'lucide-react'
import { useState } from 'react'
import { Alert, Badge, Button, EmptyState } from '@/components/ui'
import type { Resource } from '@/data/types'
import { formatBytes } from '@/lib/hash'
import { findDuplicateGroups, REASON_LABEL } from './duplicates'
import { resourceProvider } from './provider'

const SOURCE_LABEL = { google_drive: 'Google Drive', youtube: 'YouTube', web: 'Web', upload: 'Uploaded' } as const

/**
 * Lists groups of resources that look like the same material and lets the
 * user remove extra copies from the library. Removing a Drive or web resource
 * never touches the original file; removing an upload deletes the stored copy.
 */
export function DuplicatesPanel({ resources, onRemove, onClose }: { resources: Resource[]; onRemove(ids: string[]): Promise<boolean>; onClose(): void }) {
  const groups = findDuplicateGroups(resources)
  const [busy, setBusy] = useState<string | null>(null)
  const [removed, setRemoved] = useState(0)
  const hasFingerprints = resources.some((r) => r.checksum)

  async function remove(key: string, ids: string[]) {
    setBusy(key)
    if (await onRemove(ids)) setRemoved((n) => n + ids.length)
    setBusy(null)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Compares file fingerprints, links, sizes and names. Removing a copy only takes it out of MCAT OS; files in your Google Drive are never changed. Uploaded copies are deleted from MCAT OS storage.
      </p>
      {!hasFingerprints && resources.some((r) => r.source === 'google_drive') && (
        <Alert tone="info">For exact matches on Drive files, run “Import from Drive” → Scan again once. It adds file fingerprints and sizes to what you already imported.</Alert>
      )}
      {removed > 0 && <Alert tone="success">Removed {removed} extra cop{removed === 1 ? 'y' : 'ies'}.</Alert>}
      {groups.length === 0 ? (
        <EmptyState compact icon={<CopyCheck className="size-6" />} title="No duplicates found">Nothing in your library looks like a copy of something else.</EmptyState>
      ) : (
        <>
          <p className="text-sm text-ink">{groups.length} group{groups.length === 1 ? '' : 's'} of possible duplicates. The oldest copy is listed first.</p>
          <ul className="space-y-3" aria-label="Duplicate groups">
            {groups.map((g) => {
              const key = g.items.map((i) => i.id).join(',')
              const [keep, ...extras] = g.items
              const exact = g.reason !== 'similar_name'
              return (
                <li key={key} className="rounded-lg border border-line p-3">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <Badge tone={exact ? 'danger' : 'accent'}>{REASON_LABEL[g.reason]}</Badge>
                    <Button size="sm" variant="secondary" loading={busy === key} onClick={() => remove(key, extras.map((e) => e.id))}>
                      Keep first, remove {extras.length}
                    </Button>
                  </div>
                  <ul className="divide-y divide-line">
                    {g.items.map((r) => (
                      <li key={r.id} className="flex items-start justify-between gap-3 py-2 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-ink">{r.title}{r === keep && <span className="ml-2 text-xs font-normal text-muted">(kept)</span>}</p>
                          <p className="truncate text-xs text-muted">
                            {SOURCE_LABEL[resourceProvider(r)]}
                            {r.size_bytes != null && ` · ${formatBytes(r.size_bytes)}`}
                            {r.folder_path && ` · ${r.folder_path}`}
                          </p>
                        </div>
                        {r !== keep && (
                          <button className="shrink-0 rounded px-2 py-1 text-xs text-danger hover:bg-danger-soft" disabled={busy !== null} onClick={() => remove(r.id, [r.id])} aria-label={`Remove ${r.title} from ${r.folder_path ?? 'library'}`}>
                            Remove
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </li>
              )
            })}
          </ul>
        </>
      )}
      <div className="flex justify-end"><Button variant="ghost" onClick={onClose}>Close</Button></div>
    </div>
  )
}
