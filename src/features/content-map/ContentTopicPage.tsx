import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, BookOpen, Layers, Link2, MonitorPlay, Trash2 } from 'lucide-react'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, Select, Spinner, Textarea } from '@/components/ui'
import { CONFIDENCE_LEVELS, MISTAKE_TYPES, type Confidence, type MistakeType } from '@/data/catalog'
import { CONTENT_CATEGORIES, FOUNDATIONAL_CONCEPTS } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import type { StudyStatus, Topic, TopicAttachment, TopicUpdate } from '@/data/types'
import { cn } from '@/lib/cn'
import { daysUntil, formatLongDate, todayKey } from '@/lib/dates'
import { ensureTopic, logPractice, MAX_LOG } from './actions'
import { AddToPlan } from './AddToPlan'
import {
  coverageOf,
  entryByCode,
  estimateMinutes,
  isDue,
  linkCandidates,
  MAP_ENTRIES,
  openMistakes,
  practiceOf,
  reviewedUpdate,
  SCIENCE_SECTIONS,
  STATUSES,
  statusChange,
  statusOf,
  type MapEntry,
} from './contentMap'
import { useMapData } from './mapData'
import { SeeItPanel } from '@/features/seeit/SeeItPanel'
import { WhereToRead } from '@/features/reading/WhereToRead'
import { TopicPractice } from '@/features/practice-sets/TopicPractice'
import { SpotStoriesCard } from '@/features/spot/SpotStoriesCard'

const KIND_META: Record<TopicAttachment['kind'], { label: string; icon: typeof BookOpen; tint: string }> = {
  video: { label: 'Video', icon: MonitorPlay, tint: 'bg-tint-7-soft text-tint-7' },
  chapter: { label: 'Textbook chapter', icon: BookOpen, tint: 'bg-tint-2-soft text-tint-2' },
  deck: { label: 'Flashcard deck', icon: Layers, tint: 'bg-tint-1-soft text-tint-1' },
}

const hrefOf = (a: TopicAttachment) => (a.kind === 'video' ? `/videos?play=${encodeURIComponent(a.ref)}` : a.kind === 'chapter' ? `/library/${a.ref}/read${a.page ? `?page=${a.page}` : ''}` : '/flashcards')

/** Choices for attaching material: your videos, read-and-tagged chapters and flashcard decks, this category first. */
function useMaterials(category: string) {
  return useRepoQuery(`content-map:materials:${category}`, async (r) => {
    const safe = <T,>(p: Promise<T[]>) => p.catch(() => [] as T[])
    const [videos, sections, resources, cards] = await Promise.all([safe(r.listVideos()), safe(r.listSections()), safe(r.listResources()), safe(r.listFlashcards())])
    const title = new Map(resources.map((x) => [x.id, x.title]))
    const video = [...videos]
      .sort((a, b) => Number(b.category_codes.includes(category)) - Number(a.category_codes.includes(category)) || a.title.localeCompare(b.title))
      .map((v) => ({ ref: v.youtube_id, label: v.title, page: undefined as number | undefined, match: v.category_codes.includes(category) }))
    const chapter = [...sections]
      .filter((s) => title.has(s.resource_id))
      .sort((a, b) => Number(b.category_codes.includes(category)) - Number(a.category_codes.includes(category)) || title.get(a.resource_id)!.localeCompare(title.get(b.resource_id)!) || a.start_page - b.start_page)
      .map((s) => ({ ref: s.resource_id, page: s.start_page, label: `${title.get(s.resource_id)} · pp. ${s.start_page}–${s.end_page}${s.heading ? ` · ${s.heading}` : ''}`, match: s.category_codes.includes(category) }))
    const deck = [...new Set(cards.map((c) => c.deck))].sort().map((d) => ({ ref: d, label: d.replace(/::/g, ' › '), page: undefined as number | undefined, match: cards.some((c) => c.deck === d && c.category_code === category) }))
    return { video, chapter, deck }
  })
}

