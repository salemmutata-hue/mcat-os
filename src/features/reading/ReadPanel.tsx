import { BookOpenCheck, Square } from 'lucide-react'
import { useRef, useState } from 'react'
import { Alert, Badge, Button } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { Resource } from '@/data/types'
import { env } from '@/lib/env'
import { requestDriveToken } from '@/lib/googleDrive'
import { BUSY_FAILED, canRead, readAndTag, type ReadDeps, type ReadOutcome } from './readResource'

type RowState = { label: string; outcome?: ReadOutcome }

/**
 * Reads the user's PDFs and tags each section with AAMC categories. Runs in
 * the browser one file at a time; only short samples of each section go to
 * the AI (through the server), and every call is logged with its token count.
 */
export function ReadPanel({ resources, onDone, onClose, deps }: { resources: Resource[]; onDone(): void; onClose(): void; deps?: Partial<ReadDeps> }) {
  const { repo } = useData()
  const [rows, setRows] = useState<Record<string, RowState>>({})
  const [running, setRunning] = useState(false)
  const [includeDone, setIncludeDone] = useState(false)
  const stop = useRef(false)
  const token = useRef<string | null>(null)

  const readable = resources.filter(canRead)
  const done = readable.filter((r) => r.text_status === 'tagged' || r.text_status === 'no_text')
  const todo = includeDone ? readable : readable.filter((r) => !done.includes(r))
  const notReadable = resources.length - readable.length

  if (repo.kind !== 'supabase') {
    return <Alert tone="warning" title="Reading needs the synced version">The AI runs on the server, so this only works when you are signed in (not in local mode).</Alert>
  }

  async function run() {
    stop.current = false
    setRunning(true)
    const fullDeps: ReadDeps = {
      repo,
      getDriveToken: async (fresh) => {
        if (!fresh && token.current) return token.current
        token.current = await requestDriveToken(env.googleClientId)
        return token.current
      },
      ...deps,
    }
    let lastError: string | undefined
    for (const r of todo) {
      if (stop.current) break
      const set = (s: RowState) => setRows((all) => ({ ...all, [r.id]: s }))
      set({ label: 'Starting…' })
      const outcome = await readAndTag(r, fullDeps, (label) => set({ label }))
      set({ label: '', outcome })
      // The AI limit was reached: later files would hit it too. Their text is kept for the next run.
      if (outcome.status === 'paused') break
      // The same error twice in a row is a setup problem, not a file problem: stop instead of failing every file.
      // (Gemini being busy is temporary and doesn't count.)
      if (outcome.status === 'failed' && outcome.error !== BUSY_FAILED && outcome.error === lastError) break
      lastError = outcome.status === 'failed' && outcome.error !== BUSY_FAILED ? outcome.error : undefined
      // A billing or setup problem will fail every file; stop early.
      if (outcome.status === 'failed' && /balance|billing|not set up|not deployed|rejected|sign in|no longer available|is not found for API version/i.test(outcome.error ?? '')) break
    }
    setRunning(false)
    onDone()
  }

  const outcomes = Object.values(rows).map((r) => r.outcome).filter(Boolean) as ReadOutcome[]
  const tagged = outcomes.filter((o) => o.status === 'tagged').length
  const failed = outcomes.filter((o) => o.status === 'failed').length
  const paused = outcomes.find((o) => o.status === 'paused')

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Reads your PDFs page by page and tags each chapter with the AAMC content categories, keeping the real page numbers. The text is saved privately in your account so questions can be written from it later. Only short samples of each chapter are sent to Gemini.
      </p>
      <ul className="grid gap-2 text-sm sm:grid-cols-3">
        <li className="rounded-lg border border-line p-3"><span className="block text-lg font-semibold text-ink">{readable.length}</span><span className="text-muted">PDFs that can be read</span></li>
        <li className="rounded-lg border border-line p-3"><span className="block text-lg font-semibold text-ink">{done.length}</span><span className="text-muted">already read</span></li>
        <li className="rounded-lg border border-line p-3"><span className="block text-lg font-semibold text-ink">{notReadable}</span><span className="text-muted">other files (Docs, zips, links) skipped for now</span></li>
      </ul>
      <p className="text-xs text-muted">
        Cost: free on Gemini's free tier (it has daily limits; if one is reached, reading pauses and the next run continues where it stopped), or about 1–2 cents per textbook on the paid tier. Files that failed are tried again on the next run, without downloading them again. Real usage is shown in Settings → AI usage. Drive files need a Google sign-in once per hour.
      </p>
      {done.length > 0 && (
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={includeDone} onChange={(e) => setIncludeDone(e.target.checked)} disabled={running} /> Read already-read files again
        </label>
      )}
      {Object.keys(rows).length > 0 && (
        <ul className="max-h-80 divide-y divide-line overflow-y-auto rounded-lg border border-line" aria-label="Reading progress">
          {todo.filter((r) => rows[r.id]).map((r) => {
            const s = rows[r.id]
            const o = s.outcome
            return (
              <li key={r.id} className="flex flex-wrap items-center gap-x-2 gap-y-1 px-3 py-2 text-sm">
                <span className="min-w-0 flex-1 truncate text-ink">{r.title}</span>
                {o ? (
                  <Badge tone={o.status === 'tagged' ? 'primary' : o.status === 'failed' ? 'danger' : 'accent'}>
                    {o.status === 'tagged' ? `${o.pages} pages · ${o.sections} sections` : o.status === 'no_text' ? 'No text (scanned)' : o.status === 'unsupported' ? 'Not a PDF' : o.status === 'paused' ? 'Text saved · tagging paused' : 'Failed'}
                  </Badge>
                ) : (
                  <span className="text-xs text-muted">{s.label}</span>
                )}
                {o?.error && <span className={o.status === 'paused' ? 'w-full text-xs text-muted' : 'w-full text-xs text-danger'}>{o.error}</span>}
              </li>
            )
          })}
        </ul>
      )}
      {!running && outcomes.length > 0 && (
        <Alert tone={failed ? 'error' : paused ? 'warning' : 'success'}>
          Read and tagged {tagged} file{tagged === 1 ? '' : 's'}{failed ? `; ${failed} failed (reasons above)` : ''}.
          {paused && ` Paused: ${paused.error} Files not finished yet stay in the list for next time.`}
        </Alert>
      )}
      <div className="flex justify-end gap-2">
        {running ? (
          <Button variant="secondary" onClick={() => (stop.current = true)}><Square className="size-4" /> Stop after this file</Button>
        ) : (
          <Button variant="ghost" onClick={onClose}>Close</Button>
        )}
        <Button onClick={run} loading={running} disabled={running || todo.length === 0}>
          <BookOpenCheck className="size-4" /> Read &amp; tag {todo.length} file{todo.length === 1 ? '' : 's'}
        </Button>
      </div>
    </div>
  )
}
