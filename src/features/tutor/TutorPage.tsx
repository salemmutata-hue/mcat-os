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
import { bookCount, findTutorNotebook, newTutorNotebook, SCOPES, STYLES, styledPrompt, tutorRanges, type TutorScope, type TutorStyle } from './tutor'

const SCOPE_KEY = 'mcat-os:tutor-scope'
const STYLE_KEY = 'mcat-os:tutor-style'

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
  const [tab, setTab] = useState<'ask' | 'recall'>(() => (params.get('mode') === 'recall' ? 'recall' : 'ask'))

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
      await askNotebook(repo, { notebook, mode: 'chat', prompt, ranges, items: data.items, fillGaps }, setStep, sleep)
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
        {([['ask', '💬 Ask a question'], ['recall', '🗣️ Explain it back']] as const).map(([id, label]) => (
          <button
            key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={cn('rounded-full border-2 px-4 py-1.5 text-sm font-semibold', tab === id ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:text-ink')}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'recall' ? (
        <ExplainBack notebook={data.notebook} ranges={ranges} readable={books > 0} onCite={setCite} sleep={sleep} />
      ) : (
      <>
      <div className="mb-4 space-y-3">
        <div role="radiogroup" aria-label="How to explain" className="flex flex-wrap gap-2">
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

      <ChatPanel
        notebook={data.notebook ?? { id: '', user_id: '', parent_id: null, title: scopeTitle, subject: null, description: null, category_codes: [], sort: 0, created_at: '', updated_at: '' }}
        items={data.items}
        readable={books > 0}
        busy={step !== null}
        step={step}
        pendingQuestion={pending}
        error={error}
        onAsk={ask}
        onCite={setCite}
        initialText={params.get('ask')?.slice(0, 1000) ?? undefined}
        description="Answers use only your read books. Tap a number to see the page."
        example='For example: "Why does a competitive inhibitor raise Km but not Vmax?" Pick "Quiz me back" to be taught with questions.'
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
