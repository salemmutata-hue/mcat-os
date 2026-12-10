import { ArrowLeft, AudioLines, BookOpen, Gamepad2, ExternalLink, FileText, GraduationCap, Lightbulb, ListTree, MessageSquare, Network, Pin, Plus, Send, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, MicButton, Select, Spinner, Textarea } from '@/components/ui'
import { categoryTitle } from '@/data/curriculum'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import type { Activity, AudioLine, Citation, Lesson, MindNode, QuizItem, StudyGuide, Notebook, NotebookItem, Resource, TeachMode } from '@/data/types'
import { CategoryPicker } from '@/features/topics/CategoryPicker'
import { cn } from '@/lib/cn'
import { appendSpeech } from '@/lib/dictation'
import { NotesPanel } from '@/features/canvas/NotesPanel'
import { Markdown } from './Markdown'
import { AudioLesson } from './AudioPlayer'
import { Games } from './Games'
import { Quiz } from './Quiz'
import { StudyGuideView } from './StudyGuideView'
import { MindMap } from './MindMap'
import { FilledContext } from './general'
import { LessonView } from './LessonView'
import { askNotebook, groupByResource, hasText, type MapParent, MODE_LABELS, notebookRanges, type SourceRange } from './sources'
import { outlineSubtopics, subjectTitle } from './subjects'
import { LookPanel } from '@/components/personal/LookPicker'
import { canOpenInReader, readerUrl } from '@/features/reader/bookFile'

type Tab = 'sources' | 'chat' | 'studio'

/** One notebook: its sources, a chat with the AI tutor, and generated teaching (NotebookLM-style). */
export function NotebookPage({ sleep }: { sleep?: (ms: number) => Promise<void> }) {
  const { notebookId = '' } = useParams()
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const q = useRepoQuery(`notebook:${notebookId}`, async (r) => {
    const [notebooks, sources, sections, resources, items] = await Promise.all([
      r.listNotebooks(),
      r.listNotebookSources(notebookId),
      r.listSections(),
      r.listResources(),
      r.listNotebookItems(notebookId),
    ])
    return { notebooks, sources, sections, resources, items }
  })
  const [tab, setTab] = useState<Tab>('chat')
  const [step, setStep] = useState<string | null>(null)
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState<NotebookItem | null>(null)
  const [cite, setCite] = useState<Citation | null>(null)
  const [fillGaps, setFillGaps] = useState(() => localStorage.getItem(FILL_KEY) === '1')

  const notebook = q.data?.notebooks.find((n) => n.id === notebookId)
  if (q.loading && !q.data) return <div className="flex justify-center py-12"><Spinner /></div>
  if (q.error && !q.data) return <Alert tone="error" title="Couldn't load this notebook">{q.error.message}</Alert>
  if (!q.data || !notebook) {
    return (
      <EmptyState icon={<BookOpen className="size-6" />} title="Notebook not found" action={<Link to="/notebooks" className="text-primary hover:underline">All notebooks</Link>}>
        It may have been deleted.
      </EmptyState>
    )
  }

  const { notebooks, items, resources } = q.data
  const ranges = notebookRanges(notebook, q.data.sources, q.data.sections, resources)
  const parent = notebooks.find((n) => n.id === notebook.parent_id) ?? null
  const children = notebooks.filter((n) => n.parent_id === notebook.id)
  const busy = step !== null

  async function ask(mode: TeachMode, prompt: string, parent?: MapParent) {
    setError(null)
    setStep('Starting…')
    if (mode === 'chat') setPendingQuestion(prompt)
    try {
      const saved = await askNotebook(repo, { notebook: notebook!, mode, prompt, ranges, items, fillGaps, parent }, setStep, sleep)
      invalidate()
      if (mode !== 'chat') setReading(saved[saved.length - 1])
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      return false
    } finally {
      setStep(null)
      setPendingQuestion(null)
    }
  }

  const tabs: { id: Tab; label: string; icon: typeof BookOpen }[] = [
    { id: 'sources', label: 'Sources', icon: BookOpen },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'studio', label: 'Studio', icon: Lightbulb },
  ]

  return (
    <>
      <div className="mb-4">
        <Link to={parent ? `/notebooks/${parent.id}` : '/notebooks'} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden /> {parent ? parent.title : 'All notebooks'}
        </Link>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{notebook.title}</h1>
          {notebook.subject && subjectTitle(notebook.subject) !== notebook.title && <Badge>{subjectTitle(notebook.subject)}</Badge>}
        </div>
      </div>

      {repo.kind !== 'supabase' && (
        <Alert tone="warning" className="mb-4">The AI tutor only works when you are signed in (not in local mode). You can still organise notebooks and sources here.</Alert>
      )}

      <div className="mb-4 flex gap-1 rounded-lg border border-line bg-surface p-1 lg:hidden" role="tablist">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn('flex flex-1 items-center justify-center gap-1.5 rounded-md py-1.5 text-sm', tab === t.id ? 'bg-primary-soft font-medium text-primary' : 'text-muted')}
          >
            <t.icon className="size-4" aria-hidden /> {t.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 @5xl:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_minmax(0,19rem)]">
        <div className={cn('space-y-4', tab !== 'sources' && 'hidden lg:block')}>
          <SourcesPanel notebook={notebook} ranges={ranges} resources={resources} />
          <SubtopicsPanel notebook={notebook} subtopics={children} />
        </div>

        <div className={cn(tab !== 'chat' && 'hidden lg:block')}>
          <ChatPanel
            notebook={notebook}
            items={items}
            readable={ranges.some((r) => hasText(r.resource))}
            busy={busy}
            step={step}
            pendingQuestion={pendingQuestion}
            error={error}
            onAsk={(text) => ask('chat', text)}
            onCite={setCite}
          />
        </div>

        <div className={cn('space-y-4', tab !== 'studio' && 'hidden lg:block')}>
          <NotesPanel scope={{ notebookId: notebook.id }} />
          <StudioPanel
            notebook={notebook}
            items={items}
            busy={busy}
            step={step}
            onMake={ask}
            onOpen={setReading}
            fillGaps={fillGaps}
            onFillGaps={(on) => {
              setFillGaps(on)
              localStorage.setItem(FILL_KEY, on ? '1' : '0')
            }}
          />
          <NotebookSettings notebook={notebook} onDeleted={() => navigate(parent ? `/notebooks/${parent.id}` : '/notebooks')} />
        </div>
      </div>

      {reading && (
        <ReaderOverlay
          key={reading.id}
          item={reading}
          items={items}
          onOpen={setReading}
          onClose={() => setReading(null)}
          onCite={setCite}
          step={step}
          error={error}
          onZoom={(item, node) => {
            if (busy) return
            const d = (item.data ?? {}) as { nodes?: MindNode[]; path?: string[] }
            const chain = mapChain(d.nodes ?? [], node.id)
            const path = d.path?.length ? [...d.path, ...chain.slice(1)] : chain
            const within = path.slice(0, -1).join(' › ')
            void ask('mind_map', `${node.label}: zoom in on this one concept in more detail${within ? ` (it sits inside ${within})` : ''}`, { item: item.id, node: node.id, path })
          }}
        />
      )}
      {cite && <CitationOverlay citation={cite} resources={resources} onClose={() => setCite(null)} />}
    </>
  )
}

