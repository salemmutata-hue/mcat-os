import { Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner } from '@/components/ui'
import type { SectionId } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { useBrainFocus } from '@/features/brain/useBrainFocus'
import { newDraft, saveDraft, SCIENCE_SECONDS_PER_QUESTION } from '@/features/practice-sets/testMode'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { buildMix, createMixSet, MIX_PREFIX, MIX_SIZES, repeats, SECTION_LABEL, seeded, type MixItem, type MixReason } from './mixed'

const REASON: Record<MixReason, { label: string; emoji: string; bar: string; soft: string; hint: string }> = {
  redo: { label: 'Due redo', emoji: '🔁', bar: 'bg-tint-3', soft: 'bg-tint-3-soft', hint: 'A question you missed, due for its spaced redo' },
  brain: { label: 'Brain model', emoji: '🧠', bar: 'bg-tint-8', soft: 'bg-tint-8-soft', hint: 'Works on a gap your brain model found (the numbers are in the list below)' },
  weak: { label: 'Weak area', emoji: '🎯', bar: 'bg-tint-4', soft: 'bg-tint-4-soft', hint: 'From a topic you keep missing that is due for review' },
  fresh: { label: 'Fresh', emoji: '✨', bar: 'bg-tint-1', soft: 'bg-tint-1-soft', hint: 'New to you, from your question files' },
}
const SECTION_DOT: Record<SectionId, string> = { cp: 'bg-tint-2', cars: 'bg-tint-6', bb: 'bg-tint-5', ps: 'bg-tint-3' }

