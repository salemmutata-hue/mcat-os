import { Link, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import { Alert, PageHeader, Select, Spinner } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { Citation } from '@/data/types'
import { ChatPanel, CitationOverlay, FILL_KEY } from '@/features/notebooks/NotebookPage'
import { askNotebook } from '@/features/notebooks/sources'
import { tint } from '@/features/notebooks/tints'
import { cn } from '@/lib/cn'
import { ExplainBack } from './ExplainBack'
import { loadProgress, personaLabel, personaOf, PERSONAS, type TutorPersona } from './personas'
import { TeachMe } from './TeachMe'
import { bookCount, findTutorNotebook, newTutorNotebook, SCOPES, STYLES, styledPrompt, tutorRanges, type TutorScope, type TutorStyle } from './tutor'

const SCOPE_KEY = 'mcat-os:tutor-scope'
const STYLE_KEY = 'mcat-os:tutor-style'
const PERSONA_KEY = 'mcat-os:tutor-persona'

/** AI Tutor: ask anything, answered only from the books you have read (with page citations), in the explanation style you pick. */
export function TutorPage({ sleep }: { sleep?: (ms: number) => Promise<void> }) {
  const { repo, invalidate } = useData()
  const [params] = useSearchParams()
  const q = useRepoQuery('tutor', async (r) => {
    const [notebooks, sections, resources] = await Promise.all([r.listNotebooks(), r.listSections(), r.listResources()])
    const notebook = findTutorNotebook(notebooks)
    const items = notebook ? await r.listNotebookItems(notebook.id) : []
    return { notebook, sections, resources, items }
  })
  const [scope, setScope] = useState<TutorScope>(() => (localStorage.getItem(SCOPE_KEY) as TutorScope) || 'all')
  const [style, setStyle] = useState<TutorStyle>(() => (localStorage.getItem(STYLE_KEY) as TutorStyle) || 'plain')
  const [fillGaps, setFillGaps] = useState(() => localStorage.getItem(FILL_KEY) === '1')
  const [step, setStep] = useState<string | null>(null)
  const [pending, setPending] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [cite, setCite] = useState<Citation | null>(null)
  const [persona, setPersona] = useState<TutorPersona>(() => personaOf(localStorage.getItem(PERSONA_KEY))?.id ?? 'none')
  const [notice, setNotice] = useState<string | null>(null)
  const [tab, setTab] = useState<'ask' | 'recall' | 'teach'>(() => {
    const m = params.get('mode')
    return m === 'recall' || m === 'teach' ? m : 'ask'
  })

  if (q.loading && !q.data) return <div className="flex justify-center py-12"><Spinner /></div>
  if (q.error && !q.data) return <Alert tone="error" title="Couldn't load the AI Tutor">{q.error.message}</Alert>
  const data = q.data!
  const validScope = SCOPES.some((s) => s.id === scope) ? scope : 'all'
  const ranges = tutorRanges(validScope, data.resources, data.sections)
  const books = bookCount(ranges)

  async function ask(text: string) {
    setError(null)
    const prompt = styledPrompt(style, text)
    setPending(prompt)
    setStep('Starting…')
    try {
      const notebook = data.notebook ?? (await repo.createNotebook(newTutorNotebook()))
      const p = personaOf(persona)
      let progress: string | undefined
      if (p?.id === 'coach') {
        setStep('Reading your study log…')
        progress = await loadProgress(repo)
      }
      const saved = await askNotebook(repo, { notebook, mode: 'chat', prompt, ranges, items: data.items, fillGaps, ...(p ? { persona: { id: p.id, label: personaLabel(p.id), progress } } : {}) }, setStep, sleep)
      const answer = saved.find((i) => i.kind === 'answer')
      setNotice(p && answer && (answer.data as { persona?: string } | null)?.persona !== p.id ? `This answer came from the regular tutor: redeploy the \`ai\` function (Settings shows how) so ${p.name} can take over.` : null)
      invalidate()
      return true
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      return false
    } finally {
      setStep(null)
      setPending(null)
    }
  }

  const scopeTitle = SCOPES.find((s) => s.id === validScope)?.title ?? 'All my books'

  return (
    <>
      <PageHeader
        title="AI Tutor"
        description="Ask anything. Answers come only from the books you have read, with the page numbers they used. Pick how you want it explained."
      />
      {repo.kind !== 'supabase' && (
        <Alert tone="warning" className="mb-4">The AI tutor only works when you are signed in (not in local mode).</Alert>
      )}

      <div role="tablist" aria-label="Tutor mode" className="mb-4 flex flex-wrap gap-2">
        {([['ask', '💬 Ask a question'], ['recall', '🗣️ Explain it back'], ['teach', '🎓 Teach Me, Professor Salem']] as const).map(([id, label]) => (
          <button
            key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={cn('rounded-full border-2 px-4 py-1.5 text-sm font-semibold', tab === id ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:text-ink')}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'recall' ? (
        <ExplainBack initialTopic={params.get('topic')?.slice(0, 200) ?? undefined} notebook={data.notebook} ranges={ranges} readable={books > 0} onCite={setCite} sleep={sleep} />
      ) : tab === 'teach' ? (
        <TeachMe notebook={data.notebook} ranges={ranges} readable={books > 0} onCite={setCite} sleep={sleep} />
      ) : (
      <>
      <div className="mb-4 space-y-3">
        <PersonaPicker value={persona} onChange={(id) => { setPersona(id); setNotice(null); localStorage.setItem(PERSONA_KEY, id) }} />
        <div role="radiogroup" aria-label="How to explain" className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted">Format</span>
          {STYLES.map((s) => {
            const t = tint(s.tint - 1)
            const on = style === s.id
            return (
              <button
                key={s.id}
                role="radio"
                aria-checked={on}
                onClick={() => {
                  setStyle(s.id)
                  localStorage.setItem(STYLE_KEY, s.id)
                }}
                className={cn('inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition', on ? cn(t.soft, t.border, 'font-medium text-ink') : 'border-line bg-surface text-muted hover:text-ink')}
              >
                <span aria-hidden>{s.emoji}</span> {s.label}
              </button>
            )
          })}
        </div>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-muted">Search in</span>
            <Select
              value={validScope}
              onChange={(e) => {
                setScope(e.target.value as TutorScope)
                localStorage.setItem(SCOPE_KEY, e.target.value)
              }}
              aria-label="Search in"
              className="w-auto"
            >
              {SCOPES.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
            </Select>
          </label>
          <span className="text-muted">{books === 0 ? 'No read books here yet' : `${books} read book${books === 1 ? '' : 's'}`}</span>
          <label className="ml-auto flex items-center gap-2">
            <input
              type="checkbox"
              checked={fillGaps}
              onChange={(e) => {
                setFillGaps(e.target.checked)
                localStorage.setItem(FILL_KEY, e.target.checked ? '1' : '0')
              }}
            />
            <span>Fill gaps with general knowledge <span className="text-muted">(marked 🌐, never given page numbers)</span></span>
          </label>
        </div>
      </div>

      {notice && <Alert tone="info" className="mb-3">{notice}</Alert>}
      <ChatPanel
        notebook={data.notebook ?? { id: '', user_id: '', parent_id: null, title: scopeTitle, subject: null, description: null, category_codes: [], sort: 0, created_at: '', updated_at: '' }}
        items={data.items}
        readable={books > 0 || persona === 'coach'}
        busy={step !== null}
        step={step}
        pendingQuestion={pending}
        error={error}
        onAsk={ask}
        onCite={setCite}
        initialText={params.get('ask')?.slice(0, 1000) ?? undefined}
        description="Answers use only your read books. Tap a number to see the page."
        example={personaOf(persona) ? `${personaOf(persona)!.emoji} Try: "${personaOf(persona)!.example}"` : 'For example: "Why does a competitive inhibitor raise Km but not Vmax?" Pick a personality above to change who teaches you.'}
        unreadableHint="Run Read & tag on your books in the Library first, then ask."
      />
      </>
      )}

      <p className="mt-3 text-xs text-muted">
        Chats are saved in the <strong>{data.notebook ? <Link className="text-primary hover:underline" to={`/notebooks/${data.notebook.id}`}>AI Tutor (whole library)</Link> : 'AI Tutor (whole library)'}</strong> notebook. For a subject with mind maps, games and audio lessons, use <Link to="/notebooks" className="text-primary hover:underline">Notebooks</Link>.
      </p>

      {cite && <CitationOverlay citation={cite} resources={data.resources} onClose={() => setCite(null)} />}
    </>
  )
}

/** "Who's teaching?": the tutor's personalities. Same AI and same rules (your books, with pages); a different voice and approach. */
function PersonaPicker({ value, onChange }: { value: TutorPersona; onChange: (id: TutorPersona) => void }) {
  const on = personaOf(value)
  return (
    <section aria-label="Who's teaching?" className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-semibold text-ink">Who's teaching?</h2>
        <p className="text-xs text-muted">Same AI, same rule: only your books, with page numbers. Just a different teacher.</p>
      </div>
      <div role="radiogroup" aria-label="Tutor personality" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {[{ id: 'none' as const, name: 'Regular tutor', emoji: '💬', tint: 2, does: 'Straight answers' }, ...PERSONAS].map((p) => {
          const t = tint(p.tint)
          const sel = value === p.id
          return (
            <button
              key={p.id} type="button" role="radio" aria-checked={sel} onClick={() => onChange(p.id)}
              className={cn('flex items-center gap-2 rounded-2xl border-2 p-2 text-left transition', sel ? cn(t.soft, t.border, 'shadow-sm') : 'border-line bg-surface hover:border-primary/40')}
            >
              <span aria-hidden className={cn('grid size-9 shrink-0 place-items-center rounded-full text-xl transition', sel ? 'scale-110 bg-surface' : t.soft)}>{p.emoji}</span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold text-ink">{p.name.replace(/^The (Accountability )?/, '')}</span>
                <span className="block text-[11px] leading-tight text-muted">{p.does}</span>
              </span>
            </button>
          )
        })}
      </div>
      {on && (
        <p className={cn('flex items-center gap-2 rounded-2xl px-3 py-2 text-sm', tint(on.tint).soft)}>
          <span aria-hidden className="text-xl">{on.emoji}</span>
          <span><strong className="text-ink">{on.name}:</strong> <em className="text-ink">{on.catchphrase}</em>{on.id === 'coach' && <span className="block text-xs text-muted">Uses only your real study log (minutes, tasks, exam date). Nothing is estimated.</span>}</span>
        </p>
      )}
    </section>
  )
}
