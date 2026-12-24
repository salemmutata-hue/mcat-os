import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { checkDue, checkPassed } from './check'
import { COURSE, findLesson, learnSubtopic, SUBTOPICS } from './content'
import { LookSwitch } from './LookSwitch'
import { crowns, lessonOf, nextStep, subtopicState, xpOf } from './progress'
import { Crowns, Scene } from './Scene'
import { LEVELS } from './types'
import { useLearnRecord } from './useLearnRecord'
import { WORLDS, worldOf } from './worlds'

/** /learn — the map of the course: what's next, the ten worlds and the path through them. */
export function LearnPage() {
  const learn = useLearnRecord()
  const { rec, ready, error } = learn
  const [all, setAll] = useState(false)
  const next = nextStep(rec, SUBTOPICS)
  const xp = xpOf(rec, SUBTOPICS)
  const lessons = SUBTOPICS.flatMap((s) => s.lessons)
  const doneLessons = lessons.filter((l) => lessonOf(rec, l.id).done).length
  const nextEntry = next && entryByCode(next.sub.code)!
  const world = worldOf(nextEntry?.concept ?? 4)
  const level = next?.kind === 'level' ? LEVELS.find((l) => l.level === next.level)! : null
  const due = checkDue(rec, SUBTOPICS)
  const upcoming = COURSE.filter((e) => !learnSubtopic(e.code))
  const path = COURSE.filter((e) => learnSubtopic(e.code) || all || upcoming.indexOf(e) < 6)

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-3xl border border-line bg-surface shadow-sm">
        <Scene world={world} className="h-32 sm:h-44" />
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div className="min-w-0 flex-1 basis-64">
            <h1 className="font-serif text-3xl font-semibold text-ink sm:text-4xl">Learn</h1>
            <p className="mt-1 text-sm text-muted">Your storybook through the whole MCAT outline, one subtopic at a time.</p>
          </div>
          {ready && (
            <dl className="flex gap-2 text-center text-xs">
              <div className="rounded-2xl bg-tint-6-soft px-4 py-2"><dt className="text-muted">⭐ XP</dt><dd className="text-xl font-bold text-ink tabular-nums">{xp}</dd></div>
              <div className="rounded-2xl bg-tint-5-soft px-4 py-2"><dt className="text-muted">Lessons done</dt><dd className="text-xl font-bold text-ink tabular-nums">{doneLessons}/{lessons.length}</dd></div>
            </dl>
          )}
        </div>
        {ready && (
          <div className="px-5 pb-5 sm:px-6 sm:pb-6">
            {next ? (
              <Link to={next.kind === 'lesson' ? `/learn/lesson/${next.lesson.id}` : `/learn/${next.sub.code}/level/${next.level}`} className="flex items-center gap-4 rounded-2xl bg-primary p-4 text-primary-ink transition hover:opacity-95">
                <span className="text-4xl" aria-hidden>{next.kind === 'lesson' ? next.lesson.emoji : level!.emoji}</span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold opacity-80">{next.kind === 'lesson' ? (next.resume ? 'Pick up where you left off' : 'Your next lesson') : 'Your next challenge'} · {next.sub.code}</span>
                  <span className="block text-lg font-bold">{next.kind === 'lesson' ? next.lesson.title : `Level ${next.level}: ${level!.name}`}</span>
                </span>
                <ArrowRight className="size-6 shrink-0" />
              </Link>
            ) : (
              <p className="rounded-2xl bg-tint-5-soft p-4 text-sm font-medium text-ink">🎉 You finished every lesson built so far. The next subtopic will show up here when it is ready.</p>
            )}
          </div>
        )}
      </section>
      {error && <Alert tone="error">{error}</Alert>}
      {ready && due && (
        <Link to={due.kind === 'back' ? `/learn/lesson/${due.lessons[0]}` : `/learn/concept/${due.concept}/check`} className="flex items-center gap-4 rounded-3xl bg-tint-6-soft p-4 transition hover:-translate-y-0.5 hover:shadow-md">
          <span className="text-3xl" aria-hidden>{due.kind === 'back' ? '🧭' : '🏁'}</span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-ink">{due.kind === 'back' ? `Go back to: ${findLesson(due.lessons[0])?.lesson.title}` : due.kind === 'resume' ? 'Go on with your checkpoint' : `You finished ${worldOf(due.concept).name}. Ready for the checkpoint?`}</span>
            <span className="block text-sm text-muted">{due.kind === 'back' ? `Your ${worldOf(due.concept).name} checkpoint found ${due.lessons.length === 1 ? 'one lesson' : `${due.lessons.length} lessons`} to do again.` : `${worldOf(due.concept).name}: a short mixed test with MCAT-style passages.`}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-muted" />
        </Link>
      )}
      {ready && <LookSwitch learn={learn} />}

      <section aria-labelledby="worlds">
        <h2 id="worlds" className="font-serif text-2xl font-semibold text-ink">Ten worlds</h2>
        <p className="mb-3 text-sm text-muted">One for each AAMC foundational concept.</p>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
          {WORLDS.map((w) => {
            const inWorld = COURSE.filter((e) => e.concept === w.concept)
            const built = inWorld.filter((e) => learnSubtopic(e.code)).length
            const T = tint(w.tint)
            return (
              <Link key={w.concept} to={`/learn/concept/${w.concept}`} className="group flex flex-col overflow-hidden rounded-3xl border border-line bg-surface transition hover:-translate-y-1 hover:shadow-lg">
                <Scene world={w} className="h-20" />
                <span className="flex flex-1 flex-col p-3">
                  <span className={cn('text-xs font-bold', T.text)}>Concept {w.concept}{checkPassed(rec.checks?.[w.concept]) && <span role="img" aria-label="Checkpoint passed"> 🏅</span>}</span>
                  <span className="font-semibold text-ink">{w.name}</span>
                  <span className="text-xs text-muted">{w.short}</span>
                  <span className="mt-auto pt-2 text-xs text-muted">{built ? `${built} of ${inWorld.length} subtopics ready` : `${inWorld.length} subtopics to come`}</span>
                </span>
              </Link>
            )
          })}
        </div>
      </section>

      <Link to="/quick-recall" className="flex items-center gap-4 rounded-3xl border-2 border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-md">
        <span className="text-3xl" aria-hidden>⚡</span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-ink">Quick Recall</span>
          <span className="block text-sm text-muted">Basic facts of any subtopic as a fast tapping game.</span>
        </span>
        <ArrowRight className="size-5 shrink-0 text-muted" />
      </Link>

      <section aria-labelledby="path">
        <h2 id="path" className="font-serif text-2xl font-semibold text-ink">Your path</h2>
        <p className="mb-4 text-sm text-muted">The same order as your Knowledge Map, so each subtopic builds on the ones before it.</p>
        <ol className="relative space-y-3 before:absolute before:inset-y-6 before:left-6 before:w-1 before:rounded-full before:bg-line">
          {path.map((e) => {
            const sub = learnSubtopic(e.code)
            const T = tint(worldOf(e.concept).tint)
            const state = sub ? subtopicState(rec, sub) : null
            const body = (
              <>
                <span className={cn('relative flex size-12 shrink-0 items-center justify-center rounded-full border-4 border-bg text-xl', sub ? cn(T.bg, 'text-white dark:text-bg') : 'bg-surface-2 grayscale')} aria-hidden>
                  {state === 'done' ? '✓' : state === 'skipped' ? '⏭️' : worldOf(e.concept).emoji}
                </span>
                <span className={cn('flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-line p-3', sub ? cn(T.soft, 'group-hover:shadow-md') : 'bg-surface')}>
                  <span className="min-w-0 flex-1 basis-40">
                    <span className={cn('text-xs font-bold', sub ? T.text : 'text-muted')}>{e.code}</span>
                    <span className={cn('block font-semibold', sub ? 'text-ink' : 'text-muted')}>{e.name}</span>
                  </span>
                  {sub ? <Crowns n={crowns(rec, sub)} /> : <span className="text-xs text-muted">Lessons not built yet</span>}
                </span>
              </>
            )
            return (
              <li key={e.code}>
                <Link to={`/learn/${e.code}`} className="group flex items-center gap-3">{body}</Link>
              </li>
            )
          })}
        </ol>
        {!all && upcoming.length > 6 && (
          <button type="button" onClick={() => setAll(true)} className="mt-4 min-h-11 rounded-full border border-line bg-surface px-5 text-sm font-medium text-ink hover:bg-surface-2">
            Show all {COURSE.length} subtopics
          </button>
        )}
      </section>
    </div>
  )
}
