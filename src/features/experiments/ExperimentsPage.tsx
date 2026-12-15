import { ExternalLink, FlaskConical, Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, Input, PageHeader, Spinner } from '@/components/ui'
import { withAiRetry } from '@/data/aiRetry'
import { CONTENT_CATEGORIES, sectionOfCategory, type SectionId } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { PaperAbstract } from '@/data/types'
import { cn } from '@/lib/cn'
import { EXPERIMENT_PREFIX } from './passageBlocks'

type Science = Exclude<SectionId, 'cars'>
const SECTIONS: { id: Science; label: string; emoji: string; tint: string; soft: string; topics: string[] }[] = [
  { id: 'bb', label: 'Bio/Biochem', emoji: '🧬', tint: 'bg-tint-5', soft: 'bg-tint-5-soft', topics: ['enzyme inhibition', 'mitochondrial metabolism', 'gene expression regulation', 'T cell immune response', 'membrane transporters', 'insulin signaling'] },
  { id: 'cp', label: 'Chem/Phys', emoji: '⚗️', tint: 'bg-tint-2', soft: 'bg-tint-2-soft', topics: ['hemoglobin oxygen binding', 'drug solubility pH', 'protein folding thermodynamics', 'ultrasound imaging', 'blood flow pressure', 'antioxidant redox'] },
  { id: 'ps', label: 'Psych/Soc', emoji: '🧠', tint: 'bg-tint-3', soft: 'bg-tint-3-soft', topics: ['sleep and memory', 'stress and cortisol', 'adolescent social media', 'stereotype threat', 'habit formation', 'health disparities'] },
]

const codesOf = (s: Science) => CONTENT_CATEGORIES.map((c) => c.code).filter((c) => sectionOfCategory(c) === s)

