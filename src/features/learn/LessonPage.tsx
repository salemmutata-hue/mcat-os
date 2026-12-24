import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, EmptyState, Spinner } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { confetti } from '@/features/fun/confetti'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { learnSubtopic, lessonInfo, useLessons } from './content/library'
import { LookSwitch } from './LookSwitch'
import { atSlide, finishLesson, lessonOf, XP } from './progress'
import { needsDoing, SlideView } from './SlideView'
import type { Lesson, LearnSubtopic } from './types'
import { useLearnRecord } from './useLearnRecord'
import { worldOf } from './worlds'

const GuidedLinks = lazy(async () => ({ default: (await import('@/features/guided/GuidedLinks')).GuidedLinks }))

/** /learn/lesson/:lessonId — one lesson, slide by slide. */
export function LessonPage() {
  const { lessonId } = useParams()
  const found = lessonInfo(lessonId)
  const lessons = useLessons(found ? [found.sub.code] : [])
  const learn = useLearnRecord()
  if (!found)
    return (
      <EmptyState icon={<span className="text-2xl">🧭</span>} title="That lesson isn’t here" action={<Link to="/learn" className="text-sm font-medium text-primary">Back to the learning map</Link>}>
        It may not be built yet.
      </EmptyState>
    )
  if (lessons.error) return <Alert tone="error">{lessons.error}</Alert>
  const sub = learnSubtopic(found.sub.code)
  if (!sub || (!learn.ready && !learn.error)) return <Spinner label="Opening the lesson" />
  return <Player key={found.lesson.id} sub={sub} lesson={sub.lessons[found.index]} index={found.index} learn={learn} />
}

function Player({ sub, lesson, index, learn }: { sub: LearnSubtopic; lesson: Lesson; index: number; learn: ReturnType<typeof useLearnRecord> }) {
  const entry = entryByCode(sub.code)!
  const world = worldOf(entry.concept)
  const T = tint(world.tint)
  const total = lesson.slides.length
  const looking = !!learn.rec.look
  const [i, setI] = useState(() => looking ? 0 : Math.min(lessonOf(learn.rec, lesson.id).slide, total - 1))
  /** Slides finished in this visit; checks also remember whether they were right. */
  const [done, setDone] = useState<Record<number, boolean>>({})
  const [end, setEnd] = useState(false)
  const top = useRef<HTMLDivElement>(null)
  const slide = lesson.slides[i]
  const blocked = needsDoing(slide) && !(i in done) && !looking
  const isGame = slide.kind === 'bubbles' || slide.kind === 'match'
  const checks = lesson.slides.map((s, k) => (s.kind === 'check' ? k : -1)).filter((k) => k >= 0)
  const right = checks.filter((k) => done[k]).length
  const answered = checks.filter((k) => k in done).length
  const next = sub.lessons[index + 1]

  function go(n: number) {
    if (n >= total) {
      setEnd(true)
      if (!looking) confetti(90)
      // A resumed visit only has the checks answered since then, so it doesn't replace the score with a partial one.
      learn.update((r) => finishLesson(r, lesson.id, answered === checks.length ? [right, checks.length] : [0, 0]))
      const allDone = sub.lessons.every((l) => l.id === lesson.id || lessonOf(learn.rec, l.id).done)
      void learn.markCovered(entry, lesson, allDone)
    } else {
      setI(n)
      if (n > i) learn.update((r) => atSlide(r, lesson.id, n))
    }
    top.current?.scrollIntoView?.({ block: 'start' })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (end || e.altKey || e.ctrlKey || e.metaKey || (e.target instanceof HTMLElement && e.target.closest('input, textarea, select, [role=slider]'))) return
      if (e.key === 'ArrowRight' && !blocked) go(i + 1)
      if (e.key === 'ArrowLeft' && i > 0) go(i - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div ref={top} className="mx-auto max-w-3xl scroll-mt-20 space-y-5 max-sm:pr-5">
      <div className="flex items-center gap-3">
        <Link to={`/learn/${sub.code}`} aria-label="Leave the lesson" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-muted hover:text-ink">
          <X className="size-5" />
        </Link>
        <div className="flex h-3 flex-1 gap-1" role="progressbar" aria-label="Lesson progress" aria-valuemin={0} aria-valuemax={total} aria-valuenow={end ? total : i + 1}>
          {lesson.slides.map((_, k) => <span key={k} className={cn('flex-1 rounded-full transition-colors', end || k <= i ? T.bg : 'bg-line')} />)}
        </div>
        <span className="shrink-0 text-xs font-semibold text-muted tabular-nums">{end ? total : i + 1}/{total}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-sm font-medium text-muted">
          <span aria-hidden>{lesson.emoji}</span> {sub.code} · Lesson {index + 1}: {lesson.title}
        </h1>
        <Link to={`/learn/lesson/${lesson.id}/listen`} className="inline-flex min-h-10 shrink-0 items-center rounded-full bg-surface-2 px-4 text-sm font-medium text-ink hover:bg-primary-soft">🎧 Listen</Link>
      </div>
      {looking && <LookSwitch learn={learn} />}
      {learn.error && <Alert tone="error">{learn.error}</Alert>}

      {end ? (
        <div className={cn('learn-in space-y-5 rounded-3xl p-6 text-center sm:p-10', T.soft)}>
          <div className="learn-drift text-7xl" aria-hidden>🏆</div>
          <h2 className="font-serif text-3xl font-semibold text-ink">{looking ? 'That was the whole lesson' : 'Lesson finished!'}</h2>
          {answered > 0 && <p className="text-ink">Quick checks right the first time: <strong>{right} of {answered}</strong></p>}
          <p className="text-sm text-muted">
            {looking ? 'You were just looking around, so nothing was recorded.' : `+${XP.lesson} XP for finishing and ${XP.check} for each check. The points you covered are ticked on your Content Map.`}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {next ? (
              <Link to={`/learn/lesson/${next.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-ink hover:opacity-90">
                Next: {next.emoji} {next.title} <ArrowRight className="size-4" />
              </Link>
            ) : (
              <Link to={`/learn/${sub.code}/level/1`} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-ink hover:opacity-90">
                Climb the questions <ArrowRight className="size-4" />
              </Link>
            )}
            <Link to={`/learn/${sub.code}`} className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-2">
              Back to {entry.name}
            </Link>
          </div>
          <Suspense fallback={null}><GuidedLinks lesson={lesson.id} /></Suspense>
        </div>
      ) : (
        <>
          <SlideView key={i} slide={slide} color={world.tint} onDone={(ok) => setDone((d) => (i in d ? d : { ...d, [i]: ok !== false }))} />
          <div className="sticky bottom-0 z-10 -mx-1 flex items-center justify-between gap-3 border-t border-line bg-bg px-1 py-3">
            <Button variant="ghost" disabled={i === 0} onClick={() => go(i - 1)}>
              <ArrowLeft className="size-4" /> Back
            </Button>
            {blocked && isGame ? (
              <Button variant="ghost" onClick={() => go(i + 1)}>Skip the game</Button>
            ) : blocked ? (
              <span className="text-sm text-muted">Pick an answer to go on</span>
            ) : null}
            {!blocked && (
              <Button onClick={() => go(i + 1)} className="min-h-11 rounded-full px-6">
                {i === total - 1 ? 'Finish' : 'Next'} <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
