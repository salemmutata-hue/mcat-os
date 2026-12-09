import { Shapes } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, EmptyState } from '@/components/ui'
import { labelOf, RESOURCE_KINDS, type ResourceKind } from '@/data/catalog'
import type { Resource } from '@/data/types'
import { suggestKindChanges } from './driveClassify'

/**
 * Re-sorts file types from names and folders (e.g. "MCAT Prep Books Uworld" →
 * textbook, "QBANK", 题目, (Q&A) → question bank). Shows every change first;
 * nothing is changed until the user applies it.
 */
export function KindTidyPanel({ resources, onApply }: { resources: Resource[]; onApply(changes: { id: string; kind: ResourceKind }[]): Promise<boolean> }) {
  const changes = suggestKindChanges(resources)
  const [skipped, setSkipped] = useState<Set<string>>(new Set())
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<number | null>(null)
  const chosen = changes.filter((c) => !skipped.has(c.resource.id))

  async function apply() {
    setBusy(true)
    const ok = await onApply(chosen.map((c) => ({ id: c.resource.id, kind: c.to })))
    setBusy(false)
    if (ok) setDone(chosen.length)
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Checks each file's name and the folders it sits in. Review books (e.g. a "Prep Books" folder, "UWorld MCAT Biology") become textbooks; QBANK folders, 题目/答案 and (Q)/(Q&amp;A) files become question banks. Nothing changes until you press Apply, and you can still edit any file's type by hand.
      </p>
      {done != null && <Alert tone="success">Updated {done} file type{done === 1 ? '' : 's'}.</Alert>}
      {changes.length === 0 ? (
        <EmptyState compact icon={<Shapes className="size-6" />} title="All file types look right">Every file's type matches what its name and folders say.</EmptyState>
      ) : (
        <>
          <ul className="max-h-96 divide-y divide-line overflow-y-auto rounded-lg border border-line" aria-label="Suggested type changes">
            {changes.map((c) => (
              <li key={c.resource.id} className="flex items-start gap-3 px-3 py-2 text-sm">
                <input
                  type="checkbox"
                  className="mt-1 accent-forest-700"
                  aria-label={`Change ${c.resource.title}`}
                  checked={!skipped.has(c.resource.id)}
                  onChange={(e) => setSkipped((s) => { const n = new Set(s); if (e.target.checked) n.delete(c.resource.id); else n.add(c.resource.id); return n })}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{c.resource.title}</p>
                  <p className="text-xs text-muted">
                    {labelOf(RESOURCE_KINDS, c.resource.kind)} → <span className="font-medium text-ink">{labelOf(RESOURCE_KINDS, c.to)}</span> · {c.reason}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex justify-end">
            <Button onClick={() => void apply()} loading={busy} disabled={busy || chosen.length === 0}>Apply {chosen.length} change{chosen.length === 1 ? '' : 's'}</Button>
          </div>
        </>
      )}
    </div>
  )
}
