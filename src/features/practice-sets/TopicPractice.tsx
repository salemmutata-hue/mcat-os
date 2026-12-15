import { GraduationCap, Play, Sparkles } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { buildFileSet } from '@/features/question-bank/importFiles'
import { cn } from '@/lib/cn'
import { buildPracticeSet, type BuildDeps } from './generate'
import { newDraft, saveDraft, timeLimitSeconds } from './testMode'
import { scienceCodes, teachingChapters, topicBank, topicRecord } from './topicPractice'

const BANK_SIZES = [5, 10, 20] as const
const AI_SIZES = [5, 10] as const

const day = () => new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

function Chips<T extends string | number | boolean>({ label, options, value, onChange }: { label: string; options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      {options.map(([v, text]) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn('rounded-full border px-3 py-1 text-sm', value === v ? 'border-primary bg-surface font-semibold text-primary' : 'border-line bg-surface/60 text-muted hover:text-ink')}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

function Panel({ tint, title, badge, children }: { tint: string; title: ReactNode; badge?: ReactNode; children: ReactNode }) {
  return (
    <section className={cn('space-y-3 rounded-xl p-4', tint)}>
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold text-ink">{title}</h3>
        {badge}
      </div>
      {children}
    </section>
  )
}

/**
 * Practice for one topic: first questions from the user's own question
 * files tagged with its AAMC categories (tutor or timed), then new
 * AI-written questions from the tagged book pages, and a link to the AI tutor.
 * Every answer goes through a normal practice set, so it counts in mistakes,
 * recovery and analytics.
 */
export function TopicPractice({ codes, name, note, deps }: { codes: string[]; name: string; note?: string; deps?: Partial<BuildDeps> }) {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const q = useRepoQuery(`topic-practice:${codes.join(',')}`, async (r) => {
    const safe = <T,>(p: Promise<T[]>) => p.catch(() => [] as T[])
    const [summaries, used, resources, answered, sections] = await Promise.all([
      safe(r.listBankSummaries()),
      safe(r.listUsedBankQuestionIds()),
      r.listResources(),
      safe(r.listAnsweredPracticeQuestions()),
      scienceCodes(codes).length ? safe(r.listSections({ codes: scienceCodes(codes) })) : Promise.resolve([]),
    ])
    return {
      bank: topicBank(summaries, new Set(used), resources, codes),
      record: topicRecord(answered, codes),
      chapters: teachingChapters(sections, resources, codes),
    }
  })
  const [size, setSize] = useState<number>(10)
  const [timed, setTimed] = useState(false)
  const [includeDone, setIncludeDone] = useState(false)
  const [aiSize, setAiSize] = useState<number>(5)
  const [busy, setBusy] = useState<'bank' | 'ai' | null>(null)
  const [step, setStep] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const science = scienceCodes(codes)
  const codeList = codes.map((c) => c.replace('CARS-', 'CARS ')).join(', ')
  const askTutor = `/tutor?ask=${encodeURIComponent(`Teach me ${name}: the key ideas, how the MCAT tests them, and the common traps.`)}`

  if (codes.length === 0) {
    return (
      <Card>
        <CardHeader title="🎯 Practice this topic" />
        <CardBody className="pt-0">
          <p className="text-sm text-muted">Add AAMC content categories to this topic (Edit) to find matching questions in your files and write new ones from your books.</p>
        </CardBody>
      </Card>
    )
  }

  const data = q.data
  const bank = data?.bank
  const pool = bank ? (includeDone || bank.fresh === 0 ? bank.playable : bank.fresh) : 0
  const take = Math.min(size, pool)

  async function startBank() {
    setBusy('bank')
    setError(null)
    try {
      const set = await buildFileSet(repo, { resourceIds: [], codes, size, unusedOnly: !(includeDone || bank!.fresh === 0) }, `🎯 ${name} · ${day()}`.slice(0, 200))
      if (timed) saveDraft(newDraft(set.id, timeLimitSeconds(await repo.listPracticeQuestions(set.id))))
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start the set.')
      setBusy(null)
    }
  }

  async function writeAi() {
    setBusy('ai')
    setError(null)
    setStep('Starting…')
    try {
      const { set, note: stopped } = await buildPracticeSet({ codes: science, size: aiSize, title: `✨ AI · ${name} · ${day()}` }, { repo, ...deps }, setStep)
      invalidate()
      navigate(`/practice/${set.id}`, { state: { note: stopped } })
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setBusy(null)
    } finally {
      setStep(null)
    }
  }

  return (
    <Card>
      <CardHeader
        title="🎯 Practice this topic"
        description={`Questions tagged ${codeList}. Every answer counts in your mistakes, Point Recovery and analytics.`}
      />
      <CardBody className="space-y-4 pt-0">
        {q.error && <Alert tone="error">{q.error.message}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
        {!data ? (
          <p className="text-sm text-muted">Counting your questions…</p>
        ) : (
          <>
            <Panel tint="bg-tint-1-soft" title="📚 From your question banks" badge={<Badge>Your files</Badge>}>
              {bank!.playable === 0 ? (
                <p className="text-sm text-muted">
                  {bank!.tagged > 0
                    ? `${bank!.tagged} question${bank!.tagged === 1 ? ' is' : 's are'} tagged ${codeList} in your files, but none has four choices and a known answer yet.`
                    : `None of your imported questions is tagged ${codeList} yet.`}{' '}
                  <Link to="/questions" className="text-primary hover:underline">Question Bank → import or read your files</Link>
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap gap-2" aria-label="Question counts">
                    <span className="rounded-lg bg-surface px-3 py-1.5 text-sm"><span className="text-lg font-bold text-tint-1">{bank!.fresh}</span> <span className="text-muted">new to you</span></span>
                    <span className="rounded-lg bg-surface px-3 py-1.5 text-sm"><span className="text-lg font-bold text-ink">{bank!.done}</span> <span className="text-muted">done before</span></span>
                    <span className="rounded-lg bg-surface px-3 py-1.5 text-sm">
                      {data.record.percent == null ? (
                        <span className="text-muted">No answers here yet</span>
                      ) : (
                        <><span className="text-lg font-bold text-ink">{data.record.percent}%</span> <span className="text-muted">right ({data.record.correct}/{data.record.answered})</span></>
                      )}
                    </span>
                  </div>
                  <ul className="flex flex-wrap gap-1.5 text-xs" aria-label="From these files">
                    {bank!.files.slice(0, 4).map((f) => (
                      <li key={f.id} className="max-w-full truncate rounded-full bg-surface px-2.5 py-1 text-muted" title={f.title}><span className="font-semibold text-ink">{f.count}</span> · 📄 {f.title}</li>
                    ))}
                    {bank!.files.length > 4 && <li className="rounded-full bg-surface px-2.5 py-1 text-muted">+{bank!.files.length - 4} more files</li>}
                  </ul>
                  <div className="flex flex-wrap items-center gap-3">
                    <Chips label="Number of questions" options={BANK_SIZES.map((n) => [n, String(n)] as const)} value={size} onChange={setSize} />
                    <Chips label="Mode" options={[[false, '🧑‍🏫 Tutor'], [true, '⏱️ Timed']] as const} value={timed} onChange={setTimed} />
                  </div>
                  {bank!.fresh > 0 && bank!.done > 0 && (
                    <label className="flex items-center gap-2 text-sm text-ink">
                      <input type="checkbox" checked={includeDone} onChange={(e) => setIncludeDone(e.target.checked)} className="size-4 accent-forest-700" />
                      Include questions I've done
                    </label>
                  )}
                  {bank!.fresh === 0 && <p className="text-xs text-muted">You've done every question here once, so this set repeats them.</p>}
                  <Button onClick={() => void startBank()} loading={busy === 'bank'} disabled={busy !== null || take === 0}>
                    <Play className="size-4" /> Practice {take} question{take === 1 ? '' : 's'}{timed ? ' timed' : ''}
                  </Button>
                  <p className="text-xs text-muted">Matched by the Read &amp; tag labels on each question's pages{note ? `. ${note}` : ''}.</p>
                </>
              )}
            </Panel>

            <Panel tint="bg-tint-2-soft" title="✨ New questions from your book pages" badge={<Badge tone="accent"><Sparkles className="mr-1 size-3" />AI-written</Badge>}>
              {science.length === 0 ? (
                <p className="text-sm text-muted">AI questions are written for science topics only. For CARS, use your files above or the CARS Trainer.</p>
              ) : data.chapters === 0 ? (
                <p className="text-sm text-muted">
                  None of your read review books has chapters tagged {science.join(', ')} yet, so there is nothing to write from.{' '}
                  <Link to="/library" className="text-primary hover:underline">Resource Library → Read &amp; tag</Link>
                </p>
              ) : (
                <>
                  <p className="text-sm text-ink">
                    Original AAMC-style questions written by AI from <span className="font-semibold">{data.chapters} tagged chapter{data.chapters === 1 ? '' : 's'}</span> in your books. Each cites the pages it's based on. They are not official AAMC questions, and question-bank files are never used as sources.
                  </p>
                  {repo.kind !== 'supabase' ? (
                    <p className="text-sm text-muted">Writing questions needs the synced version (signed in), because the AI runs on the server.</p>
                  ) : (
                    <div className="flex flex-wrap items-center gap-3">
                      <Chips label="AI questions" options={AI_SIZES.map((n) => [n, String(n)] as const)} value={aiSize} onChange={setAiSize} />
                      <Button variant="secondary" onClick={() => void writeAi()} loading={busy === 'ai'} disabled={busy !== null}>
                        <Sparkles className="size-4" /> Write {aiSize} questions
                      </Button>
                    </div>
                  )}
                  {step && <p className="text-sm text-muted" role="status">{step}</p>}
                </>
              )}
            </Panel>

            <Link to={askTutor} className="flex items-center gap-3 rounded-xl bg-tint-4-soft p-4 hover:opacity-90">
              <GraduationCap className="size-5 shrink-0 text-tint-4" />
              <span className="min-w-0">
                <span className="block font-semibold text-ink">🧑‍🏫 Ask the AI tutor about {name}</span>
                <span className="block text-xs text-muted">Answers only from the books you've read, with page citations.</span>
              </span>
            </Link>
          </>
        )}
      </CardBody>
    </Card>
  )
}
