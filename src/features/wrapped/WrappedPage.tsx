import { ChevronLeft, ChevronRight, Download, FileText, Gift, Pause, Play, Share2, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, EmptyState, PageHeader, Spinner } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import type { Repository } from '@/data/repository'
import { confetti } from '@/features/fun/confetti'
import { experiment, readLog } from '@/features/methods/methods'
import { SECTION_INFO } from '@/features/rewards/badges'
import { cn } from '@/lib/cn'
import { formatLongDate, parseDateKey, todayKey } from '@/lib/dates'
import { pctOf } from '@/lib/stats'
import { download, fileStem, wrappedHtml, wrappedImage } from './exportWrapped'
import { MIN_NEMESIS, MIN_SECTION, periodFor, signed, summaryLines, wrapped, type PeriodKind, type Wrapped, type WrappedInput } from './wrapped'

async function load(r: Repository): Promise<WrappedInput> {
  const [answered, sessions, reviews, cards, tasks, exams, checkIns, mistakes, attempts, topics, training, videos, canvas, notebooks, profile] = await Promise.all([
    r.listAnsweredPracticeQuestions(),
    r.listSessions(),
    r.listFlashcardReviews().catch(() => []),
    r.listFlashcards().catch(() => []),
    r.listTasks(),
    r.listExams().catch(() => []),
    r.listReflections().catch(() => []),
    r.listMistakes(),
    r.listAttempts(),
    r.listTopics(),
    r.listTraining().catch(() => []),
    r.listVideos().catch(() => []),
    r.listAllCanvasNotes().catch(() => []),
    r.listNotebooks().catch(() => []),
    r.getProfile(),
  ])
  const methods = experiment({ answered, sessions, topics, cards, reviews, videos, canvas, notebooks, log: readLog(profile?.preferences) })
  return { answered, sessions, reviews, cards, tasks, exams, checkIns, mistakes, attempts, topics, training, methods }
}

/** Two tint tokens per card, for the gradient. */
const GRADIENTS: [number, number][] = [[2, 3], [1, 9], [4, 7], [5, 10], [3, 2], [9, 1], [6, 4], [10, 5], [7, 3], [8, 5], [2, 10], [1, 3], [11, 4]]
const gradient = (i: number) => {
  const [a, b] = GRADIENTS[i % GRADIENTS.length]
  return { backgroundImage: `linear-gradient(135deg, var(--app-tint-${a}), var(--app-tint-${b}))` }
}

interface Slide {
  id: string
  kicker: string
  emoji: string
  body: ReactNode
}

const shortDay = (key: string) => formatLongDate(key).replace(/, \d{4}$/, '')

