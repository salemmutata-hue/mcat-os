import { Check, FileUp, Sigma, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { TeX } from '@/features/notebooks/MathText'
import { confetti } from '@/features/fun/confetti'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { savePreference } from '@/lib/preferences'
import { buildRound, cleanEqHistory, cleanMyEquations, EQUATIONS, isKnown, recordAnswer, SECTION_LABEL, withAdded, type Equation, type EqHistory, type EqItem, type EqSection } from './equations'
import { EquationImport } from './EquationImport'

const SECTIONS = Object.keys(SECTION_LABEL) as EqSection[]
const ROUND = 10

/** Equation drills: see a name, pick the formula; plus the full equation sheet. */
export function EquationsPage() {
  const { repo } = useData()
  const q = useRepoQuery('equations', async (r) => {
    const prefs = (await r.getProfile())?.preferences
    const mine = cleanMyEquations(prefs?.myEquations)
    return { history: cleanEqHistory(prefs?.equations, [...EQUATIONS, ...mine]), mine }
  })
  const [history, setHistory] = useState<EqHistory | null>(null)
  const [mine, setMine] = useState<Equation[] | null>(null)
  const [uploading, setUploading] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [sections, setSections] = useState<EqSection[]>(SECTIONS)
  const [round, setRound] = useState<EqItem[] | null>(null)
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [right, setRight] = useState(0)
  const [done, setDone] = useState<{ right: number; total: number } | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  useEffect(() => {
    if (q.data && history === null) setHistory(q.data.history)
    if (q.data && mine === null) setMine(q.data.mine)
  }, [q.data, history, mine])

  if (q.loading && !history) return <Spinner label="Loading your equations" />
  if (q.error && !history) return <Alert tone="error">{q.error.message}</Alert>
  const h = history ?? {}
  const my = mine ?? []
  const all = [...EQUATIONS, ...my]
  const known = all.filter((e) => isKnown(h[e.id])).length

  async function addMine(added: Equation[]) {
    const next = withAdded(my, added)
    await savePreference(repo, 'myEquations', next)
    setMine(next)
    setUploading(false)
    setNotice(`Added ${next.length - my.length} equation${next.length - my.length === 1 ? '' : 's'} to your drills.`)
  }

  async function removeMine(id: string) {
    const next = my.filter((e) => e.id !== id)
    try {
      await savePreference(repo, 'myEquations', next)
      setMine(next)
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : String(e))
    }
  }

  function start() {
    setRound(buildRound(sections, h, ROUND, Date.now(), all))
    setI(0)
    setPicked(null)
    setRight(0)
    setDone(null)
  }

  function pick(j: number) {
    if (!round || picked != null) return
    const item = round[i]
    const ok = j === item.answer
    setPicked(j)
    if (ok) setRight((n) => n + 1)
    const next = recordAnswer(h, item.eq.id, ok, todayKey())
    setHistory(next)
    savePreference(repo, 'equations', next).catch((e: unknown) => setSaveError(e instanceof Error ? e.message : String(e)))
  }

  function next() {
    if (!round) return
    if (i === round.length - 1) {
      setDone({ right, total: round.length })
      if (right === round.length) confetti()
      setRound(null)
    } else {
      setI(i + 1)
      setPicked(null)
    }
  }

  const item = round?.[i]
  return (
    <>
      <PageHeader
        title="Equation Drills"
        description="See an equation's name, pick the right formula. The ones you know least come first. Then check the full sheet with units and tips. General physics and chemistry, written for MCAT OS, plus any you upload."
        actions={<Button variant="secondary" className="shrink-0" onClick={() => setUploading(true)}><FileUp className="size-4 shrink-0" /> Upload</Button>}
      />
      {saveError && <Alert tone="error" className="mb-4">Couldn't save your progress to your account: {saveError}</Alert>}
      {notice && <Alert tone="success" className="mb-4">{notice}</Alert>}
      {uploading && <EquationImport existing={all} onClose={() => setUploading(false)} onSave={addMine} />}
      <div className="grid gap-4 @4xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card>
          <CardHeader title="Drill" icon={<Sigma className="size-4" />} description={`${known} of ${all.length} equations known (seen twice, 80%+ right)${my.length ? `, ${my.length} of them yours` : ''}.`} />
          <CardBody className="space-y-3 pt-0">
            {!item ? (
              <>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sections">
                  {SECTIONS.map((s) => {
                    const on = sections.includes(s)
                    return (
                      <button key={s} type="button" aria-pressed={on} onClick={() => setSections(on ? sections.filter((x) => x !== s) : [...sections, s])}
                        className={cn('rounded-full border px-3 py-1 text-sm', on ? cn('border-transparent font-medium', SECTION_LABEL[s].tint) : 'border-line text-muted')}>
                        {SECTION_LABEL[s].emoji} {SECTION_LABEL[s].label}
                      </button>
                    )
                  })}
                </div>
                {done && <p className="text-sm text-ink">Last round: <strong>{done.right} of {done.total}</strong> right. {done.right === done.total ? 'Perfect! 🎯' : 'Missed ones come back first next time.'}</p>}
                <Button onClick={start} disabled={!sections.length}>Start {ROUND} equations</Button>
              </>
            ) : (
              <>
                <p className="text-xs font-medium text-muted">{i + 1} of {round!.length} · <span className={cn('rounded px-1.5', SECTION_LABEL[item.eq.section].tint)}>{SECTION_LABEL[item.eq.section].label} · {item.eq.topic}</span></p>
                <p className="text-lg font-semibold text-ink">{item.eq.name}</p>
                <ul className="grid gap-2 @lg:grid-cols-2">
                  {item.choices.map((c, j) => {
                    const isAnswer = j === item.answer
                    return (
                      <li key={c.id}>
                        <button type="button" disabled={picked != null} onClick={() => pick(j)} aria-label={`Choice ${j + 1}`}
                          className={cn('w-full overflow-x-auto rounded-lg border p-3 text-left',
                            picked == null && 'border-line hover:bg-surface-2',
                            picked != null && isAnswer && 'border-primary bg-primary-soft',
                            picked === j && !isAnswer && 'border-danger bg-danger-soft',
                            picked != null && !isAnswer && picked !== j && 'border-line opacity-50')}>
                          <TeX tex={c.tex} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
                {picked != null && (
                  <div className="space-y-1 text-sm">
                    <p className={cn('font-medium', picked === item.answer ? 'text-primary' : 'text-danger')}>{picked === item.answer ? 'Right! ✅' : 'Not this time.'}</p>
                    <p className="text-muted">{item.eq.vars}{item.eq.tip ? ` · ${item.eq.tip}` : ''}</p>
                    {picked !== item.answer && <p className="text-muted">You picked: {item.choices[picked].name}.</p>}
                    <Button size="sm" onClick={next}>{i === round!.length - 1 ? 'Finish' : 'Next'}</Button>
                  </div>
                )}
              </>
            )}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Equation sheet" description="Tap a section to open it. ✓ = known." />
          <CardBody className="space-y-2 pt-0">
            {SECTIONS.map((s) => {
              const list = all.filter((e) => e.section === s)
              return (
                <details key={s} className="rounded-lg border border-line">
                  <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-ink">{SECTION_LABEL[s].emoji} {SECTION_LABEL[s].label} <span className="text-xs text-muted">· {list.filter((e) => isKnown(h[e.id])).length}/{list.length} known</span></summary>
                  <ul className="space-y-2 border-t border-line p-3">
                    {list.map((e) => (
                      <li key={e.id} className="text-sm">
                        <p className="flex items-center gap-1 font-medium text-ink">
                          {isKnown(h[e.id]) && <Check className="size-3.5 text-primary" aria-label="Known" />}
                          {e.from && <span title={`From ${e.from}`} aria-label="Yours">📥</span>}
                          {e.name}
                          {e.from && <button type="button" onClick={() => void removeMine(e.id)} aria-label={`Delete ${e.name}`} className="ml-auto rounded p-1 text-muted hover:bg-surface-2 hover:text-danger"><Trash2 className="size-3.5" /></button>}
                        </p>
                        <div className="overflow-x-auto py-0.5"><TeX tex={e.tex} /></div>
                        <p className="text-xs text-muted">{e.vars}{e.tip ? `${e.vars ? ' · ' : ''}${e.tip}` : ''}{e.from ? `${e.vars || e.tip ? ' · ' : ''}from ${e.from}` : ''}</p>
                      </li>
                    ))}
                  </ul>
                </details>
              )
            })}
          </CardBody>
        </Card>
      </div>
    </>
  )
}
