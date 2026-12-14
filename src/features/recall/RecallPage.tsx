import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Brain, Eraser, Hand, PenLine, Undo2 } from 'lucide-react'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Select, Spinner, Textarea } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { CanvasContent } from '@/data/types'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { emptyContent, INK_COLORS, PEN_SIZES, type View } from '@/features/canvas/model'
import { NoteCanvas, type Tool } from '@/features/canvas/NoteCanvas'
import { ensureTopic } from '@/features/content-map/actions'
import { entryByCode, MAP_ENTRIES, SCIENCE_SECTIONS, type MapEntry } from '@/features/content-map/contentMap'
import { pastAttempts, recallBody, recallTitle, RECALL_PREFIX, scoreOf, type Mark } from './recall'

const MARKS: { id: Mark; label: string; chip: string }[] = [
  { id: 'got', label: '✅ Got it', chip: 'bg-tint-5-soft text-tint-5' },
  { id: 'partly', label: '🟡 Partly', chip: 'bg-tint-6-soft text-tint-6' },
  { id: 'missed', label: '❌ Missed', chip: 'bg-tint-7-soft text-tint-7' },
]

/** Pick a subtopic to recall. */
function Picker() {
  const navigate = useNavigate()
  return (
    <Card>
      <CardBody className="space-y-3 pt-4">
        <p className="text-sm text-muted">Pick a topic. Its notes stay hidden until you've written or drawn everything you remember.</p>
        <Select aria-label="Topic to recall" defaultValue="" onChange={(e) => e.target.value && navigate(`/recall/${e.target.value}`)}>
          <option value="">Choose an AAMC topic…</option>
          {SCIENCE_SECTIONS.map((s) => (
            <optgroup key={s.id} label={`${s.emoji} ${s.short}`}>
              {MAP_ENTRIES.filter((e) => e.section === s.id).map((e) => (
                <option key={e.code} value={e.code}>
                  {e.code} · {e.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
      </CardBody>
    </Card>
  )
}

/** The drawing area: pen, eraser, hand, colours, undo. */
function Sketch({ content, onChange }: { content: CanvasContent; onChange: (c: CanvasContent) => void }) {
  const [tool, setTool] = useState<Tool>('pen')
  const [color, setColor] = useState<string>(INK_COLORS[0])
  const [view, setView] = useState<View>({ x: 0, y: 0, zoom: 1 })
  const [selected, setSelected] = useState<string | null>(null)
  const [history, setHistory] = useState<CanvasContent[]>([])
  const btn = (on: boolean) => cn('flex size-9 items-center justify-center rounded-lg border', on ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:bg-surface-2')
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-line bg-surface-2/60 p-2">
        <button type="button" className={btn(tool === 'pen')} onClick={() => setTool('pen')} aria-label="Pen" aria-pressed={tool === 'pen'}>
          <PenLine className="size-4" />
        </button>
        <button type="button" className={btn(tool === 'eraser')} onClick={() => setTool('eraser')} aria-label="Eraser" aria-pressed={tool === 'eraser'}>
          <Eraser className="size-4" />
        </button>
        <button type="button" className={btn(tool === 'hand')} onClick={() => setTool('hand')} aria-label="Move" aria-pressed={tool === 'hand'}>
          <Hand className="size-4" />
        </button>
        <button type="button" className={btn(false)} disabled={!history.length} onClick={() => { onChange(history.at(-1)!); setHistory((h) => h.slice(0, -1)) }} aria-label="Undo">
          <Undo2 className="size-4" />
        </button>
        <span className="mx-1 h-6 w-px bg-line" />
        {INK_COLORS.map((c) => (
          <button key={c} type="button" aria-label={`Colour ${c}`} aria-pressed={color === c} onClick={() => { setColor(c); setTool('pen') }} className={cn('size-7 rounded-full border-2', color === c ? 'border-primary' : 'border-surface')} style={{ background: c }} />
        ))}
      </div>
      <div className="relative h-[55vh] min-h-72 bg-surface">
        <NoteCanvas
          layout="infinite"
          paper="grid"
          content={content}
          onChange={(next, live) => {
            if (!live) setHistory((h) => [...h.slice(-50), content])
            onChange(next)
          }}
          tool={tool}
          color={color}
          size={PEN_SIZES[1]}
          pencilOnly={false}
          eraserMode="partial"
          imageUrls={new Map()}
          view={view}
          onView={setView}
          selected={selected}
          onSelect={setSelected}
        />
      </div>
    </div>
  )
}

function Recall({ entry }: { entry: MapEntry }) {
  const { repo, invalidate } = useData()
  const today = todayKey()
  const q = useRepoQuery(`recall:${entry.code}`, async (r) => {
    const topics = await r.listTopics()
    const topic = topics.find((t) => t.outline_code === entry.code) ?? null
    const [notes, canvases] = await Promise.all([topic ? r.listNotes({ topicId: topic.id }) : Promise.resolve([]), topic ? r.listAllCanvasNotes().catch(() => []) : Promise.resolve([])])
    return { topics, topic, notes, canvases: canvases.filter((c) => topic && c.topic_id === topic.id) }
  })
  const [mode, setMode] = useState<'type' | 'draw'>('type')
  const [text, setText] = useState('')
  const [ink, setInk] = useState<CanvasContent>(() => emptyContent('infinite'))
  const [phase, setPhase] = useState<'write' | 'reveal' | 'saved'>('write')
  const [marks, setMarks] = useState<(Mark | undefined)[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)
  const drew = ink.strokes.length > 0
  const score = scoreOf(marks, entry.items.length)
  const history = useMemo(() => pastAttempts(q.data?.notes ?? [], entry.code), [q.data, entry.code])
  const ownNotes = (q.data?.notes ?? []).filter((n) => !n.title.startsWith(RECALL_PREFIX))

  async function save(missesToMistakes: boolean) {
    setBusy(true)
    setError(null)
    try {
      const topics = q.data?.topics ?? []
      const covered = entry.items.flatMap((_, i) => (marks[i] === 'got' ? [i] : []))
      const existing = topics.find((t) => t.outline_code === entry.code)
      const union = [...new Set([...(existing?.covered_items ?? []), ...covered])].sort((a, b) => a - b)
      const topic = await ensureTopic(repo, entry, topics, null, covered.length ? { covered_items: union } : {})
      const title = recallTitle(entry, today, entry.items.length ? score : null)
      if (drew) await repo.createCanvasNote({ title: title.slice(0, 200), layout: 'infinite', paper: 'grid', topic_id: topic.id, content: ink })
      await repo.createNote({ topic_id: topic.id, title: title.slice(0, 200), body: recallBody(entry, text, marks, drew) })
      let made = 0
      if (missesToMistakes) {
        for (const [i, item] of entry.items.entries()) {
          if ((marks[i] ?? 'missed') !== 'missed') continue
          await repo.createMistake({ topic_id: topic.id, mistake_type: 'knowledge_gap', description: `Blank-page recall (${entry.code}): couldn't recall “${item.replace(/^- /, '')}”` })
          made++
        }
      }
      setSavedMsg(`Saved to ${entry.name}${drew ? ' (typed and handwritten)' : ''}.${covered.length ? ` ${covered.length} point${covered.length === 1 ? '' : 's'} ticked on the Content Map.` : ''}${made ? ` ${made} missed point${made === 1 ? '' : 's'} added to Mistake to mastery.` : ''}`)
      setPhase('saved')
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  if (q.loading && !q.data) return <Spinner label="Getting the blank page ready" />
  if (q.error && !q.data) return <Alert tone="error">{q.error.message}</Alert>

  const attempt = (
    <Card>
      <CardHeader title="✍️ Your attempt" description={phase === 'write' ? 'Everything you remember: steps, structures, equations, diagrams.' : undefined} />
      <CardBody className="space-y-3 pt-0">
        {phase === 'write' && (
          <div className="flex gap-1.5" role="tablist">
            {(['type', 'draw'] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} className={cn('rounded-full px-3 py-1 text-sm font-medium', mode === m ? 'bg-primary text-primary-ink' : 'bg-surface-2 text-ink')}>
                {m === 'type' ? '⌨️ Type' : '✏️ Draw'}
              </button>
            ))}
          </div>
        )}
        {mode === 'type' || phase !== 'write' ? (
          phase === 'write' ? (
            <Textarea aria-label="What you remember" rows={12} value={text} onChange={(e) => setText(e.target.value)} placeholder="Start anywhere. Don't peek." />
          ) : (
            <p className="whitespace-pre-wrap rounded-lg bg-surface-2/60 p-3 text-sm text-ink">{text.trim() || (drew ? 'You drew your answer (below).' : 'Nothing written.')}</p>
          )
        ) : null}
        {(mode === 'draw' || (phase !== 'write' && drew)) && <Sketch content={ink} onChange={setInk} />}
        {phase === 'write' && (
          <Button onClick={() => setPhase('reveal')} disabled={!text.trim() && !drew}>
            👀 Reveal the source
          </Button>
        )}
      </CardBody>
    </Card>
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="rounded-lg bg-primary-soft px-2 py-0.5 font-mono font-bold text-primary">{entry.category}</span>
        <span className="font-serif text-xl font-semibold text-ink">{entry.name}</span>
        <Link to={`/content-map/${entry.code}`} className="ml-auto text-xs text-primary hover:underline">
          Topic page →
        </Link>
      </div>
      {history.length > 0 && (
        <p className="text-xs text-muted">
          Past tries:{' '}
          {history.slice(0, 5).map((h) => (
            <span key={h.id} className="mr-2">
              {h.day}
              {h.total ? ` · ${h.got}/${h.total}` : ''}
            </span>
          ))}
        </p>
      )}
      {error && <Alert tone="error">{error}</Alert>}

      {phase === 'write' ? (
        attempt
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {attempt}
          <Card>
            <CardHeader title="📖 The source" description="Mark each point against what you wrote. Unmarked points count as missed." />
            <CardBody className="space-y-4 pt-0">
              {entry.items.length === 0 ? (
                <p className="text-sm text-muted">The outline lists no points under this heading. Compare with your notes below.</p>
              ) : (
                <ul className="space-y-2">
                  {entry.items.map((item, i) => (
                    <li key={i} className={cn('rounded-lg border border-line p-2', item.startsWith('- ') && 'ml-5')}>
                      <p className="text-sm text-ink">{item.replace(/^- /, '')}</p>
                      <div className="mt-1.5 flex flex-wrap gap-1" role="radiogroup" aria-label={item.replace(/^- /, '')}>
                        {MARKS.map((mk) => (
                          <button key={mk.id} type="button" role="radio" aria-checked={marks[i] === mk.id} disabled={phase === 'saved'} onClick={() => setMarks((m) => Object.assign([...m], { [i]: mk.id }))} className={cn('rounded-full px-2 py-0.5 text-xs font-medium', marks[i] === mk.id ? mk.chip : 'bg-surface-2 text-muted')}>
                            {mk.label}
                          </button>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              {(ownNotes.length > 0 || (q.data?.canvases.length ?? 0) > 0) && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Your notes on this topic</p>
                  {ownNotes.map((n) => (
                    <details key={n.id} className="rounded-lg bg-surface-2/60 px-3 py-2">
                      <summary className="cursor-pointer text-sm font-medium text-ink">{n.title || 'Untitled note'}</summary>
                      <p className="mt-1 whitespace-pre-wrap text-sm text-ink">{n.body}</p>
                    </details>
                  ))}
                  {q.data?.canvases.map((c) => (
                    <Link key={c.id} to={`/notes/handwritten/${c.id}`} className="block text-sm text-primary hover:underline">
                      ✏️ {c.title || 'Handwritten note'}
                    </Link>
                  ))}
                </div>
              )}
              {entry.items.length > 0 && (
                <div className="rounded-xl bg-tint-1-soft/50 p-3">
                  <p className="text-sm text-ink">
                    Score: <span className="font-serif text-xl font-semibold tabular-nums">{score.got}</span> of {score.total} points
                  </p>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-tint-1" style={{ width: `${Math.round(score.share * 100)}%` }} />
                  </div>
                </div>
              )}
              {phase === 'reveal' ? (
                <div className="flex flex-wrap gap-2">
                  <Button loading={busy} onClick={() => save(false)}>
                    Save this try
                  </Button>
                  {entry.items.length > 0 && (
                    <Button variant="secondary" disabled={busy} onClick={() => save(true)}>
                      Save + send misses to Mistake to mastery
                    </Button>
                  )}
                </div>
              ) : (
                <Alert tone="success">
                  {savedMsg}{' '}
                  <Link to="/mistakes" className="underline">
                    Mistake Notebook
                  </Link>
                </Alert>
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </div>
  )
}

/** Blank-page recall: write or draw everything you remember about a topic, then reveal the source and mark what you missed. */
export function RecallPage() {
  const { code } = useParams()
  const entry = code ? entryByCode(code) : null
  return (
    <div>
      <PageHeader title={<span className="inline-flex items-center gap-2"><Brain className="size-6 text-primary" /> Blank-page recall</span>} description="Notes hidden. Type or draw everything you remember, then reveal the source beside your attempt and mark what you missed." />
      {code && !entry ? <Alert tone="error">That AAMC topic doesn't exist.</Alert> : entry ? <Recall key={entry.code} entry={entry} /> : <Picker />}
    </div>
  )
}
