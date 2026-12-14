import { FileUp, ScanText, Sparkles, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Alert, Button, Card, CardBody, Input, Select } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import type { FoundEquation } from '@/data/types'
import { TeX } from '@/features/notebooks/MathText'
import { chunkPages, MAX_IMAGE_PAGES, readDoc, readWithAi, type ReadDoc } from '@/lib/docImport'
import { cn } from '@/lib/cn'
import { newId } from '@/lib/id'
import { equationQuickScan, SECTION_LABEL, texKey, toMyEquation, type Equation, type EqSection } from './equations'

interface Row extends FoundEquation {
  pick: boolean
}

const SECTIONS = Object.keys(SECTION_LABEL) as EqSection[]

/** Upload a PDF, picture or text file of equations, find them, review, add the ones you want to your drills. */
export function EquationImport({ existing, onClose, onSave }: { existing: Equation[]; onClose(): void; onSave(added: Equation[]): Promise<void> }) {
  const { repo } = useData()
  const input = useRef<HTMLInputElement>(null)
  const [doc, setDoc] = useState<ReadDoc | null>(null)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const have = new Set(existing.map((e) => texKey(e.tex)))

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

  function show(found: FoundEquation[], how: string) {
    const seen = new Set<string>()
    const unique = found.filter((e) => !seen.has(texKey(e.tex)) && seen.add(texKey(e.tex)))
    if (!unique.length) {
      setError(`${how} found no equations in this file.${how === 'Quick scan' ? ' Try “Read with AI”.' : ''}`)
      return
    }
    setRows(unique.map((e) => ({ ...e, pick: !have.has(texKey(e.tex)) })))
  }

  async function runAi() {
    if (!doc) return
    setError(null)
    setStep('Starting…')
    try {
      show(await readWithAi(doc, async (req) => (await repo.extractEquations(req)).equations, setStep), 'The AI')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  async function save() {
    if (!rows || !doc) return
    const chosen = rows.filter((r) => r.pick && r.name.trim() && r.tex.trim())
    setError(null)
    setStep('Saving…')
    try {
      await onSave(chosen.map((r) => toMyEquation(r, doc.name, newId())))
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setStep(null)
    }
  }

  const set = (i: number, patch: Partial<Row>) => setRows((rs) => rs && rs.map((r, j) => (j === i ? { ...r, ...patch } : r)))
  const aiCalls = doc ? chunkPages(doc.pages).length + (doc.kind === 'image' ? 1 : Math.min(doc.scannedPages.length, MAX_IMAGE_PAGES)) : 0
  const textPages = doc ? doc.pages.filter((p) => p.trim()).length : 0
  const picked = rows?.filter((r) => r.pick).length ?? 0

  return (
    <Card className="mb-4 border-tint-1/40">
      <CardBody className="space-y-3 pt-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink"><FileUp className="size-4 text-tint-1" /> Upload equations to drill</h2>
          <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close upload"><X className="size-4" /></Button>
        </div>
        <p className="text-xs text-muted">An equation sheet as a PDF, a photo or screenshot, or a text file. The file is read on this device; nothing is added until you pick what to keep.</p>

        <div className="flex flex-wrap items-center gap-2">
          <input ref={input} type="file" accept="application/pdf,.pdf,image/jpeg,image/png,image/webp,text/plain,.txt,.md" className="sr-only" id="equation-file" aria-label="Choose a file of equations" onChange={(e) => void pick(e.target.files?.[0])} />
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
              {doc.kind !== 'image' && textPages > 0 && <Button size="sm" variant="secondary" onClick={() => { setError(null); show(equationQuickScan(doc.pages.join('\n')), 'Quick scan') }} disabled={!!step}><ScanText className="size-4" /> Quick scan (no AI)</Button>}
            </div>
            <p className="text-xs text-muted">Quick scan finds lines like “Ideal gas law: PV = nRT” and keeps the file's own text. The AI also reads scanned pages and photos, writes proper formulas, and picks up what the symbols mean.</p>
          </div>
        )}

        {step && <p className="text-sm text-muted" role="status">{step}</p>}
        {error && <Alert tone="error">{error}</Alert>}

        {rows && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink">Found {rows.length}. Untick any you don't want{rows.some((r) => have.has(texKey(r.tex))) ? ' (ones already on your sheet start unticked)' : ''}.</p>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" onClick={() => setRows(rows.map((r) => ({ ...r, pick: true })))}>All</Button>
                <Button size="sm" variant="ghost" onClick={() => setRows(rows.map((r) => ({ ...r, pick: false })))}>None</Button>
              </div>
            </div>
            <ul className="space-y-2">
              {rows.map((r, i) => (
                <li key={i} className={cn('rounded-xl border p-3', r.pick ? 'border-tint-1/40 bg-surface' : 'border-line bg-surface-2 opacity-70')}>
                  <div className="flex items-start gap-2">
                    <input type="checkbox" checked={r.pick} onChange={(e) => set(i, { pick: e.target.checked })} aria-label={`Keep ${r.name}`} className="mt-3 size-4 shrink-0 accent-[var(--color-primary)]" />
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="grid gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_minmax(0,1fr)]">
                        <Input value={r.name} onChange={(e) => set(i, { name: e.target.value })} aria-label={`Name of equation ${i + 1}`} maxLength={120} />
                        <Input value={r.tex} onChange={(e) => set(i, { tex: e.target.value })} aria-label={`Formula ${i + 1}`} className="font-mono" maxLength={300} />
                        <Select value={r.section} onChange={(e) => set(i, { section: e.target.value as EqSection })} aria-label={`Section of equation ${i + 1}`}>
                          {SECTIONS.map((s) => <option key={s} value={s}>{SECTION_LABEL[s].emoji} {SECTION_LABEL[s].label}</option>)}
                        </Select>
                      </div>
                      <div className={cn('overflow-x-auto rounded-lg px-3 py-1.5', SECTION_LABEL[r.section].tint)}><TeX tex={r.tex} /></div>
                      {(r.vars || r.tip) && <p className="text-xs text-muted">{r.vars}{r.vars && r.tip ? ' · ' : ''}{r.tip}</p>}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <Button onClick={() => void save()} disabled={!picked || !!step}>Add {picked} to my drills</Button>
            <p className="text-xs text-muted">Check each formula against your file before you drill it. Yours show up on the sheet marked 📥 and can be deleted there.</p>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