function SourcesPanel({ notebook, ranges, resources }: { notebook: Notebook; ranges: SourceRange[]; resources: Resource[] }) {
  const groups = groupByResource(ranges)
  const [adding, setAdding] = useState(false)
  const [resourceId, setResourceId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [editCodes, setEditCodes] = useState(false)
  const [codes, setCodes] = useState(notebook.category_codes)
  const add = useMutation((r, s: Parameters<typeof r.addNotebookSource>[0]) => r.addNotebookSource(s))
  const remove = useMutation((r, id: string) => r.removeNotebookSource(id))
  const saveCodes = useMutation((r, c: string[]) => r.updateNotebook(notebook.id, { category_codes: c }))
  const files = [...resources].sort((a, b) => Number(hasText(b)) - Number(hasText(a)) || a.title.localeCompare(b.title))

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const start = from ? Number(from) : null
    const end = to ? Number(to) : start
    const ok = await add.run({ notebook_id: notebook.id, resource_id: resourceId, start_page: start, end_page: end })
    if (ok) {
      setAdding(false)
      setResourceId('')
      setFrom('')
      setTo('')
    }
  }

  return (
    <Card>
      <CardHeader title="Sources" icon={<BookOpen className="size-4" />} description="The tutor only uses these pages." action={<Button size="sm" variant="ghost" onClick={() => setAdding((v) => !v)} aria-label="Add a source"><Plus className="size-4" aria-hidden /></Button>} />
      <CardBody className="space-y-3">
        {(add.error || remove.error || saveCodes.error) && <Alert tone="error">{add.error ?? remove.error ?? saveCodes.error}</Alert>}
        {adding && (
          <form onSubmit={submit} className="space-y-2 rounded-lg border border-line bg-surface-2 p-2">
            <Field label="File from your Library">
              {(id) => (
                <Select id={id} value={resourceId} onChange={(e) => setResourceId(e.target.value)} required>
                  <option value="">Choose…</option>
                  {files.map((r) => (
                    <option key={r.id} value={r.id}>{hasText(r) ? '' : '(not read) '}{r.title}</option>
                  ))}
                </Select>
              )}
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="From page">{(id) => <Input id={id} type="number" min={1} value={from} onChange={(e) => setFrom(e.target.value)} placeholder="All" />}</Field>
              <Field label="To page">{(id) => <Input id={id} type="number" min={1} value={to} onChange={(e) => setTo(e.target.value)} placeholder="All" />}</Field>
            </div>
            <Button type="submit" size="sm" loading={add.pending}>Add source</Button>
          </form>
        )}

        <div>
          <p className="text-xs font-medium text-muted">AAMC categories</p>
          {editCodes ? (
            <div className="mt-1 space-y-2">
              <CategoryPicker value={codes} onChange={setCodes} />
              <div className="flex gap-2">
                <Button size="sm" loading={saveCodes.pending} onClick={async () => (await saveCodes.run(codes)) && setEditCodes(false)}>Save</Button>
                <Button size="sm" variant="ghost" onClick={() => { setCodes(notebook.category_codes); setEditCodes(false) }}>Cancel</Button>
              </div>
            </div>
          ) : (
            <div className="mt-1 flex flex-wrap items-center gap-1">
              {notebook.category_codes.map((c) => (
                <span key={c} title={categoryTitle(c)}><Badge tone="primary">{c}</Badge></span>
              ))}
              <button className="text-xs text-primary hover:underline" onClick={() => setEditCodes(true)}>{notebook.category_codes.length ? 'Edit' : 'Choose categories'}</button>
            </div>
          )}
          <p className="mt-1 text-xs text-muted">Chapters of your read books tagged with these are added automatically.</p>
        </div>

        {groups.length === 0 ? (
          <p className="text-sm text-muted">No sources yet. Add a book, or choose categories that your read books are tagged with (Library → Read &amp; tag).</p>
        ) : (
          <ul className="space-y-2">
            {groups.map((g) => (
              <li key={g.resource.id} className="rounded-lg border border-line p-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 text-sm font-medium text-ink [overflow-wrap:anywhere]">{g.resource.title}</p>
                  {g.ranges[0].origin === 'added' && g.ranges[0].sourceId && (
                    <button onClick={() => remove.run(g.ranges[0].sourceId!)} className="shrink-0 text-muted hover:text-danger" aria-label={`Remove ${g.resource.title}`}>
                      <X className="size-4" aria-hidden />
                    </button>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  {g.ranges[0].origin === 'added'
                    ? g.ranges[0].heading ?? 'All pages'
                    : `${g.ranges.length} tagged chapter${g.ranges.length === 1 ? '' : 's'}: ${g.ranges.slice(0, 3).map((r) => `p. ${r.start}–${r.end}`).join(', ')}${g.ranges.length > 3 ? '…' : ''}`}
                </p>
                {!hasText(g.resource) && (
                  <p className="mt-1 text-xs text-accent">
                    Not read yet. <Link to="/library" className="underline">Read it in the Library</Link> so the tutor can use it.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

function SubtopicsPanel({ notebook, subtopics: children }: { notebook: Notebook; subtopics: Notebook[] }) {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const create = useMutation((r, n: Parameters<typeof r.createNotebook>[0]) => r.createNotebook(n))
  const outline = useMutation(async (r) => {
    for (const n of outlineSubtopics(notebook, children)) await r.createNotebook(n)
  })
  const fromOutline = outlineSubtopics(notebook, children)
  if (notebook.parent_id && children.length === 0) return null

  return (
    <Card>
      <CardHeader title="Subtopics" icon={<ListTree className="size-4" />} />
      <CardBody className="space-y-3">
        {(create.error || outline.error) && <Alert tone="error">{create.error ?? outline.error}</Alert>}
        {children.length > 0 && (
          <ul className="space-y-0.5 text-sm">
            {children.map((c) => (
              <li key={c.id}>
                <Link to={`/notebooks/${c.id}`} className="line-clamp-2 rounded px-1.5 py-1 text-ink hover:bg-surface-2" title={c.title}>{c.title}</Link>
              </li>
            ))}
          </ul>
        )}
        {fromOutline.length > 0 && (
          <Button size="sm" variant="secondary" loading={outline.pending} onClick={() => outline.run()}>
            Add {fromOutline.length} from the AAMC outline
          </Button>
        )}
        <form
          className="flex gap-2"
          onSubmit={async (e) => {
            e.preventDefault()
            const made = await create.run({ title, parent_id: notebook.id, subject: notebook.subject })
            if (made) {
              setTitle('')
              navigate(`/notebooks/${made.id}`)
            }
          }}
        >
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New subtopic" aria-label="New subtopic name" maxLength={200} required className="h-8" />
          <Button type="submit" size="sm" loading={create.pending}>Add</Button>
        </form>
      </CardBody>
    </Card>
  )
}

export function ChatPanel(props: {
  notebook: Notebook
  /** Card description; defaults to the notebook wording. */
  description?: string
  /** Empty-state example text when there are readable sources. */
  example?: string
  /** Empty-state text when nothing readable is available. */
  unreadableHint?: string
  /** Text to start the question box with (not sent until you press Ask). */
  initialText?: string
  items: NotebookItem[]
  readable: boolean
  busy: boolean
  step: string | null
  pendingQuestion: string | null
  error: string | null
  onAsk: (text: string) => Promise<boolean>
  onCite: (c: Citation) => void
}) {
  const [text, setText] = useState(props.initialText ?? '')
  const end = useRef<HTMLDivElement>(null)
  const chat = props.items.filter((i) => i.kind === 'question' || i.kind === 'answer')
  // Older questions fold into "Past questions" so the newest answer isn't buried; nothing is removed.
  const exchanges = groupExchanges(chat)
  const latest = props.pendingQuestion ? null : (exchanges.at(-1) ?? null)
  const past = props.pendingQuestion ? exchanges : exchanges.slice(0, -1)
  const [showPast, setShowPast] = useState(false)
  const pin = useMutation((r, i: NotebookItem) => r.updateNotebookItem(i.id, { pinned: !i.pinned }))
  const remove = useMutation((r, id: string) => r.deleteNotebookItem(id))
  const renderItem = (i: NotebookItem) =>
    i.kind === 'question' ? (
      <div key={i.id} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary-soft px-3 py-2 text-sm text-ink">{i.body}</div>
    ) : (
      <div key={i.id} className="space-y-2">
        <Markdown text={i.body} citations={i.citations} onCite={props.onCite} />
        <NotCovered item={i} />
        <div className="flex items-center gap-2 text-xs text-muted">
          <span>{i.citations.length ? `${i.citations.length} page${i.citations.length === 1 ? '' : 's'} cited` : 'No pages cited'}</span>
          <button onClick={() => pin.run(i)} className={cn('inline-flex items-center gap-1 hover:text-ink', i.pinned && 'text-primary')} aria-pressed={i.pinned}>
            <Pin className="size-3.5" aria-hidden /> {i.pinned ? 'Saved' : 'Save to notes'}
          </button>
          <button onClick={() => remove.run(i.id)} className="inline-flex items-center gap-1 hover:text-danger" aria-label="Delete answer">
            <Trash2 className="size-3.5" aria-hidden />
          </button>
        </div>
      </div>
    )

  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'nearest' })
  }, [chat.length, props.pendingQuestion])

  async function send(e?: React.FormEvent) {
    e?.preventDefault()
    const question = text.trim()
    if (!question || props.busy) return
    setText('')
    const ok = await props.onAsk(question)
    if (!ok) setText(question)
  }

  return (
    <Card className="flex min-h-[28rem] flex-col">
      <CardHeader title="Ask your sources" icon={<MessageSquare className="size-4" />} description={props.description ?? "Answers use only this notebook's pages. Tap a number to see the page."} />
      <div className="flex-1 space-y-4 overflow-y-auto px-5 pb-4">
        {chat.length === 0 && !props.pendingQuestion && (
          <EmptyState compact icon={<GraduationCap className="size-5" />} title={`Ask anything about ${props.notebook.title}`}>
            {props.readable ? (props.example ?? 'For example: "Explain competitive vs noncompetitive inhibition" or "Quiz me on the Krebs cycle".') : (props.unreadableHint ?? 'Add a read source first (left panel), then ask.')}
          </EmptyState>
        )}
        {past.length > 0 && (
          <details className="rounded-xl border border-line" open={showPast} onToggle={(e) => setShowPast((e.target as HTMLDetailsElement).open)}>
            <summary className="cursor-pointer px-3 py-2 text-sm font-medium text-ink">🗂️ Past questions ({past.length})</summary>
            <ul className="divide-y divide-line border-t border-line">
              {past.map((x, k) => (
                <li key={x.question?.id ?? x.answers[0]?.id ?? k}>
                  <details>
                    <summary className="cursor-pointer px-3 py-2 text-sm text-ink hover:bg-surface-2">{x.question?.body ?? 'Answer'}</summary>
                    <div className="space-y-3 px-3 pb-3">{x.answers.map(renderItem)}</div>
                  </details>
                </li>
              ))}
            </ul>
          </details>
        )}
        {latest && (
          <>
            {latest.question && renderItem(latest.question)}
            {latest.answers.map(renderItem)}
          </>
        )}
        {props.pendingQuestion && (
          <>
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-primary-soft px-3 py-2 text-sm text-ink">{props.pendingQuestion}</div>
            <p className="flex items-center gap-2 text-sm text-muted"><Spinner /> {props.step}</p>
          </>
        )}
        <div ref={end} />
      </div>
      <div className="border-t border-line p-3">
        {props.error && <Alert tone="error" className="mb-2">{props.error}</Alert>}
        <form onSubmit={send} className="flex items-end gap-2">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                void send()
              }
            }}
            placeholder="Ask a question…"
            aria-label="Your question"
            maxLength={2000}
            className="flex-1 resize-y"
            style={{ minHeight: '2.5rem', height: '2.5rem' }}
            rows={1}
          />
          <MicButton onText={(t) => setText((prev) => appendSpeech(prev, t).slice(0, 2000))} label="Ask by voice" />
          <Button type="submit" disabled={!text.trim() || props.busy} aria-label="Send">
            <Send className="size-4" aria-hidden />
          </Button>
        </form>
      </div>
    </Card>
  )
}

export const FILL_KEY = 'mcat-os:fill-gaps'

/** Labels from a map's centre down to one box. */
function mapChain(nodes: MindNode[], id: number): string[] {
  const byId = new Map(nodes.map((n) => [n.id, n]))
  const out: string[] = []
  const seen = new Set<number>()
  for (let n = byId.get(id); n && !seen.has(n.id); n = byId.get(n.parent)) {
    seen.add(n.id)
    out.unshift(n.label)
  }
  return out
}

type MapData = { parent?: { item: string; node: number }; path?: string[] }

function NotCovered({ item }: { item: NotebookItem }) {
  const note = (item.data as { not_covered?: string | null } | null)?.not_covered
  if (!note) return null
  return <p className="rounded-md bg-accent-soft px-2 py-1 text-xs text-ink">Not in your sources: {note}</p>
}

const STUDIO: { mode: Exclude<TeachMode, 'chat'>; label: string; hint: string; icon: typeof FileText }[] = [
  { mode: 'explain', label: 'Teach me', hint: 'An interactive step-through lesson with pictures and quick checks.', icon: GraduationCap },
  { mode: 'study_guide', label: 'Study guide', hint: 'Colourful idea cards, flip-cards for terms, and a self-test.', icon: FileText },
  { mode: 'mind_map', label: 'Mind map', hint: 'How the ideas connect, branch by branch, with pages.', icon: Network },
  { mode: 'audio_script', label: 'Audio lesson', hint: 'Two hosts talk it through; listen on the go.', icon: AudioLines },
  { mode: 'activity', label: 'Games', hint: 'Match, put in order and sort: practice by playing.', icon: Gamepad2 },
]

function StudioPanel({ notebook, items, busy, step, onMake, onOpen, fillGaps, onFillGaps }: { notebook: Notebook; items: NotebookItem[]; busy: boolean; step: string | null; onMake: (mode: TeachMode, prompt: string) => Promise<boolean>; onOpen: (i: NotebookItem) => void; fillGaps: boolean; onFillGaps: (on: boolean) => void }) {
  const [topic, setTopic] = useState(notebook.title.replace(/^\d+[A-Z]\s+/, ''))
  const [making, setMaking] = useState<TeachMode | null>(null)
  const saved = items.filter((i) => i.kind === 'explain' || i.kind === 'study_guide' || i.kind === 'mind_map' || i.kind === 'audio_script' || i.kind === 'activity' || (i.kind === 'answer' && i.pinned)).reverse()
  const remove = useMutation((r, id: string) => r.deleteNotebookItem(id))

  return (
    <Card>
      <CardHeader title="Studio" icon={<Lightbulb className="size-4" />} description="Lessons made only from your sources, with page numbers." />
      <CardBody className="space-y-3">
        <Field label="Topic">{(id) => <Input id={id} value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={300} />}</Field>
        <div className="grid grid-cols-2 gap-2">
          {STUDIO.map((s) => (
            <button
              key={s.mode}
              disabled={busy || !topic.trim()}
              onClick={async () => {
                setMaking(s.mode)
                await onMake(s.mode, topic)
                setMaking(null)
              }}
              className="flex flex-col items-start gap-1 rounded-lg border border-line bg-surface-2 p-2 text-left hover:border-primary disabled:opacity-50"
            >
              <s.icon className="size-4 text-primary" aria-hidden />
              <span className="text-sm font-medium text-ink">{s.label}</span>
              <span className="text-xs text-muted">{s.hint}</span>
            </button>
          ))}
        </div>
        <label className={cn('flex items-start gap-2 rounded-lg border p-2 text-sm', fillGaps ? 'border-dashed border-tint-2 bg-tint-2-soft' : 'border-line')}>
          <input type="checkbox" className="mt-0.5 accent-forest-700" checked={fillGaps} onChange={(e) => onFillGaps(e.target.checked)} />
          <span>
            <span className="font-medium text-ink">🌐 Fill gaps with general MCAT knowledge</span>
            <span className="block text-xs text-muted">When your pages don't cover something, the AI adds it from the AAMC outline and general science. It's marked 🌐 and never gets a page number. Works for chat, Teach me, study guides and mind maps.</span>
          </span>
        </label>
        {making && <div className="flex items-center gap-2 text-sm text-muted"><Spinner /> {step}</div>}

        <div>
          <p className="mb-1 text-xs font-medium text-muted">Saved in this notebook</p>
          {saved.length === 0 ? (
            <p className="text-sm text-muted">Nothing yet.</p>
          ) : (
            <ul className="space-y-1">
              {saved.map((i) => (
                <li key={i.id} className="flex items-center gap-2">
                  <button onClick={() => onOpen(i)} className="min-w-0 flex-1 rounded px-1.5 py-1 text-left hover:bg-surface-2">
                    <span className="block truncate text-sm text-ink">{i.title ?? i.body.slice(0, 80)}</span>
                    <span className="text-xs text-muted">
                      {i.kind === 'answer' ? 'Saved answer' : i.kind === 'mind_map' && (i.data as MapData | null)?.parent ? '🔍 Deeper map' : MODE_LABELS[i.kind as TeachMode]}
                      {(i.data as { filled?: boolean } | null)?.filled ? ' · 🌐 filled gaps' : ''} · {new Date(i.created_at).toLocaleDateString()}
                    </span>
                  </button>
                  {i.kind !== 'answer' && (
                    <button onClick={() => remove.run(i.id)} className="text-muted hover:text-danger" aria-label={`Delete ${i.title ?? 'entry'}`}>
                      <Trash2 className="size-3.5" aria-hidden />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </CardBody>
    </Card>
  )
}

/** Pairs each question with the answers after it (in the order they were asked). */
export function groupExchanges(chat: NotebookItem[]): { question: NotebookItem | null; answers: NotebookItem[] }[] {
  const out: { question: NotebookItem | null; answers: NotebookItem[] }[] = []
  for (const i of chat) {
    if (i.kind === 'question' || out.length === 0) out.push({ question: i.kind === 'question' ? i : null, answers: i.kind === 'question' ? [] : [i] })
    else out[out.length - 1].answers.push(i)
  }
  return out
}

function NotebookSettings({ notebook, onDeleted }: { notebook: Notebook; onDeleted: () => void }) {
  const [title, setTitle] = useState(notebook.title)
  const [confirm, setConfirm] = useState(false)
  const rename = useMutation((r, t: string) => r.updateNotebook(notebook.id, { title: t }))
  const remove = useMutation((r) => r.deleteNotebook(notebook.id))
  return (
    <details className="rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3 text-sm">
      <summary className="cursor-pointer font-medium text-ink">Notebook settings: name, color and icon</summary>
      <div className="mt-3 space-y-3">
        {(rename.error || remove.error) && <Alert tone="error">{rename.error ?? remove.error}</Alert>}
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void rename.run(title) }}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} aria-label="Notebook name" maxLength={200} required className="h-8" />
          <Button type="submit" size="sm" variant="secondary" loading={rename.pending}>Rename</Button>
        </form>
        <div className="rounded-lg border border-line p-3">
          <p className="mb-2 font-medium text-ink">🎨 Color and icon</p>
          <LookPanel kind="notebook" id={notebook.id} />
        </div>
        {confirm ? (
          <div className="space-y-2 rounded-lg border border-danger/30 bg-danger-soft p-2">
            <p className="text-ink">Delete this notebook with its chat and lessons? Your books are not touched, and subtopic notebooks are kept.</p>
            <div className="flex gap-2">
              <Button size="sm" variant="danger" loading={remove.pending} onClick={async () => { await remove.run(); onDeleted() }}>Delete</Button>
              <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <Button size="sm" variant="danger" onClick={() => setConfirm(true)}><Trash2 className="size-4" aria-hidden /> Delete notebook</Button>
        )}
      </div>
    </details>
  )
}

function Overlay({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-6" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cn('flex max-h-[90vh] w-full flex-col', wide ? 'max-w-6xl' : 'max-w-3xl', 'rounded-t-2xl border border-line bg-surface shadow-xl sm:rounded-2xl')} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-3 border-b border-line px-5 py-3">
          <h2 className="font-serif text-lg font-semibold text-ink">{title}</h2>
          <button onClick={onClose} className="text-muted hover:text-ink" aria-label="Close"><X className="size-5" aria-hidden /></button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  )
}

function ReaderOverlay({
  item,
  items,
  onOpen,
  onClose,
  onCite,
  onZoom,
  step,
  error,
}: {
  item: NotebookItem
  items: NotebookItem[]
  onOpen: (i: NotebookItem) => void
  onClose: () => void
  onCite: (c: Citation) => void
  onZoom: (item: NotebookItem, node: MindNode) => void
  step: string | null
  error: string | null
}) {
  const d = (item.data ?? {}) as { nodes?: MindNode[]; lines?: AudioLine[]; guide?: StudyGuide; activity?: Activity; quiz?: QuizItem[]; filled?: boolean; lesson?: Lesson } & MapData
  const filled = d.filled === true
  // Deeper maps made from this one, by the box they zoom into.
  const children = new Map<number, NotebookItem>()
  for (const i of items) {
    const p = (i.data as MapData | null)?.parent
    if (i.kind === 'mind_map' && p?.item === item.id && !children.has(p.node)) children.set(p.node, i)
  }
  // The trail back to the overview map.
  const trail: NotebookItem[] = []
  const seen = new Set([item.id])
  for (let p = d.parent; p; ) {
    const up = items.find((i) => i.id === p!.item)
    if (!up || seen.has(up.id)) break
    seen.add(up.id)
    trail.unshift(up)
    p = (up.data as MapData | null)?.parent
  }
  const [zoomingFrom, setZoomingFrom] = useState(false)
  const [outline, setOutline] = useState(false)
  const isMap = item.kind === 'mind_map' && Array.isArray(d.nodes) && d.nodes.length > 0
  const isAudio = item.kind === 'audio_script' && Array.isArray(d.lines) && d.lines.length > 0
  const isGuide = item.kind === 'study_guide' && Boolean(d.guide)
  const isGames = item.kind === 'activity' && Boolean(d.activity)
  const isLesson = item.kind === 'explain' && Boolean(d.lesson?.steps?.length)
  const hint = isMap && !outline
    ? 'Tap a box to see what it means and open its branch; tap a page to read it.'
    : isAudio
      ? 'Tap a line to jump to it, or a page to check it.'
      : isGames
        ? 'Every answer comes from your pages; tap a page to check it.'
        : 'Tap a number or page to check it.'
  return (
    <Overlay title={item.title ?? MODE_LABELS[item.kind as TeachMode] ?? 'Saved answer'} onClose={onClose} wide={item.kind === 'mind_map'}>
    <FilledContext.Provider value={filled}>
      {trail.length > 0 && (
        <nav aria-label="Map trail" className="mb-3 flex flex-wrap items-center gap-1 text-sm">
          {trail.map((t) => (
            <span key={t.id} className="flex items-center gap-1">
              <button className="rounded-md px-1.5 py-0.5 text-primary hover:bg-primary-soft" onClick={() => onOpen(t)}>
                {(t.data as MapData | null)?.parent ? ((t.data as { nodes?: MindNode[] }).nodes?.[0]?.label ?? t.title) : `🗺️ ${t.title ?? 'Overview'}`}
              </button>
              <span className="text-muted" aria-hidden>›</span>
            </span>
          ))}
          <span className="px-1.5 font-medium text-ink" aria-current="page">{d.nodes?.[0]?.label ?? item.title}</span>
        </nav>
      )}
      {(isMap || isGuide || isGames || isLesson) && (
        <div className="mb-3 flex gap-2 text-sm">
          <button className={cn('rounded-md px-2 py-1', !outline ? 'bg-primary-soft font-medium text-primary' : 'text-muted')} onClick={() => setOutline(false)}>{isMap ? 'Map' : isGames ? 'Play' : isLesson ? 'Lesson' : 'Cards'}</button>
          <button className={cn('rounded-md px-2 py-1', outline ? 'bg-primary-soft font-medium text-primary' : 'text-muted')} onClick={() => setOutline(true)}>{isGames ? 'Answer key' : 'Outline'}</button>
        </div>
      )}
      {outline || !(isMap || isAudio || isGuide || isGames || isLesson) ? (
        <>
          <Markdown text={item.body} citations={item.citations} onCite={onCite} />
          {item.kind === 'explain' && d.quiz && d.quiz.length > 0 && <div className="mt-4"><Quiz items={d.quiz} citations={item.citations} onCite={onCite} /></div>}
        </>
      ) : isMap ? (
        <>
          <MindMap
            nodes={d.nodes!}
            citations={item.citations}
            onCite={onCite}
            filled={filled}
            deeper={new Set(children.keys())}
            zooming={zoomingFrom && step ? step : null}
            onZoom={(node) => {
              const child = children.get(node.id)
              if (child) return onOpen(child)
              setZoomingFrom(true)
              onZoom(item, node)
            }}
          />
          {zoomingFrom && !step && error && <Alert tone="error" className="mt-2">{error}</Alert>}
        </>
      ) : isAudio ? (
        <AudioLesson item={item} citations={item.citations} onCite={onCite} />
      ) : isLesson ? (
        <LessonView lesson={d.lesson!} citations={item.citations} onCite={onCite} />
      ) : isGuide ? (
        <StudyGuideView guide={d.guide!} citations={item.citations} onCite={onCite} />
      ) : (
        <Games activity={d.activity!} citations={item.citations} onCite={onCite} />
      )}
      <div className="mt-3"><NotCovered item={item} /></div>
      <p className="mt-3 text-xs text-muted">
        {filled ? 'Made from your sources plus 🌐 general MCAT knowledge (marked, no pages)' : 'Made from your sources'}{item.model ? ` by ${item.model}` : ''}. {hint}
      </p>
    </FilledContext.Provider>
    </Overlay>
  )
}

export function CitationOverlay({ citation, resources, onClose }: { citation: Citation; resources: Resource[]; onClose: () => void }) {
  const { repo } = useData()
  const navigate = useNavigate()
  const resource = resources.find((r) => r.id === citation.resource_id)
  const page = useRepoQuery(`cite:${citation.resource_id}:${citation.page}`, (r) => r.getPageRange(citation.resource_id, citation.page, citation.page))
  const [openError, setOpenError] = useState<string | null>(null)

  async function open() {
    if (!resource) return
    setOpenError(null)
    if (canOpenInReader(resource)) return navigate(readerUrl(resource.id, citation.page))
    try {
      const url = await repo.openResourceUrl(resource)
      const pdf = resource.storage_path || /\.pdf($|\?)/i.test(url)
      window.open(pdf ? `${url}#page=${citation.page}` : url, '_blank', 'noopener')
    } catch (e) {
      setOpenError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <Overlay title={`${resource?.title ?? 'Source'}, page ${citation.page}`} onClose={onClose}>
      {openError && <Alert tone="error" className="mb-3">{openError}</Alert>}
      {page.loading && !page.data ? (
        <Spinner />
      ) : page.error ? (
        <Alert tone="error">{page.error.message}</Alert>
      ) : page.data?.[0] ? (
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{page.data[0].text}</p>
      ) : (
        <p className="text-sm text-muted">The saved text of this page is no longer available.</p>
      )}
      {resource && (
        <Button className="mt-4" variant="secondary" onClick={open}>
          <ExternalLink className="size-4" aria-hidden /> Open the file
        </Button>
      )}
    </Overlay>
  )
}
