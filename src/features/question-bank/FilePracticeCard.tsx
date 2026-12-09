import { Play } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, Field, Select } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { guessPublisher, publisherName, type PublisherId } from '@/features/resources/publisher'
import { CategoryPicker } from '@/features/topics/CategoryPicker'
import { buildFileSet, isPlayable, pickBankQuestions } from './importFiles'

const SIZES = [10, 20, 30, 59]

const pubName = (p: string) => (p === 'other' ? 'other' : publisherName(p as PublisherId))

/** Starts a practice set from questions in the user's own files. */
export function FilePracticeCard() {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const q = useRepoQuery('bank-summaries', async (r) => {
    const [summaries, used, resources] = await Promise.all([r.listBankSummaries(), r.listUsedBankQuestionIds(), r.listResources()])
    return { summaries, used: new Set(used), resources }
  })
  const [scope, setScope] = useState('all')
  // "/questions?codes=4A" (from Subjects & Topics) starts with those topics picked.
  const [params] = useSearchParams()
  const preset = (params.get('codes') ?? '').split(',').filter(Boolean)
  const [codes, setCodes] = useState<string[]>(preset)
  const [size, setSize] = useState(10)
  const [unusedOnly, setUnusedOnly] = useState(true)
  const [showTopics, setShowTopics] = useState(preset.length > 0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (!q.data) return q.error ? <Alert tone="error" className="mb-6">{q.error.message}</Alert> : null
  const { summaries, used, resources } = q.data
  const playable = summaries.filter(isPlayable)
  if (summaries.length === 0) return null

  const fileIds = [...new Set(summaries.map((s) => s.resource_id))]
  const files = resources.filter((r) => fileIds.includes(r.id)).sort((a, b) => a.title.localeCompare(b.title))
  const publishers = [...new Set(files.map((f) => guessPublisher(f) ?? 'other'))]
  const resourceIds = scope === 'all' ? [] : scope.startsWith('pub:') ? files.filter((f) => (guessPublisher(f) ?? 'other') === scope.slice(4)).map((f) => f.id) : [scope]
  const pick = { resourceIds, codes, size, unusedOnly }
  const available = pickBankQuestions(summaries, used, { ...pick, size: Number.MAX_SAFE_INTEGER }).length
  const label = scope === 'all' ? 'My files' : scope.startsWith('pub:') ? pubName(scope.slice(4)) : (files.find((f) => f.id === scope)?.title ?? 'My file')

  async function start() {
    setBusy(true)
    setError(null)
    try {
      const date = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      const set = await buildFileSet(repo, pick, `${label} · ${date}`.slice(0, 200))
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not make the set.')
      setBusy(false)
    }
  }

  return (
    <Card className="mb-6">
      <CardHeader
        title="Practice from your files"
        description={`${playable.length} of ${summaries.length} imported questions can be practised (four choices and a known answer). ${used.size} done so far.`}
      />
      <CardBody className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Questions from">
            {(id) => (
              <Select id={id} value={scope} onChange={(e) => setScope(e.target.value)}>
                <option value="all">All my files</option>
                {publishers.length > 1 && publishers.map((p) => <option key={p} value={`pub:${p}`}>All {pubName(p)} files</option>)}
                {files.map((f) => <option key={f.id} value={f.id}>{f.title}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Number of questions">
            {(id) => (
              <Select id={id} value={size} onChange={(e) => setSize(Number(e.target.value))}>
                {SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
              </Select>
            )}
          </Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-ink">
            <input type="checkbox" checked={unusedOnly} onChange={(e) => setUnusedOnly(e.target.checked)} className="size-4 accent-forest-700" />
            Only questions I haven't done
          </label>
        </div>
        <div>
          <button className="text-sm text-primary hover:underline" onClick={() => setShowTopics((v) => !v)}>
            {showTopics ? 'Hide topics' : codes.length ? `Topics: ${codes.join(', ')}` : 'Limit to topics (optional)'}
          </button>
          {showTopics && (
            <div className="mt-2">
              <CategoryPicker value={codes} onChange={setCodes} />
              <p className="mt-1 text-xs text-muted">Topics come from the Read &amp; tag labels on the pages each question is on.</p>
            </div>
          )}
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <span className="text-sm text-muted">{available} question{available === 1 ? '' : 's'} match</span>
          <Button onClick={() => void start()} loading={busy} disabled={busy || available === 0}>
            <Play className="size-4" /> Start {Math.min(size, available) || size} questions
          </Button>
        </div>
      </CardBody>
    </Card>
  )
}
