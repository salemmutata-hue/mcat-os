import { Download, RotateCcw, Trash2, Upload } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Select } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { ResetPart } from '@/data/repository'
import { BACKUP_CHOICES, BACKUP_VERSION, backupEvery, downloadJson, lastExport, markExported, parseBackup, restoreLocalStorage, setBackupEvery, snapshotLocalStorage, type BackupFile } from '@/lib/backup'
import { backupSummary, type RestoreResult } from '@/data/backup'
import type { ExportData } from '@/data/repository'

/** One-tap backup of everything (database rows + this browser's settings), restore from a backup, and a reminder. */
export function DataCard({ local }: { local: boolean }) {
  const { repo } = useData()
  const [busy, setBusy] = useState(false)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState<string | null>(null)
  const [bookText, setBookText] = useState(true)
  const [last, setLast] = useState(() => lastExport())
  const [every, setEvery] = useState(() => backupEvery())
  const [file, setFile] = useState<{ name: string; data: BackupFile & ExportData } | null>(null)
  const [restored, setRestored] = useState<(RestoreResult & { settings: number }) | null>(null)

  async function backUp() {
    setBusy(true)
    setError(null)
    setSaved(null)
    try {
      const data = await repo.exportAll({ bookText, onStep: setStep })
      const file = { app: 'mcat-os', version: BACKUP_VERSION, exported_at: new Date().toISOString(), ...data, local_storage: snapshotLocalStorage() }
      downloadJson(file, `mcat-os-backup-${new Date().toISOString().slice(0, 10)}.json`)
      markExported()
      setLast(lastExport())
      const items = backupSummary(data).reduce((n, x) => n + x.count, 0)
      setSaved(`Saved ${items.toLocaleString()} items and ${Object.keys(file.local_storage).length} browser settings. Keep the file somewhere safe (for example Google Drive).`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not back up your data.')
    } finally {
      setBusy(false)
      setStep(null)
    }
  }

  async function pick(f: File | undefined) {
    setError(null)
    setRestored(null)
    setFile(null)
    if (!f) return
    try {
      setFile({ name: f.name, data: parseBackup(await f.text()) })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that file.')
    }
  }

  async function restore() {
    if (!file) return
    setBusy(true)
    setError(null)
    try {
      const { app: _app, version: _version, exported_at: _at, local_storage, ...data } = file.data
      const result = await repo.restoreAll(data as ExportData, setStep)
      const settings = restoreLocalStorage(local_storage)
      setRestored({ ...result, settings })
      setFile(null)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not restore the backup.')
    } finally {
      setBusy(false)
      setStep(null)
    }
  }

  const summary = file ? backupSummary(file.data) : []

  return (
    <Card id="data">
      <CardHeader title="Back up your data" description="One tap saves everything you have entered (plans, answers, flashcards, notes, notebooks, scores, settings) to a file you keep. Uploaded files themselves (PDFs, pictures) are not inside; keep your originals." />
      <CardBody className="space-y-4">
        <div className="space-y-2">
          <Button onClick={() => void backUp()} loading={busy && !file} disabled={busy}><Download className="size-4" /> Back up everything</Button>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-primary" checked={bookText} onChange={(e) => setBookText(e.target.checked)} disabled={busy} />
            Include the text read from my books (bigger file; lets search and the AI tutor work again without re-reading)
          </label>
          <p className="text-xs text-muted">Last backup from this browser: {last ? new Date(last).toLocaleString() : 'never'}</p>
          {saved && <Alert tone="success">{saved}</Alert>}
        </div>

        <div className="space-y-2 border-t border-line pt-4">
          <p className="text-sm font-medium">Restore from a backup</p>
          <p className="text-xs text-muted">Brings back everything in a backup file. Items already in this account are skipped, so restoring twice is safe. A backup from another account (or from local mode) is copied in as new items.</p>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-sm hover:bg-surface-2">
            <Upload className="size-4" /> Choose backup file
            <input type="file" accept=".json,application/json" className="sr-only" disabled={busy} onChange={(e) => { void pick(e.target.files?.[0]); e.target.value = '' }} />
          </label>
          {file && (
            <div className="space-y-2 rounded-lg border border-line p-3">
              <p className="text-sm"><strong>{file.name}</strong>{file.data.exported_at ? ` · made ${new Date(file.data.exported_at).toLocaleString()}` : ''}</p>
              {summary.length ? (
                <ul className="grid grid-cols-1 gap-x-4 text-xs text-muted sm:grid-cols-2">
                  {summary.map((x) => <li key={x.label}>{x.label}: {x.count.toLocaleString()}</li>)}
                </ul>
              ) : <p className="text-xs text-muted">This backup has a profile but no study items.</p>}
              {file.data.local_storage && <p className="text-xs text-muted">Browser settings: {Object.keys(file.data.local_storage).length}</p>}
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => void restore()} loading={busy}><RotateCcw className="size-4" /> Restore this backup</Button>
                <Button variant="ghost" onClick={() => setFile(null)} disabled={busy}>Cancel</Button>
              </div>
            </div>
          )}
          {restored && (
            <Alert tone={restored.problems.length ? 'warning' : 'success'}>
              <p>Restored {restored.added.toLocaleString()} items{restored.skipped ? ` (${restored.skipped.toLocaleString()} were already here and skipped)` : ''} and {restored.settings} browser settings.</p>
              {restored.problems.map((p) => <p key={p} className="mt-1 text-xs">{p}</p>)}
              <Button className="mt-2" variant="secondary" size="sm" onClick={() => window.location.reload()}>Reload the app to see it</Button>
            </Alert>
          )}
        </div>

        {busy && step && <p className="text-xs text-muted" role="status">Working on: {step}…</p>}
        {error && <Alert tone="error">{error}</Alert>}
        <Field label="Remind me to back up" hint="A reminder appears on the Dashboard.">
          {(id) => (
            <Select id={id} value={every} onChange={(e) => { const d = Number(e.target.value); setBackupEvery(d); setEvery(d) }}>
              {BACKUP_CHOICES.map((d) => <option key={d} value={d}>{d === 0 ? 'Never' : `Every ${d} days`}</option>)}
            </Select>
          )}
        </Field>
        {local && <p className="text-xs text-muted">In local mode, clearing this browser's site data deletes everything. Back up regularly.</p>}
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