/** Interleaved mixed sets: today's mix of due redos, weak areas and fresh questions, no two neighbours on the same topic. */
export function MixedPage() {
  const { repo, invalidate } = useData()
  const navigate = useNavigate()
  const q = useRepoQuery('mixed', async (r) => {
    const [answered, sets, summaries, used, resources] = await Promise.all([
      r.listAnsweredPracticeQuestions(), r.listPracticeSets(), r.listBankSummaries().catch(() => []), r.listUsedBankQuestionIds().catch(() => []), r.listResources(),
    ])
    return { answered, sets, summaries, used: new Set(used), resources }
  })
  const brain = useBrainFocus()
  const [size, setSize] = useState<number>(20)
  const [timed, setTimed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const today = todayKey()

  const mix = useMemo(() => {
    if (!q.data || brain.focus == null) return []
    const { answered, summaries, resources, used } = q.data
    return buildMix({ answered, summaries, resources, used, size, today, rand: seeded(`${today}:${size}`), focus: brain.focus })
  }, [q.data, size, today, brain.focus])

  if ((q.loading && !q.data) || brain.focus == null) return <Spinner label="Building today's mix" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const recent = q.data!.sets.filter((s) => s.title.startsWith(MIX_PREFIX)).slice(0, 6)
  const counts = { redo: 0, brain: 0, weak: 0, fresh: 0 } as Record<MixReason, number>
  for (const it of mix) counts[it.reason]++
  const topics = new Set(mix.map((i) => i.key)).size

  async function start() {
    setBusy(true)
    setError(null)
    try {
      const date = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      const set = await createMixSet(repo, mix, `${MIX_PREFIX} · ${date} · ${mix.length} questions`)
      if (timed) saveDraft(newDraft(set.id, Math.round(SCIENCE_SECONDS_PER_QUESTION * mix.length)))
      invalidate()
      navigate(`/practice/${set.id}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not start the mixed set.')
      setBusy(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Mixed Practice"
        description="One set that jumps between topics and sections, like the real exam. It is weighted toward your due redos and weak areas, and filled with fresh questions from your own files. No two questions in a row come from the same topic."
      />
      {mix.length === 0 ? (
        <Card>
          <CardBody className="pt-5">
            <EmptyState icon={<Shuffle className="size-6" />} title="Nothing to mix yet" action={<Link to="/questions" className="text-primary hover:underline">Go to the Question Bank</Link>}>
              Import your question files (or miss a few questions in practice so redos come due). Mixed sets use only your own questions.
            </EmptyState>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <CardHeader title="🔀 Today's mix" description="The same mix all day until you start it. Change the size to reshuffle." />
            <CardBody className="space-y-4 pt-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-medium text-ink">Questions</span>
                {MIX_SIZES.map((n) => (
                  <button key={n} type="button" aria-pressed={size === n} onClick={() => setSize(n)}
                    className={cn('rounded-full border px-3 py-1 text-sm', size === n ? 'border-primary bg-primary-soft font-semibold text-primary' : 'border-line text-muted hover:text-ink')}>
                    {n}
                  </button>
                ))}
                <span className="mx-1 h-5 w-px bg-line" aria-hidden />
                {([[false, '🧑‍🏫 Tutor'], [true, '⏱️ Timed']] as const).map(([t, label]) => (
                  <button key={label} type="button" aria-pressed={timed === t} onClick={() => setTimed(t)}
                    className={cn('rounded-full border px-3 py-1 text-sm', timed === t ? 'border-primary bg-primary-soft font-semibold text-primary' : 'border-line text-muted hover:text-ink')}>
                    {label}
                  </button>
                ))}
              </div>

              <div>
                <div className="flex h-4 overflow-hidden rounded-full" role="img" aria-label={`${counts.redo} due redos, ${counts.brain} from your brain model, ${counts.weak} weak-area, ${counts.fresh} fresh`}>
                  {(Object.keys(REASON) as MixReason[]).map((r) => counts[r] > 0 && <div key={r} className={REASON[r].bar} style={{ width: `${(counts[r] / mix.length) * 100}%` }} />)}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(Object.keys(REASON) as MixReason[]).map((r) => (
                    <span key={r} className={cn('rounded-full px-2.5 py-1 text-xs text-ink', REASON[r].soft)} title={REASON[r].hint}>
                      {REASON[r].emoji} {REASON[r].label}: <span className="font-semibold">{counts[r]}</span>
                    </span>
                  ))}
                  <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs text-muted">{topics} topics · {repeats(mix) === 0 ? 'no topic twice in a row' : `${repeats(mix)} back-to-back repeats (not enough topics)`}</span>
                </div>
              </div>

              <BrainWhy mix={mix} focusCount={brain.focus.length} error={brain.error} />

              <div>
                <p className="mb-1.5 text-xs text-muted">The order you'll get (dot = section, colour = why it's here). Tap for details.</p>
                <button type="button" className="flex flex-wrap gap-1.5" aria-expanded={open} onClick={() => setOpen(!open)}>
                  {mix.map((it, i) => (
                    <span key={i} className={cn('relative flex size-8 items-center justify-center rounded-lg text-xs font-semibold text-ink', REASON[it.reason].soft)} title={`${i + 1}. ${it.label} (${REASON[it.reason].label})`}>
                      {i + 1}
                      {it.section && <span className={cn('absolute -right-0.5 -top-0.5 size-2.5 rounded-full ring-2 ring-surface', SECTION_DOT[it.section])} />}
                    </span>
                  ))}
                </button>
                <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted">
                  {(Object.keys(SECTION_LABEL) as SectionId[]).map((s) => <span key={s} className="flex items-center gap-1"><span className={cn('size-2.5 rounded-full', SECTION_DOT[s])} />{SECTION_LABEL[s]}</span>)}
                </div>
                {open && <Sequence mix={mix} />}
              </div>

              <p className="text-sm text-muted">
                {timed ? `Timed at AAMC science pace: ${Math.round((SCIENCE_SECONDS_PER_QUESTION * mix.length) / 60)} minutes.` : 'Tutor mode: see the answer after each question.'}
                {' '}Passage questions come with their passage. Answers count everywhere: redos, weak topics, calibration and analytics.
              </p>
              {error && <Alert tone="error">{error}</Alert>}
              <Button onClick={() => void start()} loading={busy}><Shuffle className="size-4" /> Start the mix</Button>
            </CardBody>
          </Card>

          {recent.length > 0 && (
            <Card>
              <CardHeader title="Recent mixes" />
              <CardBody className="pt-0">
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {recent.map((s) => {
                    const qs = q.data!.answered.filter((x) => x.set_id === s.id)
                    const right = qs.filter((x) => x.is_correct).length
                    return (
                      <li key={s.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5 text-sm">
                        <Link to={`/practice/${s.id}`} className="min-w-0 flex-1 text-ink hover:text-primary hover:underline">{s.title}</Link>
                        {qs.length ? <Badge tone="primary">{right}/{qs.length} right</Badge> : <Badge>{s.status === 'done' ? 'No answers' : 'Not finished'}</Badge>}
                      </li>
                    )
                  })}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </>
  )
}

function Sequence({ mix }: { mix: MixItem[] }) {
  return (
    <ol className="mt-3 divide-y divide-line rounded-lg border border-line text-sm">
      {mix.map((it, i) => (
        <li key={i} className="flex items-center gap-2 px-3 py-2">
          <span className="w-6 text-right text-xs text-muted tabular-nums">{i + 1}</span>
          <span aria-hidden>{REASON[it.reason].emoji}</span>
          <span className="min-w-0 flex-1 truncate text-ink">{it.label}</span>
          <span className="shrink-0 text-xs text-muted" title={it.why}>{REASON[it.reason].label}</span>
        </li>
      ))}
    </ol>
  )
}

/** Which brain-model gaps this mix works on, and the numbers behind each. */
function BrainWhy({ mix, focusCount, error }: { mix: MixItem[]; focusCount: number; error: Error | null }) {
  if (error) return <p className="text-xs text-muted">Your brain model couldn't load ({error.message}), so weak areas come from the topics you keep missing.</p>
  const groups = new Map<string, { label: string; why: string; n: number }>()
  for (const it of mix) {
    if (it.reason !== 'brain' || !it.why) continue
    const g = groups.get(it.key) ?? { label: it.label, why: it.why, n: 0 }
    g.n++
    groups.set(it.key, g)
  }
  if (!groups.size) {
    return (
      <p className="rounded-lg bg-surface-2 px-3 py-2 text-xs text-muted">
        🧠 {focusCount ? 'Your brain model found gaps, but none of your question files cover those areas yet' : 'Your brain model has not found a clear gap yet (it needs enough answers in an area)'}, so weak areas come from the topics you keep missing.{' '}
        <Link to="/brain" className="text-primary hover:underline">Brain Model</Link>
      </p>
    )
  }
  return (
    <div className="rounded-lg border border-line bg-tint-8-soft/50 px-3 py-2">
      <p className="text-xs font-semibold text-ink">🧠 Picked from your brain model</p>
      <ul className="mt-1 space-y-1 text-xs text-muted">
        {[...groups.values()].map((g) => (
          <li key={g.label}><span className="font-medium text-ink">{g.label}</span> · {g.n} question{g.n === 1 ? '' : 's'}. {g.why.replace(/^Your brain model: /, '')}</li>
        ))}
      </ul>
      <Link to="/brain" className="mt-1 inline-block text-xs text-primary hover:underline">See your Brain Model</Link>
    </div>
  )
}