/** Weekly and monthly recaps of real activity, story style, with downloads. */
export function WrappedPage() {
  const q = useRepoQuery('wrapped', load)
  const [kind, setKind] = useState<PeriodKind>('week')
  const [offset, setOffset] = useState(0)
  const [story, setStory] = useState(false)
  const today = todayKey()
  const period = useMemo(() => periodFor(kind, today, offset), [kind, today, offset])
  const w = useMemo(() => (q.data ? wrapped(q.data, period) : null), [q.data, period])

  if (q.loading && !q.data) return <Spinner label="Wrapping up your study time" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const slides = w ? buildSlides(w) : []

  return (
    <>
      <PageHeader
        title="🎁 MCAT Wrapped"
        description="Your week or month in study, story style. Every number comes from what you actually did in MCAT OS; a card with too little data says so."
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-full border border-line bg-surface p-1" role="tablist" aria-label="Report length">
          {(['week', 'month'] as const).map((k) => (
            <button key={k} type="button" role="tab" aria-selected={kind === k} onClick={() => { setKind(k); setOffset(0) }} className={cn('rounded-full px-4 py-1.5 text-sm font-medium', kind === k ? 'bg-primary text-primary-ink' : 'text-muted hover:text-ink')}>
              {k === 'week' ? 'Weekly' : 'Monthly'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="sm" aria-label={`Previous ${kind}`} onClick={() => setOffset((o) => o - 1)}><ChevronLeft className="size-4" /></Button>
          <span className="min-w-44 text-center text-sm font-semibold text-ink">{period.label}{offset === 0 ? ` · this ${kind}` : ''}</span>
          <Button variant="ghost" size="sm" aria-label={`Next ${kind}`} disabled={offset >= 0} onClick={() => setOffset((o) => Math.min(0, o + 1))}><ChevronRight className="size-4" /></Button>
        </div>
        {w && !w.empty && <ExportBar w={w} onPlay={() => setStory(true)} />}
      </div>

      {!w || w.empty ? (
        <Card>
          <CardBody className="pt-5">
            <EmptyState icon={<Gift className="size-6" />} title={`Nothing recorded this ${kind} yet`} action={<Link to="/practice" className="text-primary hover:underline">Go to Practice Sets</Link>}>
              Wrapped is built from answers, flashcard reviews, logged study time, planner tasks, full-lengths and check-ins. Do some studying, or look back at an earlier {kind} with the arrows.
            </EmptyState>
          </CardBody>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {slides.map((s, i) => (
            <SlideCard key={`${period.start}-${s.id}`} slide={s} index={i} className={i === 0 ? 'md:col-span-2' : undefined} />
          ))}
        </div>
      )}
      {story && w && <Story slides={slides} label={period.label} onClose={() => setStory(false)} />}
    </>
  )
}

function SlideCard({ slide, index, className, big }: { slide: Slide; index: number; className?: string; big?: boolean }) {
  return (
    <section
      aria-label={slide.kicker}
      className={cn('wrapped-rise relative overflow-hidden rounded-[var(--radius-card)] p-5 text-surface shadow-sm', big && 'flex min-h-full flex-col justify-center p-7 sm:p-10', className)}
      style={{ ...gradient(index), animationDelay: big ? '0ms' : `${Math.min(index, 10) * 70}ms` }}
    >
      <span aria-hidden className={cn('wrapped-float pointer-events-none absolute -right-2 -top-2 select-none opacity-30', big ? 'text-[9rem]' : 'text-7xl')}>{slide.emoji}</span>
      <p className={cn('relative font-semibold uppercase tracking-widest opacity-90', big ? 'text-sm' : 'text-xs')}>{slide.kicker}</p>
      <div className={cn('relative mt-2', big && 'text-lg')}>{slide.body}</div>
    </section>
  )
}

function Big({ children }: { children: ReactNode }) {
  return <p className="wrapped-pop font-serif text-4xl font-bold leading-tight sm:text-5xl">{children}</p>
}
function Line({ children }: { children: ReactNode }) {
  return <p className="mt-1 text-sm opacity-95">{children}</p>
}
function Small({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-xs opacity-80">{children}</p>
}

function Delta({ now, before, unit = '' }: { now: number; before: number; unit?: string }) {
  if (!before && !now) return null
  const d = now - before
  return <span className="ml-1 rounded-full bg-surface/25 px-2 py-0.5 text-xs font-semibold">{signed(d)}{unit}</span>
}

function buildSlides(w: Wrapped): Slide[] {
  const t = w.totals
  const b = w.before
  const prevWord = `last ${w.period.kind}`
  const slides: Slide[] = []

  slides.push({
    id: 'totals',
    kicker: `Your ${w.period.kind} in numbers`,
    emoji: '🎁',
    body: (
      <>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { n: t.questions.toLocaleString(), l: 'questions', d: <Delta now={t.questions} before={b.questions} /> },
            { n: pctOf(t.accuracy.rate), l: `right${t.accuracy.n ? ` (${t.right}/${t.questions})` : ''}`, d: null },
            { n: t.cards.toLocaleString(), l: 'flashcards', d: <Delta now={t.cards} before={b.cards} /> },
            { n: `${Math.round(t.minutes / 6) / 10}h`, l: 'study time logged', d: <Delta now={Math.round(t.minutes / 6) / 10} before={Math.round(b.minutes / 6) / 10} unit="h" /> },
            { n: `${t.activeDays}/${w.period.days.length}`, l: 'active days', d: <Delta now={t.activeDays} before={b.activeDays} /> },
          ].map((x, i) => (
            <div key={x.l} className="wrapped-pop rounded-2xl bg-surface/20 p-3" style={{ animationDelay: `${120 + i * 90}ms` }}>
              <p className="font-serif text-3xl font-bold tabular-nums sm:text-4xl">{x.n}</p>
              <p className="text-xs opacity-95">{x.l}{x.d}</p>
            </div>
          ))}
        </div>
        <Small>
          {t.tasks} planner task{t.tasks === 1 ? '' : 's'} done · {t.exams} full-length{t.exams === 1 ? '' : 's'} · {t.checkIns} check-in{t.checkIns === 1 ? '' : 's'}. Badges show the change from {prevWord}.
        </Small>
      </>
    ),
  })

  const imp = w.mostImproved
  slides.push({
    id: 'improved',
    kicker: 'Most improved subject',
    emoji: imp ? SECTION_INFO[imp.section].emoji : '📈',
    body: imp ? (
      <>
        <Big>{SECTION_INFO[imp.section].short}</Big>
        <Line>{pctOf(imp.before.rate)} → {pctOf(imp.now.rate)} right ({signed(imp.change!)} points vs {prevWord}).</Line>
        <Small>{imp.before.n} answers {prevWord}, {imp.now.n} this {w.period.kind}. {imp.verdict === 'higher' ? 'The likely ranges don’t overlap: a clear gain.' : 'The likely ranges still overlap, so this could be normal variation.'}</Small>
      </>
    ) : (
      <>
        <Big>Not enough to compare</Big>
        <Line>A subject needs {MIN_SECTION}+ answers this {w.period.kind} and {prevWord}, and a higher score now.</Line>
      </>
    ),
  })

  slides.push({
    id: 'nemesis',
    kicker: 'Academic nemesis',
    emoji: '👾',
    body: w.nemesis ? (
      <>
        <Big>{w.nemesis.code}</Big>
        <Line>{w.nemesis.title}</Line>
        <Small>{w.nemesis.misses} misses out of {w.nemesis.n} ({pctOf(w.nemesis.accuracy)} right). Your rematch is waiting in <Link className="underline" to={`/content-map`}>the Content Map</Link>.</Small>
      </>
    ) : (
      <>
        <Big>No nemesis 😇</Big>
        <Line>No content area cost you {MIN_NEMESIS}+ misses this {w.period.kind}.</Line>
      </>
    ),
  })

  slides.push({
    id: 'comeback',
    kicker: 'Biggest comeback',
    emoji: '🔁',
    body: w.comeback ? (
      <>
        <Big>{w.comeback.count} redemption{w.comeback.count === 1 ? '' : 's'}</Big>
        <Line>Questions you had missed before and got right this {w.period.kind}.</Line>
        {w.comeback.topCode && <Small>Most of them in {w.comeback.topCode} ({w.comeback.topCount}).</Small>}
      </>
    ) : (
      <>
        <Big>Comeback pending</Big>
        <Line>No redone misses yet this {w.period.kind}. <Link className="underline" to="/exam-review">Exam Review</Link> has your redos.</Line>
      </>
    ),
  })

  slides.push({
    id: 'productive',
    kicker: 'Most productive study period',
    emoji: w.productive?.slot.emoji ?? '⚡',
    body: w.productive ? (
      <>
        <Big>{w.productive.slot.label}</Big>
        <Line>{w.productive.slot.range}: {w.productive.questions} questions{w.productive.accuracy.n ? ` at ${pctOf(w.productive.accuracy.rate)} right` : ''}{w.productive.minutes ? ` and ${w.productive.minutes} logged minutes` : ''}.</Line>
        {w.bestDay && <Small>Best day: {shortDay(w.bestDay.day)} with {w.bestDay.questions} questions, {w.bestDay.cards} cards{w.bestDay.minutes ? `, ${w.bestDay.minutes} min` : ''}.</Small>}
      </>
    ) : (
      <Big>No answers or logged time yet</Big>
    ),
  })

  const conf = w.confused
  const anyConf = conf.traps.length + conf.types.length + conf.pairs.length > 0
  slides.push({
    id: 'confused',
    kicker: 'What tripped you up most',
    emoji: '🌀',
    body: anyConf ? (
      <ul className="space-y-1.5 text-sm">
        {conf.pairs.map((p) => <li key={p.id}><Link className="font-semibold underline" to={`/confusions/${p.id}`}>{p.title}</Link> <span className="opacity-90">· in {p.hits} of your notes</span></li>)}
        {conf.traps.map((x) => <li key={x.label}>{x.emoji} <span className="font-semibold">{x.label}</span> <span className="opacity-90">· fell for it {x.count}×</span></li>)}
        {conf.types.map((x) => <li key={x.label}>📝 <span className="font-semibold">{x.label}</span> <span className="opacity-90">· {x.count} logged</span></li>)}
      </ul>
    ) : (
      <>
        <Big>Nothing logged</Big>
        <Line>This card fills from mistake notes, the traps you name after a miss, and look-alike terms your notes mention.</Line>
      </>
    ),
  })

  slides.push({
    id: 'mastered',
    kicker: 'Concepts mastered',
    emoji: '🪜',
    body: (
      <>
        <Big>{w.mastered.mistakes + w.mastered.cards}</Big>
        <Line>{w.mastered.mistakes} mistake{w.mastered.mistakes === 1 ? '' : 's'} taken to “mastered” · {w.mastered.cards} flashcard{w.mastered.cards === 1 ? '' : 's'} grown to a 21-day interval.</Line>
      </>
    ),
  })

  const fresh = w.records.filter((r) => r.isNew)
  slides.push({
    id: 'records',
    kicker: 'Personal records',
    emoji: '🏆',
    body: w.records.length ? (
      <ul className="space-y-1.5 text-sm">
        {w.records.map((r) => (
          <li key={r.id} className={cn('flex flex-wrap items-center gap-x-2', !r.isNew && 'opacity-75')}>
            <span>{r.emoji} {r.label}:</span> <span className="font-bold tabular-nums">{r.value} {r.unit}</span>
            {r.isNew && <span className="wrapped-pop rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold uppercase text-ink">New!</span>}
          </li>
        ))}
        {!fresh.length && <li className="pt-1 text-xs opacity-90">All-time bests; none set this {w.period.kind}.</li>}
      </ul>
    ) : (
      <Big>No records yet</Big>
    ),
  })

  slides.push({
    id: 'consistency',
    kicker: 'Study consistency',
    emoji: '🔥',
    body: (
      <>
        <Big>{w.consistency.activeDays} of {w.period.days.length} days</Big>
        <div className={cn('mt-3 grid gap-1', w.period.kind === 'week' ? 'grid-cols-7' : 'grid-cols-7 sm:grid-cols-[repeat(16,minmax(0,1fr))]')}>
          {w.consistency.perDay.map((d) => (
            <span
              key={d.day}
              title={`${shortDay(d.day)}: ${d.count} thing${d.count === 1 ? '' : 's'} done`}
              className={cn('flex aspect-square items-center justify-center rounded-md text-[10px] font-semibold', d.day > todayKey() ? 'border border-dashed border-surface/50 opacity-60' : d.count === 0 ? 'bg-surface/15' : d.count < 10 ? 'bg-surface/45 text-ink' : d.count < 40 ? 'bg-surface/75 text-ink' : 'bg-surface text-ink')}
            >
              {parseDateKey(d.day).getDate()}
            </span>
          ))}
        </div>
        <Small>Longest run this {w.period.kind}: {w.consistency.longestRun} day{w.consistency.longestRun === 1 ? '' : 's'} in a row. A day counts when you answered, reviewed, logged time, finished a task or checked in.</Small>
      </>
    ),
  })

  const r = w.retention
  slides.push({
    id: 'retention',
    kicker: 'Retention trends',
    emoji: '🧠',
    body: (
      <ul className="space-y-2 text-sm">
        <li>
          <span className="font-semibold">🃏 Cards remembered on review:</span> {r.cardsNow.n ? `${pctOf(r.cardsNow.rate)} of ${r.cardsNow.n}` : 'no reviews of learned cards'}
          {r.cardsBefore.n > 0 && <span className="opacity-90"> (was {pctOf(r.cardsBefore.rate)} of {r.cardsBefore.n})</span>}
        </li>
        <li>
          <span className="font-semibold">🔁 Questions seen before, right again:</span> {r.redoNow.n ? `${pctOf(r.redoNow.rate)} of ${r.redoNow.n}` : 'no repeats'}
          {r.redoBefore.n > 0 && <span className="opacity-90"> (was {pctOf(r.redoBefore.rate)} of {r.redoBefore.n})</span>}
        </li>
        <li className="text-xs opacity-80">Learned cards = cards already in review (not new or relearning); “remembered” = any rating except Again.</li>
      </ul>
    ),
  })

  slides.push({
    id: 'achievements',
    kicker: 'Achievements unlocked',
    emoji: '🏅',
    body: w.achievements.length ? (
      <div className="flex flex-wrap gap-2">
        {w.achievements.map((a, i) => (
          <span key={a.id} title={a.detail} className="wrapped-pop inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-sm font-semibold text-ink" style={{ animationDelay: `${i * 80}ms` }}>
            <span className="text-lg">{a.emoji}</span> {a.name}
          </span>
        ))}
      </div>
    ) : (
      <>
        <Big>None this {w.period.kind}</Big>
        <Line>Badges come from milestones in your real activity: questions, cards, streaks, mastered mistakes and more.</Line>
      </>
    ),
  })

  slides.push({
    id: 'methods',
    kicker: 'Most effective study methods',
    emoji: '🧪',
    body: (
      <div className="space-y-2 text-sm">
        {w.methods.better.length ? (
          <ul className="space-y-1">
            {w.methods.better.slice(0, 3).map((m) => <li key={m.name}>{m.emoji} <span className="font-semibold">{m.name}</span>: {signed(m.points)} points above your usual on new questions (n={m.n})</li>)}
          </ul>
        ) : (
          <p>No method is clearly ahead of your usual yet. The <Link className="underline" to="/methods">Study Method Experiment</Link> needs more answers after each method.</p>
        )}
        {w.methods.used.length > 0 && <p className="opacity-90">Time this {w.period.kind}: {w.methods.used.map((m) => `${m.label} ${m.minutes} min`).join(' · ')}</p>}
        <p className="text-xs opacity-80">Effectiveness uses all your history, so it changes slowly.</p>
      </div>
    ),
  })

  slides.push({
    id: 'sections',
    kicker: 'Section by section',
    emoji: '📊',
    body: (
      <ul className="space-y-2 text-sm">
        {w.sections.map((s) => (
          <li key={s.section}>
            <div className="flex justify-between gap-2"><span>{SECTION_INFO[s.section].emoji} {SECTION_INFO[s.section].short}</span><span className="tabular-nums">{s.now.n ? `${pctOf(s.now.rate)} · ${s.now.n}` : '—'}</span></div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface/25"><div className="h-full rounded-full bg-surface transition-all" style={{ width: `${Math.round((s.now.rate ?? 0) * 100)}%` }} /></div>
          </li>
        ))}
      </ul>
    ),
  })
  return slides
}

function ExportBar({ w, onPlay }: { w: Wrapped; onPlay: () => void }) {
  const [msg, setMsg] = useState<{ tone: 'error' | 'info'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)
  const image = async () => {
    setBusy(true)
    setMsg(null)
    try {
      const blob = await wrappedImage(w)
      if (!blob) throw new Error('This browser could not draw the picture.')
      download(blob, `${fileStem(w)}.png`)
    } catch (e) {
      setMsg({ tone: 'error', text: `Couldn’t make the picture: ${(e as Error).message}` })
    } finally {
      setBusy(false)
    }
  }
  const share = async () => {
    setMsg(null)
    try {
      const blob = await wrappedImage(w)
      const file = blob ? new File([blob], `${fileStem(w)}.png`, { type: 'image/png' }) : null
      const text = summaryLines(w).join('\n')
      if (file && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'MCAT Wrapped', text })
      else if (navigator.share) await navigator.share({ title: 'MCAT Wrapped', text })
      else {
        await navigator.clipboard.writeText(text)
        setMsg({ tone: 'info', text: 'Copied the summary to your clipboard.' })
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setMsg({ tone: 'error', text: `Couldn’t share: ${(e as Error).message}` })
    }
  }
  const report = () => download(new Blob([wrappedHtml(w)], { type: 'text/html' }), `${fileStem(w)}.html`)
  return (
    <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
      <Button size="sm" onClick={() => { onPlay(); confetti(90) }}><Play className="size-4" /> Play story</Button>
      <Button size="sm" variant="secondary" onClick={image} loading={busy}><Download className="size-4" /> Picture</Button>
      <Button size="sm" variant="secondary" onClick={report}><FileText className="size-4" /> Report</Button>
      <Button size="sm" variant="secondary" onClick={share}><Share2 className="size-4" /> Share</Button>
      {msg && <div className="w-full"><Alert tone={msg.tone}>{msg.text}</Alert></div>}
    </div>
  )
}

const STORY_MS = 6500

/** Full-screen, one card at a time, tap left/right or use the arrow keys. */
function Story({ slides, label, onClose }: { slides: Slide[]; label: string; onClose: () => void }) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const next = useCallback(() => setI((x) => (x + 1 < slides.length ? x + 1 : x)), [slides.length])
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), [])
  useEffect(() => {
    if (paused || i >= slides.length - 1) return
    const id = window.setTimeout(next, STORY_MS)
    return () => window.clearTimeout(id)
  }, [i, paused, next, slides.length])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'ArrowLeft') prev()
      if (e.key === ' ') setPaused((p) => !p)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label={`MCAT Wrapped story, ${label}`} className="fixed inset-0 z-50 flex items-center justify-center bg-ink/80 p-3 backdrop-blur-sm">
      <div className="relative flex h-full max-h-[760px] w-full max-w-md flex-col">
        <div className="mb-2 flex gap-1" aria-hidden>
          {slides.map((s, k) => (
            <span key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-surface/30">
              <span className={cn('block h-full bg-surface', k < i ? 'w-full' : 'w-0')} style={k === i ? { width: '100%', transition: paused ? 'none' : `width ${STORY_MS}ms linear` } : undefined} key={`${k}-${i}-${paused}`} />
            </span>
          ))}
        </div>
        <div className="mb-2 flex items-center justify-between text-surface">
          <p className="text-sm font-semibold">{i + 1} / {slides.length} · {label}</p>
          <div className="flex gap-1">
            <button type="button" className="rounded-full p-2 hover:bg-surface/20" aria-label={paused ? 'Play' : 'Pause'} onClick={() => setPaused((p) => !p)}>{paused ? <Play className="size-5" /> : <Pause className="size-5" />}</button>
            <button type="button" className="rounded-full p-2 hover:bg-surface/20" aria-label="Close story" onClick={onClose}><X className="size-5" /></button>
          </div>
        </div>
        <div className="relative min-h-0 flex-1 overflow-y-auto">
          <SlideCard key={slides[i].id} slide={slides[i]} index={i} big className="h-full" />
          <button type="button" aria-label="Previous card" onClick={prev} className="absolute inset-y-0 left-0 w-1/4" />
          <button type="button" aria-label="Next card" onClick={next} className="absolute inset-y-0 right-0 w-1/4" />
        </div>
      </div>
    </div>
  )
}
