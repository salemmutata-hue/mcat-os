import { FileUp, ScanText, Sparkles, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Alert, Button, Card, CardBody, Input, Select } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import { categoryTitle } from '@/data/curriculum'
import type { FoundMnemonic, Mnemonic, Topic } from '@/data/types'
import { validateMnemonic } from '@/data/validation'
import { cn } from '@/lib/cn'
import { aiRead, chunkPages, MAX_IMAGE_PAGES, quickScan, readDoc, toNewMnemonic, type ReadDoc } from './importDoc'
import { TILE_TINTS } from './mnemonics'

interface Row extends FoundMnemonic {
  pick: boolean
}

/** Upload a PDF, picture or text file of mnemonics, find them, review, save the ones you want. */
export function MnemonicImport({ topics, existing, onClose, onSaved }: { topics: Topic[]; existing: Mnemonic[]; onClose(): void; onSaved(count: number): void }) {
  const { repo } = useData()
  const input = useRef<HTMLInputElement>(null)
  const [doc, setDoc] = useState<ReadDoc | null>(null)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [topicId, setTopicId] = useState('')
  const have = new Set(existing.map((m) => m.phrase.toLowerCase().replace(/\s+/g, ' ').trim()))

  async function pick(file: File | undefined) {
    if (!file) return
    setError(null)
    setRows(null)
    setDoc(null)
    setStep('Opening the file…')
    try {
      setDoc(await readDoc(file, (d, t) => setStep(`Reading page ${d} of ${t}…`)))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
      if (input.current) input.current.value = ''
    }
  }

  function show(found: FoundMnemonic[], how: string) {
    if (!found.length) {
      setError(`${how} found no mnemonics in this file.${how === 'Quick scan' ? ' Try “Read with AI”.' : ''}`)
      return
    }
    setRows(found.map((m) => ({ ...m, pick: !have.has(m.phrase.toLowerCase().replace(/\s+/g, ' ').trim()) })))
  }

  async function runAi() {
    if (!doc) return
    setError(null)
    setStep('Starting…')
    try {
      show(await aiRead(repo, doc, setStep), 'The AI')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  function runQuick() {
    if (!doc) return
    setError(null)
    show(quickScan(doc.pages.join('\n')), 'Quick scan')
  }

  async function save() {
    if (!rows || !doc) return
    const chosen = rows.filter((r) => r.pick)
    const bad = chosen.map((r) => validateMnemonic(toNewMnemonic(r, { fileName: doc.name }))).find(Boolean)
    if (bad) return setError(bad)
    setError(null)
    let saved = 0
    try {
      for (const r of chosen) {
        setStep(`Saving ${saved + 1} of ${chosen.length}…`)
        await repo.createMnemonic(toNewMnemonic(r, { topicId: topicId || null, fileName: doc.name }))
        saved++
      }
      onSaved(saved)
    } catch (e) {
      setError(`Saved ${saved} of ${chosen.length}. ${e instanceof Error ? e.message : String(e)}`)
      setRows(rows.map((r) => (chosen.indexOf(r) >= 0 && chosen.indexOf(r) < saved ? { ...r, pick: false } : r)))
    } finally {
      setStep(null)
    }
  }

  const set = (i: number, patch: Partial<Row>) => setRows((rs) => rs && rs.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const aiCalls = doc ? chunkPages(doc.pages).length + (doc.kind === 'image' ? 1 : Math.min(doc.scannedPages.length, MAX_IMAGE_PAGES)) : 0
  const textPages = doc ? doc.pages.filter((p) => p.trim()).length : 0
  const picked = rows?.filter((r) => r.pick).length ?? 0

  return (
    <Card className="border-tint-1/40">
      <CardBody className="space-y-3 pt-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><FileUp className="size-4 text-tint-1" /> Upload mnemonics you found</h2>
          <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close upload"><X className="size-4" /></Button>
        </div>
        <p className="text-xs text-muted">A PDF, a photo or screenshot, or a text file. The file is read on this device; nothing is saved until you pick what to keep.</p>

        <div className="flex flex-wrap items-center gap-2">
          <input ref={input} type="file" accept="application/pdf,.pdf,image/jpeg,image/png,image/webp,text/plain,.txt,.md" className="sr-only" id="mnemonic-file" aria-label="Choose a file of mnemonics" onChange={(e) => void pick(e.target.files?.[0])} />
          <Button variant={doc ? 'secondary' : 'primary'} onClick={() => input.current?.click()} disabled={!!step}><FileUp className="size-4" /> {doc ? 'Choose another file' : 'Choose a file'}</Button>
          {doc && <span className="min-w-0 truncate text-sm text-ink">📄 {doc.name}</span>}
        </div>

        {doc && !rows && (
          <div className="space-y-2 rounded-xl bg-surface-2 p-3 text-sm">
            <p className="text-ink">
              {doc.kind === 'pdf' && <>{doc.pages.length} page{doc.pages.length === 1 ? '' : 's'}: {textPages} with text{doc.scannedPages.length ? `, ${doc.scannedPages.length} scanned (read as pictures${doc.scannedPages.length > MAX_IMAGE_PAGES ? `, first ${MAX_IMAGE_PAGES} only` : ''})` : ''}.</>}
              {doc.kind === 'image' && <>A picture: the AI reads it.</>}
              {doc.kind === 'text' && <>A text file.</>}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={() => void runAi()} disabled={!!step || aiCalls === 0}><Sparkles className="size-4" /> Read with AI{aiCalls > 1 ? ` (${aiCalls} requests)` : ''}</Button>
              {doc.kind !== 'image' && textPages > 0 && <Button size="sm" variant="secondary" onClick={runQuick} disabled={!!step}><ScanText className="size-4" /> Quick scan (no AI)</Button>}
            </div>
            <p className="text-xs text-muted">Quick scan only finds simple layouts like “FLAT PEG: anterior pituitary hormones” followed by “F – FSH” lines. The AI finds the rest and suggests AAMC areas.</p>
          </div>
        )}

        {step && <p className="text-sm text-muted" role="status">{step}</p>}
        {error && <Alert tone="error">{error}</Alert>}

        {rows && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink">Found {rows.length}. Untick any you don't want{rows.some((r) => have.has(r.phrase.toLowerCase().replace(/\s+/g, ' ').trim())) ? ' (ones you already have start unticked)' : ''}.</p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setRows(rows.map((r) => ({ ...r, pick: true })))}>All</Button>
                <Button size="sm" variant="ghost" onClick={() => setRows(rows.map((r) => ({ ...r, pick: false })))}>None</Button>
              </div>
            </div>
            <ul className="space-y-2">
              {rows.map((r, i) => (
                <li key={i} className={cn('rounded-xl border p-3', r.pick ? 'border-tint-1/40 bg-surface' : 'border-line bg-surface-2 opacity-70')}>
                  <div className="flex items-start gap-2">
                    <input type="checkbox" checked={r.pick} onChange={(e) => set(i, { pick: e.target.checked })} aria-label={`Keep ${r.phrase}`} className="mt-3 size-4 shrink-0 accent-[var(--color-primary)]" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Input value={r.phrase} onChange={(e) => set(i, { phrase: e.target.value })} aria-label={`Mnemonic ${i + 1}`} className="font-semibold" maxLength={500} />
                        <Input value={r.title} onChange={(e) => set(i, { title: e.target.value })} aria-label={`What mnemonic ${i + 1} is for`} maxLength={160} />
                      </div>
                      {r.parts.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {r.parts.map((p, j) => (
                            <span key={j} className={cn('rounded-lg border px-2 py-0.5 text-xs', TILE_TINTS[j % TILE_TINTS.length])}>
                              <b>{p.cue}</b>{p.meaning ? <span className="text-ink"> · {p.meaning}</span> : <span className="opacity-70"> · ?</span>}
                            </span>
                          ))}
                        </div>
                      )}
                      {(r.codes.length > 0 || r.notes) && (
                        <p className="text-xs text-muted">
                          {r.codes.map((c) => <span key={c} title={categoryTitle(c)} className="mr-1 rounded-full bg-primary-soft px-1.5 py-0.5 font-semibold text-primary">{c}</span>)}
                          {r.notes}
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <Select value={topicId} onChange={(e) => setTopicId(e.target.value)} aria-label="Link the saved ones to a topic" className="sm:w-64" disabled={!topics.length}>
                <option value="">No topic</option>
                {[...topics].sort((a, b) => a.name.localeCompare(b.name)).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
              </Select>
              <Button onClick={() => void save()} disabled={!picked || !!step}>Save {picked} to My mnemonics</Button>
            </div>
            <p className="text-xs text-muted">Check what was read before you rely on it. You can edit pieces and links later with “Edit & link”.</p>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