/** Original MCAT experiment passages written from the abstracts of real, recent papers, with the source cited. */
export function ExperimentsPage() {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const setsQ = useRepoQuery('practice-sets', (r) => r.listPracticeSets())
  const [section, setSection] = useState<Science>('bb')
  const [topic, setTopic] = useState('')
  const [papers, setPapers] = useState<PaperAbstract[] | null>(null)
  const [searching, setSearching] = useState(false)
  const [writing, setWriting] = useState<string | null>(null)
  const [step, setStep] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const sec = SECTIONS.find((s) => s.id === section)!
  const recent = (setsQ.data ?? []).filter((s) => s.title.startsWith(EXPERIMENT_PREFIX)).slice(0, 6)

  async function search(t: string) {
    const q = t.trim()
    if (q.length < 3) return
    setTopic(q)
    setSearching(true)
    setError(null)
    setPapers(null)
    try {
      setPapers(await repo.findAbstracts({ topic: q }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not search for papers.')
    } finally {
      setSearching(false)
    }
  }

  async function write(p: PaperAbstract) {
    setWriting(p.id)
    setError(null)
    setStep('Reading the abstract and writing the passage…')
    try {
      const r = await withAiRetry(() => repo.generateExperiment({ id: p.id, source: p.source, codes: codesOf(section) }), { onStep: setStep })
      const short = r.paper.title.length > 70 ? `${r.paper.title.slice(0, 67)}…` : r.paper.title
      const set = await repo.createPracticeSet(
        { title: `${EXPERIMENT_PREFIX} · ${short}`.slice(0, 200), category_codes: [...new Set(r.questions.flatMap((q) => q.category_codes))].slice(0, 20), origin: 'ai', model: r.model },
        r.questions.map((q) => ({ ...q, resource_id: null })),
      )
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not write the passage.')
      setWriting(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Experiment Passages"
        description="Practise the passage type the real exam loves: a real experiment. Pick a recent paper and the AI writes an original MCAT-style passage and 5 questions from its published abstract. The source is cited under the passage, and any passage with a number that isn't in the abstract is thrown away."
      />
      <div className="space-y-4">
        <Link to="/research" className="flex items-center gap-3 rounded-xl border border-line bg-tint-3-soft px-4 py-3 text-sm text-ink hover:ring-2 hover:ring-primary/30">
          <span className="text-2xl" aria-hidden>🔭</span>
          <span><strong>New to experiment passages?</strong> Warm up in the Research Room: work a study step by step, from hypothesis to limitations.</span>
        </Link>
        <Card>
          <CardHeader title="🔬 Find a recent study" description="Papers from the last two years with an abstract, searched on Europe PMC (free, no account)." />
          <CardBody className="space-y-3 pt-0">
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Section">
              {SECTIONS.map((s) => (
                <button key={s.id} type="button" role="radio" aria-checked={section === s.id} onClick={() => setSection(s.id)}
                  className={cn('rounded-full border px-3 py-1.5 text-sm', section === s.id ? cn(s.soft, 'border-transparent font-semibold text-ink ring-2 ring-primary/40') : 'border-line text-muted hover:text-ink')}>
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {sec.topics.map((t) => (
                <button key={t} type="button" onClick={() => void search(t)} className={cn('rounded-full px-2.5 py-1 text-xs text-ink hover:ring-2 hover:ring-primary/30', sec.soft)}>{t}</button>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void search(topic) }}>
              <Input aria-label="Topic" placeholder="Or type a topic, e.g. kidney sodium transport" value={topic} onChange={(e) => setTopic(e.target.value)} />
              <Button type="submit" loading={searching} disabled={topic.trim().length < 3}><Search className="size-4" /> Search</Button>
            </form>
            {error && <Alert tone="error">{error}</Alert>}
          </CardBody>
        </Card>

        {searching && <Spinner label="Searching recent papers" />}
        {papers && papers.length === 0 && <Alert tone="info">No recent papers with an abstract matched "{topic}". Try a broader topic.</Alert>}
        {papers && papers.length > 0 && (
          <div className="grid gap-3 md:grid-cols-2 [&>*]:min-w-0">
            {papers.map((p) => (
              <Card key={`${p.source}:${p.id}`} className="relative overflow-hidden">
                <span className={cn('absolute inset-x-0 top-0 h-1.5', sec.tint)} />
                <CardBody className="space-y-2 pt-5">
                  <p className="font-semibold text-ink">{p.title}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {p.journal && <Badge>{p.journal}</Badge>}
                    {p.year && <Badge tone="primary">{p.year}</Badge>}
                  </div>
                  <button type="button" className="text-sm text-primary hover:underline" aria-expanded={open === p.id} onClick={() => setOpen(open === p.id ? null : p.id)}>
                    {open === p.id ? 'Hide the abstract' : 'Read the abstract'}
                  </button>
                  {open === p.id && <p className="rounded-lg bg-surface-2 p-3 text-sm text-ink">{p.abstract}</p>}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button size="sm" onClick={() => void write(p)} loading={writing === p.id} disabled={writing !== null}><FlaskConical className="size-4" /> Write the passage</Button>
                    <a href={p.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">Open paper <ExternalLink className="size-3.5" /></a>
                  </div>
                  {writing === p.id && <p className="text-xs text-muted" role="status">{step}</p>}
                </CardBody>
              </Card>
            ))}
          </div>
        )}

        {recent.length > 0 && (
          <Card>
            <CardHeader title="Your experiment passages" />
            <CardBody className="pt-0">
              <ul className="divide-y divide-line rounded-lg border border-line">
                {recent.map((s) => (
                  <li key={s.id} className="flex items-center gap-3 px-3 py-2.5 text-sm">
                    <Link to={`/practice/${s.id}`} className="min-w-0 flex-1 truncate text-ink hover:text-primary hover:underline">{s.title.replace(`${EXPERIMENT_PREFIX} · `, '')}</Link>
                    <Badge>{s.status === 'done' ? 'Done' : 'Open'}</Badge>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        )}
      </div>
    </>
  )
}
