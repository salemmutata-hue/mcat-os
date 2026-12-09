import { FileUp, PenTool, Plus, Trash2 } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, Field, Select, Spinner } from '@/components/ui'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import type { CanvasLayout, CanvasPaper } from '@/data/types'
import { canvasNoteUrl } from '@/features/notes/noteIndex'
import { importPdfAsNote } from './images'
import { emptyContent } from './model'

const LAYOUTS: { id: CanvasLayout; label: string }[] = [
  { id: 'portrait', label: 'Pages, portrait' },
  { id: 'landscape', label: 'Pages, landscape' },
  { id: 'infinite', label: 'Endless whiteboard' },
]

/** Where the list's notes live: a notebook, a topic (from anywhere), or Personal notes (not in a notebook). */
export type NotesScope = { notebookId: string } | { topicId: string } | { personal: true }

/** Handwritten notes of a notebook, a topic, or Personal notes: open, create (paged or endless), or import a PDF to write on. */
export function NotesPanel({ scope, description = 'Write with Apple Pencil, type, and add pictures.' }: { scope: NotesScope; description?: string }) {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const key = 'notebookId' in scope ? `nb:${scope.notebookId}` : 'topicId' in scope ? `topic:${scope.topicId}` : 'personal'
  const q = useRepoQuery(`canvas-notes:${key}`, async (r) => {
    if ('notebookId' in scope) return r.listCanvasNotes(scope.notebookId)
    const all = await r.listAllCanvasNotes()
    return 'topicId' in scope ? all.filter((n) => n.topic_id === scope.topicId) : all.filter((n) => !n.notebook_id)
  })
  const place = 'notebookId' in scope ? { notebook_id: scope.notebookId } : 'topicId' in scope ? { topic_id: scope.topicId } : {}
  const [layout, setLayout] = useState<CanvasLayout>('portrait')
  const [paper, setPaper] = useState<CanvasPaper>('lined')
  const [creating, setCreating] = useState(false)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [confirm, setConfirm] = useState<string | null>(null)
  const pdfInput = useRef<HTMLInputElement>(null)
  const remove = useMutation((r, id: string) => r.deleteCanvasNote(id))
  const notes = q.data ?? []

  async function create() {
    setError(null)
    try {
      const n = notes.length + 1
      const note = await repo.createCanvasNote({ ...place, title: `Note ${n}`, layout, paper, content: emptyContent(layout) })
      invalidate()
      navigate(canvasNoteUrl(note))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  async function importPdf(file: File | undefined) {
    if (!file) return
    setError(null)
    setStep('Starting…')
    try {
      const note = await importPdfAsNote(repo, file, place, setStep)
      invalidate()
      navigate(canvasNoteUrl(note))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  return (
    <Card>
      <CardHeader
        title="Handwritten notes"
        icon={<PenTool className="size-4" />}
        description={description}
        action={<Button size="sm" variant="ghost" onClick={() => setCreating((v) => !v)} aria-label="New handwritten note"><Plus className="size-4" aria-hidden /></Button>}
      />
      <CardBody className="space-y-3">
        {(error || remove.error || q.error) && <Alert tone="error">{error ?? remove.error ?? q.error?.message}</Alert>}
        {creating && (
          <div className="space-y-2 rounded-lg border border-line bg-surface-2 p-2">
            <Field label="Layout">
              {(id) => (
                <Select id={id} value={layout} onChange={(e) => setLayout(e.target.value as CanvasLayout)}>
                  {LAYOUTS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
                </Select>
              )}
            </Field>
            <Field label="Paper">
              {(id) => (
                <Select id={id} value={paper} onChange={(e) => setPaper(e.target.value as CanvasPaper)}>
                  <option value="blank">Blank</option>
                  <option value="lined">Lined</option>
                  <option value="grid">Grid</option>
                  <option value="dotted">Dotted</option>
                </Select>
              )}
            </Field>
            <Button size="sm" onClick={create}>Create note</Button>
          </div>
        )}
        {q.loading && !q.data ? (
          <Spinner />
        ) : notes.length === 0 ? (
          <p className="text-sm text-muted">No handwritten notes yet.</p>
        ) : (
          <ul className="space-y-1">
            {notes.map((n) => (
              <li key={n.id} className="flex items-center gap-2">
                <Link to={canvasNoteUrl(n)} className="min-w-0 flex-1 rounded px-1.5 py-1 hover:bg-surface-2">
                  <span className="block truncate text-sm text-ink">{n.title}</span>
                  <span className="text-xs text-muted">{LAYOUTS.find((l) => l.id === n.layout)?.label} · {new Date(n.updated_at).toLocaleDateString()}</span>
                </Link>
                {confirm === n.id ? (
                  <span className="flex items-center gap-1 text-xs">
                    <button className="text-danger hover:underline" onClick={async () => { await remove.run(n.id); setConfirm(null) }}>Delete</button>
                    <button className="text-muted hover:underline" onClick={() => setConfirm(null)}>Keep</button>
                  </span>
                ) : (
                  <button onClick={() => setConfirm(n.id)} className="text-muted hover:text-danger" aria-label={`Delete ${n.title}`}><Trash2 className="size-3.5" aria-hidden /></button>
                )}
              </li>
            ))}
          </ul>
        )}
        <Button size="sm" variant="secondary" onClick={() => pdfInput.current?.click()} loading={step !== null}>
          <FileUp className="size-4" aria-hidden /> Import a PDF to write on
        </Button>
        <input ref={pdfInput} type="file" accept="application/pdf" hidden onChange={(e) => { void importPdf(e.target.files?.[0]); e.target.value = '' }} />
        {step && <p className="text-xs text-muted">{step}</p>}
        <p className="text-xs text-muted">For GoodNotes pages: in GoodNotes, Share → Export → PDF, then import the file here.</p>
      </CardBody>
    </Card>
  )
}
