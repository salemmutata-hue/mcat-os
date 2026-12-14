import { Plus, Sparkles, Trash2, Wand2, X } from 'lucide-react'
import { useState } from 'react'
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui'
import { useData } from '@/data/DataProvider'
import { CARS_SKILLS, CONTENT_CATEGORIES, categoryTitle } from '@/data/curriculum'
import type { Mnemonic, MnemonicPart, NewMnemonic, Topic } from '@/data/types'
import { MNEMONIC_MAX_CODES, validateMnemonic } from '@/data/validation'
import { MathText } from '@/features/notebooks/MathText'
import { acronymFrom, pairByColumn, partsFromPhrase, tileRows, tintIndex, TILE_TINTS, ungroup } from './mnemonics'
import { MnemonicTiles } from './MnemonicTiles'

export interface EditorStart {
  title?: string
  phrase?: string
  parts?: MnemonicPart[]
  notes?: string | null
  codes?: string[]
  topicId?: string | null
}

/** Write a new mnemonic or edit one of yours, with an acronym builder and an AI helper. */
export function MnemonicEditor({
  existing,
  start,
  topics,
  onSaved,
  onCancel,
}: {
  existing?: Mnemonic | null
  start?: EditorStart
  topics: Topic[]
  onSaved(m: Mnemonic): void
  onCancel(): void
}) {
  const { repo } = useData()
  const [title, setTitle] = useState(existing?.title ?? start?.title ?? '')
  const [phrase, setPhrase] = useState(existing?.phrase ?? start?.phrase ?? '')
  const [parts, setParts] = useState<MnemonicPart[]>(existing?.parts ?? start?.parts ?? [])
  const [notes, setNotes] = useState(existing?.notes ?? start?.notes ?? '')
  const [codes, setCodes] = useState<string[]>(existing?.category_codes ?? start?.codes ?? [])
  const [topicId, setTopicId] = useState<string>(existing?.topic_id ?? start?.topicId ?? '')
  const [list, setList] = useState('')
  const [usedAi, setUsedAi] = useState(existing?.source === 'ai')
  const [ai, setAi] = useState<{ busy: boolean; text?: string; error?: string }>({ busy: false })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function setPart(i: number, patch: Partial<MnemonicPart>) {
    setParts((ps) => ps.map((p, j) => (j === i ? { ...p, ...patch } : p)))
  }

  function buildFromList() {
    const items = list.split(/\n|;|,/).map((s) => s.trim()).filter(Boolean)
    if (!items.length) return
    const r = acronymFrom(items)
    setParts(r.parts)
    if (!phrase.trim()) setPhrase(r.phrase)
    setList('')
  }

  async function askAi() {
    const items = parts.filter((p) => p.meaning.trim()).map((p) => p.meaning.trim())
    const listed = items.length ? items : list.split(/\n|;|,/).map((s) => s.trim()).filter(Boolean)
    if (!title.trim() && !listed.length) {
      setAi({ busy: false, error: 'Write what you want to remember first (a title, or the list of things).' })
      return
    }
    setAi({ busy: true })
    try {
      const r = await repo.cardHelp({
        mode: 'mnemonic',
        front: `Help me remember: ${title.trim() || 'this list'}${listed.length > 1 ? ' (keep the items in this order)' : ''}`,
        back: listed.length ? listed.join('\n') : title.trim(),
        lapses: 0,
      })
      setAi({ busy: false, text: r.text })
    } catch (e) {
      setAi({ busy: false, error: e instanceof Error ? e.message : 'The AI could not answer.' })
    }
  }

  function useAiText() {
    if (!ai.text) return
    setNotes((n) => (n.trim() ? `${n.trim()}\n\n${ai.text}` : ai.text ?? ''))
    setUsedAi(true)
    setAi({ busy: false })
  }

  async function save() {
    const row: NewMnemonic = {
      title,
      phrase,
      parts: parts.filter((p) => p.cue.trim() || p.meaning.trim()),
      notes,
      category_codes: codes,
      topic_id: topicId || null,
    }
    const err = validateMnemonic(row)
    if (err) return setError(err)
    setBusy(true)
    setError(null)
    try {
      const saved = existing
        ? await repo.updateMnemonic(existing.id, row)
        : await repo.createMnemonic({ ...row, source: usedAi ? 'ai' : 'mine' })
      onSaved(saved)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the mnemonic.')
    } finally {
      setBusy(false)
    }
  }

  const topicOptions = [...topics].sort((a, b) => a.name.localeCompare(b.name))
  const rows = tileRows(phrase, parts)
  const canPair = !!rows && rows.every((n) => n === rows[0])
  const paired = canPair && parts.every((p, i) => p.group === pairByColumn(parts, rows!)[i].group)

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="What does it help you remember?">
          {(id) => <Input id={id} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Anterior pituitary hormones" maxLength={160} />}
        </Field>
        <Field label="The mnemonic" hint="An acronym, a sentence, a rhyme or a picture in words.">
          {(id) => <Input id={id} value={phrase} onChange={(e) => setPhrase(e.target.value)} placeholder="e.g. FLAT PEG" maxLength={500} />}
        </Field>
      </div>

      <div className="rounded-xl border border-dashed border-line p-3">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-medium text-ink"><Wand2 className="size-4 text-tint-2" /> Build an acronym from a list</p>
        <Textarea value={list} onChange={(e) => setList(e.target.value)} placeholder={'One item per line, in order:\nFSH\nLH\nACTH'} aria-label="Things to remember, one per line" className="min-h-16" />
        <div className="mt-2 flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" onClick={buildFromList} disabled={!list.trim()}>First letters → pieces</Button>
          <Button size="sm" variant="secondary" onClick={() => void askAi()} loading={ai.busy} disabled={ai.busy}><Sparkles className="size-4" /> Suggest one with AI</Button>
        </div>
        {ai.error && <Alert tone="error" className="mt-2">{ai.error}</Alert>}
        {ai.text && (
          <div className="mt-2 rounded-xl border border-tint-2/40 bg-tint-2-soft p-3 text-sm">
            <p className="mb-1 text-xs font-semibold text-tint-2">💡 Written by AI from general knowledge. Check it before you rely on it.</p>
            <div className="whitespace-pre-wrap text-ink"><MathText text={ai.text} /></div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button size="sm" onClick={useAiText}><Plus className="size-4" /> Add to notes</Button>
              <Button size="sm" variant="ghost" onClick={() => void askAi()}>Try again</Button>
              <Button size="sm" variant="ghost" onClick={() => setAi({ busy: false })}>Dismiss</Button>
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium text-ink">What each piece stands for</p>
          <div className="flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setParts(partsFromPhrase(phrase, parts))} disabled={!phrase.trim()}>Split the mnemonic into pieces</Button>
            <Button size="sm" variant="ghost" onClick={() => setParts((ps) => [...ps, { cue: '', meaning: '' }])} disabled={parts.length >= 40}><Plus className="size-4" /> Piece</Button>
          </div>
        </div>
        {parts.length === 0 ? (
          <p className="text-xs text-muted">No pieces yet. Split the mnemonic, build from a list, or add pieces one by one so you can quiz yourself on them.</p>
        ) : (
          <>
          {canPair && (
            <label className="mb-2 flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" checked={paired} onChange={(e) => setParts(e.target.checked ? pairByColumn(parts, rows!) : ungroup(parts))} className="size-4 accent-[var(--color-primary)]" />
              Letters in the same column go together (give each pair one colour, like SNOW DROP)
            </label>
          )}
          <ol className="space-y-2">
            {parts.map((p, i) => (
              <li key={i} className="flex items-center gap-2">
                <Input aria-label={`Piece ${i + 1} cue`} value={p.cue} onChange={(e) => setPart(i, { cue: e.target.value })} maxLength={60} className={`w-20 shrink-0 border font-bold sm:w-28 ${TILE_TINTS[tintIndex(parts, i)]}`} />
                <Input aria-label={`Piece ${i + 1} meaning`} value={p.meaning} onChange={(e) => setPart(i, { meaning: e.target.value })} maxLength={300} placeholder="stands for…" />
                <Button size="sm" variant="ghost" aria-label={`Remove piece ${i + 1}`} onClick={() => setParts((ps) => ps.filter((_, j) => j !== i))}><Trash2 className="size-4" /></Button>
              </li>
            ))}
          </ol>
          <div className="mt-3 rounded-xl bg-surface-2 p-3">
            <p className="mb-2 text-xs font-medium text-muted">Preview</p>
            <MnemonicTiles key={JSON.stringify(parts) + phrase} parts={parts} phrase={phrase} revealAll />
          </div>
          </>
        )}
      </div>

      <Field label="Notes, story or picture (optional)">
        {(id) => <Textarea id={id} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={4000} placeholder="The image you picture, a caveat, or how the pieces connect." />}
      </Field>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="AAMC areas" hint={`Up to ${MNEMONIC_MAX_CODES}.`}>
          {(id) => (
            <div className="space-y-2">
              <Select
                id={id}
                value=""
                onChange={(e) => e.target.value && setCodes((c) => (c.includes(e.target.value) || c.length >= MNEMONIC_MAX_CODES ? c : [...c, e.target.value]))}
              >
                <option value="">Add an AAMC area…</option>
                {[...CONTENT_CATEGORIES.map((c) => c.code), ...CARS_SKILLS.map((s) => s.code)].filter((c) => !codes.includes(c)).map((c) => (
                  <option key={c} value={c}>{c} · {categoryTitle(c)}</option>
                ))}
              </Select>
              {codes.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {codes.map((c) => (
                    <button key={c} type="button" onClick={() => setCodes((cs) => cs.filter((x) => x !== c))} className="inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary" title={categoryTitle(c)} aria-label={`Remove ${c}`}>
                      {c} <X className="size-3" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </Field>
        <Field label="Topic (optional)" hint={topicOptions.length ? undefined : 'Add topics on Subjects & Topics to link one.'}>
          {(id) => (
            <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)} disabled={!topicOptions.length}>
              <option value="">No topic</option>
              {topicOptions.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
      </div>

      {error && <Alert tone="error">{error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => void save()} loading={busy} disabled={busy}>{existing ? 'Save changes' : 'Save mnemonic'}</Button>
        <Button variant="ghost" onClick={onCancel} disabled={busy}>Cancel</Button>
      </div>
    </div>
  )
}