function Attachments({ entry, topic, save }: { entry: MapEntry; topic: Topic | undefined; save: (u: TopicUpdate) => Promise<void> }) {
  const [kind, setKind] = useState<TopicAttachment['kind']>('video')
  const [pick, setPick] = useState('')
  const m = useMaterials(entry.category)
  const list = topic?.attachments ?? []
  const options = m.data?.[kind] ?? []
  const key = (o: { ref: string; page?: number }) => `${o.ref}#${o.page ?? ''}`
  const chosen = options.find((o) => key(o) === pick)

  async function attach() {
    if (!chosen) return
    const a: TopicAttachment = { kind, ref: chosen.ref, label: chosen.label.slice(0, 300), ...(chosen.page ? { page: chosen.page } : {}) }
    if (list.some((x) => x.kind === a.kind && x.ref === a.ref && x.page === a.page)) return
    await save({ attachments: [...list, a] })
    setPick('')
  }

  return (
    <Card>
      <CardHeader title="📚 Study materials" description="Attach a video, textbook chapter or flashcard deck you already have." />
      <CardBody className="space-y-3 pt-0">
        {list.length === 0 ? (
          <p className="text-sm text-muted">Nothing attached yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {list.map((a, i) => {
              const meta = KIND_META[a.kind]
              const Icon = meta.icon
              return (
                <li key={`${a.kind}${a.ref}${a.page ?? ''}`} className="flex items-center gap-2">
                  <span className={cn('flex size-7 shrink-0 items-center justify-center rounded-lg', meta.tint)}>
                    <Icon className="size-4" />
                  </span>
                  <Link to={hrefOf(a)} className="min-w-0 flex-1 truncate text-sm text-ink hover:text-primary" title={a.label}>
                    {a.label}
                  </Link>
                  <button type="button" aria-label={`Remove ${a.label}`} className="rounded p-1 text-muted hover:text-danger" onClick={() => save({ attachments: list.filter((_, j) => j !== i) })}>
                    <Trash2 className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        <div className="flex flex-col gap-2">
          <Select aria-label="Kind of material" value={kind} onChange={(e) => { setKind(e.target.value as TopicAttachment['kind']); setPick('') }}>
            {Object.entries(KIND_META).map(([id, x]) => (
              <option key={id} value={id}>
                {x.label}
              </option>
            ))}
          </Select>
          <Select aria-label="Material" value={pick} onChange={(e) => setPick(e.target.value)} disabled={!m.data || options.length === 0}>
            <option value="">{!m.data ? 'Loading…' : options.length === 0 ? `No ${KIND_META[kind].label.toLowerCase()}s in the app yet` : 'Choose…'}</option>
            {options.map((o) => (
              <option key={key(o)} value={key(o)}>
                {o.match ? '★ ' : ''}
                {o.label.length > 90 ? `${o.label.slice(0, 89)}…` : o.label}
              </option>
            ))}
          </Select>
          <Button variant="secondary" onClick={attach} disabled={!chosen} className="self-start">
            <Link2 className="size-4" /> Attach
          </Button>
        </div>
        <p className="text-xs text-muted">★ = tagged {entry.category}. Add more in the <Link to="/videos" className="text-primary hover:underline">Video library</Link>, <Link to="/library" className="text-primary hover:underline">Resource Library</Link> or <Link to="/flashcards" className="text-primary hover:underline">Flashcards</Link>.</p>
      </CardBody>
    </Card>
  )
}

function LogPractice({ onLog }: { onLog: (log: Parameters<typeof logPractice>[3]) => Promise<void> }) {
  const [answered, setAnswered] = useState('')
  const [correct, setCorrect] = useState('')
  const [source, setSource] = useState('')
  const [confidence, setConfidence] = useState<Confidence>('mostly')
  const [mType, setMType] = useState<MistakeType>('knowledge_gap')
  const [mText, setMText] = useState('')
  const [lesson, setLesson] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const n = Number(answered)
  const k = Number(correct)
  const missed = Number.isInteger(n) && Number.isInteger(k) && n > k

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setDone(null)
    try {
      await onLog({ answered: n, correct: k, source, confidence, mistake: missed && mText.trim() ? { type: mType, description: mText, lesson } : null })
      setDone(`Logged ${k} of ${n} right${missed && mText.trim() ? ' and saved the mistake to your Mistake Notebook' : ''}.`)
      setAnswered('')
      setCorrect('')
      setMText('')
      setLesson('')
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Questions">{(id) => <Input id={id} type="number" inputMode="numeric" min={1} max={MAX_LOG} value={answered} onChange={(e) => setAnswered(e.target.value)} required />}</Field>
        <Field label="Right">{(id) => <Input id={id} type="number" inputMode="numeric" min={0} max={MAX_LOG} value={correct} onChange={(e) => setCorrect(e.target.value)} required />}</Field>
        <Field label="Source">{(id) => <Input id={id} placeholder="e.g. UWorld" value={source} onChange={(e) => setSource(e.target.value)} maxLength={120} />}</Field>
        <Field label="Confidence">
          {(id) => (
            <Select id={id} value={confidence} onChange={(e) => setConfidence(e.target.value as Confidence)}>
              {CONFIDENCE_LEVELS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      {missed && (
        <div className="space-y-3 rounded-lg bg-tint-7-soft/50 p-3">
          <p className="text-sm font-medium text-ink">What went wrong? (optional, goes to your Mistake Notebook)</p>
          <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
            <Field label="Kind of mistake">
              {(id) => (
                <Select id={id} value={mType} onChange={(e) => setMType(e.target.value as MistakeType)}>
                  {MISTAKE_TYPES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="The mistake">{(id) => <Textarea id={id} rows={2} value={mText} onChange={(e) => setMText(e.target.value)} placeholder="e.g. mixed up competitive and noncompetitive inhibition on the Lineweaver-Burk plot" />}</Field>
          </div>
          <Field label="How to spot it next time">{(id) => <Textarea id={id} rows={2} value={lesson} onChange={(e) => setLesson(e.target.value)} placeholder="e.g. same y-intercept = competitive (Vmax unchanged)" />}</Field>
        </div>
      )}
      {error && <Alert tone="error">{error}</Alert>}
      {done && <p className="text-sm text-muted" role="status">✓ {done}</p>}
      <Button type="submit" loading={busy}>
        Log practice
      </Button>
    </form>
  )
}

/** One AAMC outline subtopic: status, coverage, practice, materials, plan. */
export function ContentTopicPage() {
  const { code = '' } = useParams()
  const entry = entryByCode(code)
  const { repo, invalidate } = useData()
  const q = useMapData()
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [linkTo, setLinkTo] = useState('')
  const today = todayKey()

  // A whole category (/content-map/4E): the map, showing just that one.
  if (!entry && CONTENT_CATEGORIES.some((c) => c.code === code)) return <Navigate to={`/content-map?q=${code}`} replace />
  if (!entry) return <Alert tone="error">That AAMC topic doesn't exist. <Link to="/content-map" className="underline">Back to the map</Link></Alert>
  if (q.loading && !q.data) return <Spinner label="Loading the topic" />
  if (q.error && !q.data) return <Alert tone="error">{q.error.message}</Alert>
  const { topics, attempts, mistakes, tasks } = q.data!
  const topic = topics.find((t) => t.outline_code === entry.code)
  const status = statusOf(topic)
  const cov = coverageOf(entry, topic)
  const practice = practiceOf(topic?.id, attempts, today)
  const open = openMistakes(topic?.id, mistakes)
  const recent = topic ? attempts.filter((a) => a.topic_id === topic.id).slice(0, 8) : []
  const candidates = topic ? [] : linkCandidates(entry, topics)
  const cat = CONTENT_CATEGORIES.find((c) => c.code === entry.category)!
  const concept = FOUNDATIONAL_CONCEPTS.find((f) => f.number === entry.concept)!
  const section = SCIENCE_SECTIONS.find((s) => s.id === entry.section)!
  const inSection = MAP_ENTRIES.filter((e) => e.section === entry.section)
  const prev = inSection[entry.step - 2]
  const next = inSection[entry.step]

  async function save(u: TopicUpdate, existing?: Topic | null) {
    setBusy(true)
    setError(null)
    try {
      await ensureTopic(repo, entry!, topics, existing, u)
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const toggleItem = (i: number) => {
    const set = new Set(topic?.covered_items ?? [])
    if (set.has(i)) set.delete(i)
    else set.add(i)
    const u: TopicUpdate = { covered_items: [...set].sort((a, b) => a - b) }
    if (status === 'not_started') Object.assign(u, statusChange(topic, 'learning', today))
    void save(u)
  }

  return (
    <div className="space-y-5">
      <nav className="flex flex-wrap items-center gap-1 text-xs text-muted" aria-label="Breadcrumb">
        <Link to="/content-map" className="text-primary hover:underline">
          Content Map
        </Link>
        <span>›</span>
        <Link to={`/content-map?tab=${entry.section}`} className="hover:underline">
          {section.emoji} {section.short}
        </Link>
        <span>›</span>
        <span>Concept {concept.number}</span>
        <span>›</span>
        <span className="font-mono font-semibold text-ink">{entry.category}</span>
      </nav>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-primary-soft px-2 py-0.5 font-mono text-sm font-bold text-primary">{entry.category}</span>
          {entry.disciplines.map((d) => (
            <span key={d} className="rounded-full bg-surface-2 px-2 py-0.5 text-xs text-muted">
              {d}
            </span>
          ))}
          <span className="text-xs text-muted">
            Step {entry.step} of {entry.steps} in {section.short}
          </span>
        </div>
        <h1 className="mt-1 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{entry.name}</h1>
        <p className="mt-1 text-sm text-muted">{cat.title}</p>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="radiogroup" aria-label="Study status">
        {STATUSES.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={status === s.id}
            disabled={busy}
            onClick={() => status !== s.id && save(statusChange(topic, s.id as StudyStatus, today))}
            className={cn('rounded-xl border-2 px-3 py-2.5 text-left text-sm font-medium transition', status === s.id ? cn(s.chip, 'border-current') : 'border-line bg-surface text-muted hover:bg-surface-2')}
          >
            <span className="mr-1">{s.emoji}</span>
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Card className="bg-tint-5-soft/40">
          <CardBody className="pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-tint-5">Content coverage</p>
            <p className="mt-1 font-serif text-3xl font-semibold text-ink tabular-nums">{Math.round(cov.share * 100)}%</p>
            <p className="text-sm text-muted">{entry.items.length ? `${cov.covered} of ${cov.total} outline points covered` : 'This heading has no listed points; coverage follows the status.'}</p>
          </CardBody>
        </Card>
        <Card className="bg-tint-1-soft/40">
          <CardBody className="pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-tint-1">Practice accuracy</p>
            {practice ? (
              <>
                <p className="mt-1 font-serif text-3xl font-semibold text-ink tabular-nums">{Math.round((practice.correct / practice.answered) * 100)}%</p>
                <p className="text-sm text-muted">
                  {practice.correct} of {practice.answered} right{open.length ? ` · ${open.length} open mistake${open.length === 1 ? '' : 's'}` : ''}
                </p>
              </>
            ) : (
              <>
                <p className="mt-1 font-serif text-3xl font-semibold text-ink">—</p>
                <p className="text-sm text-muted">No practice yet.</p>
              </>
            )}
          </CardBody>
        </Card>
      </div>

      {status === 'review' && topic && (
        <Alert tone={isDue(topic, today) ? 'warning' : 'success'} title={isDue(topic, today) ? '🔁 Review due' : '✅ Ready to review'}>
          {topic.review_due ? (
            <>
              Next spaced review: {formatLongDate(topic.review_due)} ({daysUntil(topic.review_due) <= 0 ? 'now' : `in ${daysUntil(topic.review_due)} days`}).{' '}
            </>
          ) : (
            'No review date yet. '
          )}
          <Button size="sm" variant="secondary" className="mt-2" disabled={busy} onClick={() => save(reviewedUpdate(topic, today))}>
            I reviewed it
          </Button>
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader
              title="🧭 What the AAMC lists here"
              description="Tick each point once you've covered it. Words from the official outline."
              action={
                <Link to={`/recall/${entry.code}`} className="inline-flex h-8 items-center rounded-lg bg-tint-2-soft px-3 text-xs font-semibold text-tint-2 hover:opacity-90">
                  🧠 Blank-page recall
                </Link>
              }
            />
            <CardBody className="pt-0">
              {entry.items.length === 0 ? (
                <p className="text-sm text-muted">The outline lists this heading without bullet points.</p>
              ) : (
                <ul className="space-y-1">
                  {entry.items.map((item, i) => {
                    const sub = item.startsWith('- ')
                    const checked = (topic?.covered_items ?? []).includes(i)
                    return (
                      <li key={i} className={cn(sub && 'pl-6')}>
                        <label className={cn('flex cursor-pointer items-start gap-2 rounded-md px-2 py-1 text-sm hover:bg-surface-2', checked ? 'text-muted line-through decoration-muted/60' : 'text-ink')}>
                          <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-[var(--color-primary)]" checked={checked} disabled={busy} onChange={() => toggleItem(i)} />
                          <span>{sub ? item.slice(2) : item}</span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              )}
            </CardBody>
          </Card>

          <SeeItPanel codes={[entry.code]} title="👀 See it: simulations, comparisons and mnemonics" videos={false} topics={false} books={false} />

          <SpotStoriesCard codes={[entry.category]} />

          <TopicPractice codes={[entry.category]} name={entry.name} note={`Your files are tagged by category (${entry.category}), not by subtopic, so these cover all of ${entry.category}`} />

          <Card>
            <CardHeader title="✍️ Log practice" description="Questions you did on this topic anywhere (UWorld, AAMC, books). Each one goes to your Question Bank." />
            <CardBody className="pt-0">
              <LogPractice
                onLog={async (log) => {
                  const t = await ensureTopic(repo, entry, topics, null, status === 'not_started' || status === 'learning' ? statusChange(topic, 'practicing', today) : {})
                  await logPractice(repo, t, entry, log, today)
                  invalidate()
                }}
              />
              {recent.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Recent</p>
                  <div className="mt-1 flex flex-wrap gap-1" aria-label="Recent answers">
                    {recent.map((a) => (
                      <span key={a.id} className={cn('size-3 rounded-full', a.is_correct ? 'bg-tint-5' : 'bg-tint-7')} title={`${a.is_correct ? 'Right' : 'Missed'} · ${a.source ?? ''}`} />
                    ))}
                  </div>
                </div>
              )}
              {open.length > 0 && (
                <div className="mt-3 space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Open mistakes</p>
                  {open.slice(0, 5).map((mk) => (
                    <p key={mk.id} className="text-sm text-ink">
                      • {mk.description}
                      {mk.lesson && <span className="text-muted"> → {mk.lesson}</span>}
                    </p>
                  ))}
                  <Link to="/mistakes" className="text-xs text-primary hover:underline">
                    Mistake Notebook →
                  </Link>
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="🗓️ Add to my plan" description={`About ${estimateMinutes(entry)} min for a first pass (a rough guess from the number of points).`} />
            <CardBody className="pt-0">
              <AddToPlan entry={entry} topics={topics} tasks={tasks} today={today} minutes={estimateMinutes(entry)} />
            </CardBody>
          </Card>

          <WhereToRead codes={[entry.category]} />
          <Attachments entry={entry} topic={topic} save={(u) => save(u)} />

          <Card>
            <CardHeader title="🔗 Your topic record" />
            <CardBody className="space-y-2 pt-0 text-sm">
              {topic ? (
                <p className="text-muted">
                  Progress is saved on your topic{' '}
                  <Link to={`/subjects/${topic.id}`} className="font-medium text-primary hover:underline">
                    {topic.name}
                  </Link>
                  , so its notes, planner tasks and questions all stay in one place.
                </p>
              ) : candidates.length > 0 ? (
                <>
                  <p className="text-muted">You already have {entry.category} topics. Link one so your progress stays in one place:</p>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <Select aria-label="Your topic" value={linkTo} onChange={(e) => setLinkTo(e.target.value)} className="sm:flex-1">
                      <option value="">Choose one of your topics…</option>
                      {candidates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </Select>
                    <Button variant="secondary" disabled={!linkTo || busy} onClick={() => save({}, candidates.find((t) => t.id === linkTo))}>
                      Link
                    </Button>
                  </div>
                  <p className="text-xs text-muted">Otherwise a new topic is made the first time you save progress here.</p>
                </>
              ) : (
                <p className="text-muted">A topic is made in Subjects &amp; Topics the first time you save progress here.</p>
              )}
            </CardBody>
          </Card>
        </div>
      </div>

      <div className="flex justify-between gap-2">
        {prev ? (
          <Link to={`/content-map/${prev.code}`} className="inline-flex min-w-0 items-center gap-1 text-sm text-primary hover:underline">
            <ArrowLeft className="size-4 shrink-0" /> <span className="truncate">{prev.name}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link to={`/content-map/${next.code}`} className="inline-flex min-w-0 items-center gap-1 text-right text-sm text-primary hover:underline">
            <span className="truncate">{next.name}</span> <ArrowRight className="size-4 shrink-0" />
          </Link>
        )}
      </div>
    </div>
  )
}
