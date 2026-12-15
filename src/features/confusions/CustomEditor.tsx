import { Plus, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Alert, Button, Input, Textarea } from '@/components/ui'
import { validateComparison } from '@/data/validation'
import { newId } from '@/lib/id'
import { LIMITS, type CustomPair } from './confusions'

type Row = CustomPair['rows'][number]

/** Make or edit your own comparison. */
export function CustomEditor({ start, onSave, onCancel }: { start: Partial<CustomPair>; onSave: (p: CustomPair) => Promise<void>; onCancel: () => void }) {
  const [a, setA] = useState(start.a ?? '')
  const [b, setB] = useState(start.b ?? '')
  const [tell, setTell] = useState(start.tell ?? '')
  const [rows, setRows] = useState<Row[]>(start.rows?.length ? start.rows : [{ aspect: '', a: '', b: '' }, { aspect: '', a: '', b: '' }])
  const [traps, setTraps] = useState(start.traps ?? '')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const setRow = (i: number, patch: Partial<Row>) => setRows(rows.map((r, k) => (k === i ? { ...r, ...patch } : r)))

  async function submit(e: FormEvent) {
    e.preventDefault()
    const kept = rows.map((r) => ({ aspect: r.aspect.trim(), a: r.a.trim(), b: r.b.trim() })).filter((r) => r.aspect || r.a || r.b)
    const draft = { a: a.trim(), b: b.trim(), tell: tell.trim(), rows: kept, traps: traps.trim() }
    const err = validateComparison(draft)
    if (err) return setError(err)
    setBusy(true)
    setError(null)
    try {
      await onSave({ id: start.id ?? `my-${newId().slice(0, 12)}`, created: start.created ?? new Date().toISOString(), ...draft })
    } catch (x) {
      setError(x instanceof Error ? x.message : String(x))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-sm font-medium text-ink">
          First thing
          <Input value={a} maxLength={LIMITS.name} onChange={(e) => setA(e.target.value)} className="mt-1" placeholder="e.g. Osmolarity" />
        </label>
        <label className="block text-sm font-medium text-ink">
          Second thing
          <Input value={b} maxLength={LIMITS.name} onChange={(e) => setB(e.target.value)} className="mt-1" placeholder="e.g. Tonicity" />
        </label>
      </div>
      <label className="block text-sm font-medium text-ink">
        How to tell them apart (one question to ask yourself)
        <Input value={tell} maxLength={LIMITS.tell} onChange={(e) => setTell(e.target.value)} className="mt-1" />
      </label>
      <div className="space-y-2">
        <div className="text-sm font-medium text-ink">Differences</div>
        {rows.map((r, i) => (
          <div key={i} className="grid gap-1.5 rounded-xl border border-line p-2 sm:grid-cols-[9rem_1fr_1fr_auto]">
            <Input aria-label={`Difference ${i + 1}: aspect`} placeholder="Aspect" value={r.aspect} maxLength={LIMITS.aspect} onChange={(e) => setRow(i, { aspect: e.target.value })} />
            <Input aria-label={`Difference ${i + 1}: first`} placeholder={a || 'First'} value={r.a} maxLength={LIMITS.cell} onChange={(e) => setRow(i, { a: e.target.value })} />
            <Input aria-label={`Difference ${i + 1}: second`} placeholder={b || 'Second'} value={r.b} maxLength={LIMITS.cell} onChange={(e) => setRow(i, { b: e.target.value })} />
            <Button variant="ghost" size="sm" aria-label={`Remove difference ${i + 1}`} onClick={() => setRows(rows.filter((_, k) => k !== i))}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
        {rows.length < LIMITS.rows && (
          <Button variant="secondary" size="sm" onClick={() => setRows([...rows, { aspect: '', a: '', b: '' }])}>
            <Plus className="h-4 w-4" /> Add a difference
          </Button>
        )}
      </div>
      <label className="block text-sm font-medium text-ink">
        Traps I fall into
        <Textarea value={traps} maxLength={LIMITS.traps} onChange={(e) => setTraps(e.target.value)} className="mt-1" rows={3} />
      </label>
      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex gap-2">
        <Button type="submit" loading={busy}>
          Save comparison
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}
