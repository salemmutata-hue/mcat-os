import { Download, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Select } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { ResetPart } from '@/data/repository'
import { BACKUP_CHOICES, backupEvery, downloadJson, lastExport, markExported, setBackupEvery } from '@/lib/backup'

/** Exports everything as JSON, with a reminder to do it regularly. */
export function DataCard({ local }: { local: boolean }) {
  const { repo } = useData()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [last, setLast] = useState(() => lastExport())
  const [every, setEvery] = useState(() => backupEvery())

  async function exportData() {
    setBusy(true)
    setError(null)
    try {
      const data = await repo.exportAll()
      downloadJson({ exported_at: new Date().toISOString(), app: 'mcat-os', version: 1, ...data }, `mcat-os-export-${new Date().toISOString().slice(0, 10)}.json`)
      markExported()
      setLast(lastExport())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not export your data.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card id="data">
      <CardHeader title="Your data" description="Download everything you have entered, as JSON. Uploaded files (PDFs, pictures) are not inside; they stay in your library." />
      <CardBody className="space-y-3">
        <Button variant="secondary" onClick={() => void exportData()} loading={busy}><Download className="size-4" /> Export data</Button>
        <p className="text-xs text-muted">Last export from this browser: {last ? new Date(last).toLocaleString() : 'never'}</p>
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Remind me to back up" hint="A reminder appears on the Dashboard.">
          {(id) => (
            <Select id={id} value={every} onChange={(e) => { const d = Number(e.target.value); setBackupEvery(d); setEvery(d) }}>
              {BACKUP_CHOICES.map((d) => <option key={d} value={d}>{d === 0 ? 'Never' : `Every ${d} days`}</option>)}
            </Select>
          )}
        </Field>
        {local && <p className="text-xs text-muted">In local mode, clearing this browser's site data deletes everything. Export regularly.</p>}
      </CardBody>
    </Card>
  )
}

/** Deletes the account and all of its data, after typing DELETE. */
export function DeleteAccountCard({ local }: { local: boolean }) {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [typed, setTyped] = useState('')
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const what = local ? 'everything saved in this browser' : 'your account, every task, note, question, flashcard, exam and notebook, and all uploaded files'

  async function remove() {
    setError(null)
    setStep('Starting…')
    try {
      await repo.deleteAccount(setStep)
      invalidate()
      if (local) window.location.assign('/')
      else navigate('/login', { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not delete the account.')
      setStep(null)
    }
  }

  return (
    <Card className="border-danger/40">
      <CardHeader title={local ? 'Erase local data' : 'Delete account'} description={`Permanently deletes ${what}. This cannot be undone. Export your data first if you may want it.`} />
      <CardBody className="space-y-3">
        {!open ? (
          <Button variant="danger" onClick={() => setOpen(true)}><Trash2 className="size-4" /> {local ? 'Erase local data…' : 'Delete my account…'}</Button>
        ) : (
          <>
            <Field label='Type DELETE to confirm'>
              {(id) => <Input id={id} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />}
            </Field>
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" onClick={() => void remove()} disabled={typed !== 'DELETE' || Boolean(step)} loading={Boolean(step)}>
                <Trash2 className="size-4" /> {local ? 'Erase everything' : 'Delete everything'}
              </Button>
              <Button variant="ghost" onClick={() => { setOpen(false); setTyped('') }} disabled={Boolean(step)}>Cancel</Button>
            </div>
            {step && <p className="text-sm text-muted" role="status">{step}</p>}
          </>
        )}
        {error && <Alert tone="error">{error}</Alert>}
      </CardBody>
    </Card>
  )
}

const RESET_PARTS: { id: ResetPart; label: string; hint: string }[] = [
  { id: 'tasks', label: 'Study plan', hint: 'Every planner task, including schedules you built.' },
  { id: 'sessions', label: 'Study log', hint: 'Every logged study session and timer.' },
  { id: 'answers', label: 'Answers to practice sets, timed tests and exams', hint: 'The questions stay; your answers, scores and exams are cleared, and sets reopen.' },
  { id: 'attempts', label: 'Logged questions and Mistake Notebook', hint: 'Questions you logged by hand and every mistake entry.' },
  { id: 'learned', label: 'Learned check-offs', hint: 'Topics go back to not learned. The topics themselves stay.' },
  { id: 'goals', label: 'Goals and milestones', hint: 'Every goal and its countdown.' },
  { id: 'reflections', label: 'Daily check-ins', hint: 'Every coach check-in (how you felt, what you learned).' },
  { id: 'scores', label: 'Logged scores', hint: 'Every full-length score you typed into the Score Log, with its debrief.' },
]

/** Clears chosen study records after testing, after typing RESET. Books, notes, notebooks and flashcards are never touched. */
export function ResetDataCard() {
  const { repo, invalidate } = useData()
  const [picked, setPicked] = useState<ResetPart[]>([])
  const [typed, setTyped] = useState('')
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  async function reset() {
    setError(null)
    setDone(null)
    setStep('Starting…')
    try {
      await repo.resetData(picked, setStep)
      invalidate()
      setDone(`Cleared: ${RESET_PARTS.filter((p) => picked.includes(p.id)).map((p) => p.label.toLowerCase()).join(', ')}.`)
      setPicked([])
      setTyped('')
    } catch (e) {
      setError(`${e instanceof Error ? e.message : 'Could not reset.'} Anything listed before the error was already cleared.`)
    } finally {
      setStep(null)
    }
  }

  return (
    <Card className="border-accent/40">
      <CardHeader title="Reset my test data" description="Start fresh after trying things out. Pick what to clear. Your books, notes, notebooks, flashcards, topics and question files are never touched. This cannot be undone, so export your data first if you may want it." />
      <CardBody className="space-y-3">
        <fieldset className="space-y-2">
          <legend className="sr-only">What to clear</legend>
          {RESET_PARTS.map((p) => (
            <label key={p.id} className="flex items-start gap-2 text-sm">
              <input type="checkbox" className="mt-1" checked={picked.includes(p.id)} disabled={Boolean(step)} onChange={(e) => setPicked(e.target.checked ? [...picked, p.id] : picked.filter((x) => x !== p.id))} />
              <span><span className="font-medium text-ink">{p.label}</span><span className="block text-xs text-muted">{p.hint}</span></span>
            </label>
          ))}
        </fieldset>
        {picked.length > 0 && (
          <>
            <Field label="Type RESET to confirm">
              {(id) => <Input id={id} value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />}
            </Field>
            <Button variant="danger" onClick={() => void reset()} disabled={typed !== 'RESET' || Boolean(step)} loading={Boolean(step)}>
              <RotateCcw className="size-4" /> Clear {picked.length} thing{picked.length === 1 ? '' : 's'}
            </Button>
          </>
        )}
        {step && <p className="text-sm text-muted" role="status">{step}</p>}
        {done && <Alert tone="success">{done}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </CardBody>
    </Card>
  )
}
