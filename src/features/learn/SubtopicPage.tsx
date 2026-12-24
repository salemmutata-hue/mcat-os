import { ArrowLeft, ArrowRight, Check, Play } from 'lucide-react'
import { lazy, Suspense } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { DIAGRAMS } from '@/features/label/diagrams'
import { tint } from '@/features/lab/tints'
import { MindMap } from '@/features/notebooks/MindMap'
import { WhereToRead } from '@/features/reading/WhereToRead'
import { SeeItPanel } from '@/features/seeit/SeeItPanel'
import { cn } from '@/lib/cn'
import { COURSE, learnSubtopic, outlineOf, useLessons } from './content/library'
import { LookSwitch } from './LookSwitch'
import { crowns, lessonOf, levelState, subtopicState } from './progress'
import { ResetBox } from './ResetBox'
import { Crowns, Scene } from './Scene'
import { LEVELS } from './types'
import { useLearnRecord } from './useLearnRecord'
import { worldOf } from './worlds'

const GuidedLinks = lazy(async () => ({ default: (await import('@/features/guided/GuidedLinks')).GuidedLinks }))

/** /learn/:code — one subtopic: its lessons, question ladder, mind map and connections. */
export function SubtopicPage() {
  const { code = '' } = useParams()
  const entry = entryByCode(code)
  const lessons = useLessons(entry && outlineOf(code) ? [code] : [])
  const learn = useLearnRecord()
  const { rec, error } = learn
  if (!entry)
    return (
      <EmptyState icon={<span className="text-2xl">🧭</span>} title="No such subtopic" action={<Link to="/learn" className="text-sm font-medium text-primary">Back to the learning map</Link>}>
        That code isn’t in the AAMC outline.
      </EmptyState>
    )
  if (lessons.error) return <Alert tone="error">{lessons.error}</Alert>
  if (!lessons.ready) return <Spinner label="Opening the lessons" />
  const sub = learnSubtopic(code)
  const world = worldOf(entry.concept)
  const T = tint(world.tint)
  const at = COURSE.findIndex((e) => e.code === code)
  const after = COURSE[at + 1]
  const state = sub ? subtopicState(rec, sub) : 'new'
  const nextLesson = sub?.lessons.find((l) => !lessonOf(rec, l.id).done)

  return (
    <div className="space-y-6">
      <Link to={`/learn/concept/${entry.concept}`} className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> {world.name}</Link>
      <section className="overflow-hidden rounded-3xl border border-line bg-surface">
        <Scene world={world} className="h-28 sm:h-40" />
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className={cn('text-sm font-bold', T.text)}>{entry.code} · Stop {at + 1} of {COURSE.length}</p>
            {sub && <Crowns n={crowns(rec, sub)} />}
          </div>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-4xl">{entry.name}</h1>
          {sub && <p className="mt-2 max-w-2xl text-ink">{sub.hook}</p>}
          {sub && <Link to={`/sheets/${sub.code}`} className="mt-3 mr-5 inline-block text-sm font-medium text-primary hover:underline">📄 Summary sheet</Link>}
          {sub && <Link to={`/learn/lesson/${(nextLesson ?? sub.lessons[0]).id}/listen`} className="mt-3 inline-block text-sm font-medium text-primary hover:underline">🎧 Listen to the lessons</Link>}
        </div>
      </section>
      {error && <Alert tone="error">{error}</Alert>}
      {sub && learn.ready && <LookSwitch learn={learn} />}

      {!sub ? (
        <>
          <Card>
            <CardHeader title="🚧 These lessons aren’t built yet" description="Until they are, this is what the AAMC expects here and what your app already has for it." />
            <CardBody className="space-y-3 pt-0">
              {entry.items.length > 0 && <ul className="list-disc space-y-1 pl-5 text-sm text-ink">{entry.items.map((t, i) => <li key={i} className={cn(t.startsWith('- ') && 'ml-5')}>{t.replace(/^- /, '')}</li>)}</ul>}
              <Link to={`/content-map/${entry.code}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">Open it in the Content Map <ArrowRight className="size-4" /></Link>
            </CardBody>
          </Card>
          <SeeItPanel codes={[entry.code]} title="👀 See it now" videos={false} topics={false} books={false} lessons={false} />
          <WhereToRead codes={[entry.category]} />
        </>
      ) : (
        <>
          <section aria-labelledby="lessons">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="lessons" className="font-serif text-2xl font-semibold text-ink">Lessons</h2>
              {(state === 'new' || state === 'started') && <Link to={`/learn/${sub.code}/skip`} className="text-sm font-medium text-primary hover:underline">⏭️ Know this already? Test out</Link>}
              {state === 'skipped' && <span className="text-sm text-muted">⏭️ Tested out. The lessons stay open.</span>}
            </div>
            <ol className="grid gap-3 sm:grid-cols-2">
              {sub.lessons.map((l, i) => {
                const r = lessonOf(rec, l.id)
                const isNext = l.id === nextLesson?.id && state !== 'skipped'
                return (
                  <li key={l.id}>
                    <Link to={`/learn/lesson/${l.id}`} className={cn('flex h-full items-start gap-3 rounded-3xl border-2 p-4 transition hover:-translate-y-0.5 hover:shadow-md', isNext ? cn(T.soft, 'border-current', T.text) : 'border-line bg-surface')}>
                      <span className={cn('flex size-14 shrink-0 items-center justify-center rounded-2xl text-3xl', isNext ? 'bg-surface' : T.soft)} aria-hidden>{l.emoji}</span>
                      <span className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-muted">Lesson {i + 1}{isNext && ' · up next'}</span>
                        <span className="block font-semibold text-ink">{l.title}</span>
                        <span className="block text-sm text-muted">{l.blurb}</span>
                        <span className="mt-1 block text-xs text-muted">{r.done ? `Done${r.best[1] ? ` · checks ${r.best[0]}/${r.best[1]}` : ''}` : r.slide ? `Slide ${r.slide + 1} of ${l.slides.length}` : `${l.slides.length} slides`}</span>
                      </span>
                      <span className={cn('flex size-8 shrink-0 items-center justify-center rounded-full', r.done ? 'bg-tint-5 text-white dark:text-bg' : 'bg-surface-2 text-ink')}>{r.done ? <Check className="size-4" aria-label="Done" /> : <Play className="size-4" aria-hidden />}</span>
                    </Link>
                  </li>
                )
              })}
            </ol>
            <ResetBox learn={learn} subs={[sub]} what={`${sub.code} ${entry.name}`} lessons />
          </section>

          <section aria-labelledby="ladder">
            <h2 id="ladder" className="font-serif text-2xl font-semibold text-ink">Climb the questions</h2>
            <p className="mb-3 text-sm text-muted">From “do I get it?” to an MCAT passage. First answers feed your Brain Model.</p>
            <ol className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {LEVELS.map((l) => {
                const s = levelState(rec, sub.questions, l.level)
                const L = tint(l.tint)
                return (
                  <li key={l.level}>
                    <Link to={`/learn/${sub.code}/level/${l.level}`} className={cn('flex h-full flex-col rounded-3xl p-4 transition hover:-translate-y-1 hover:shadow-md', L.soft)}>
                      <span className="flex justify-between text-3xl" aria-hidden><span>{l.emoji}</span>{s.cleared && <span className="text-xl">👑</span>}</span>
                      <span className={cn('mt-2 text-xs font-bold', L.text)}>Level {l.level}</span>
                      <span className="font-semibold text-ink">{l.name}</span>
                      <span className="text-xs text-muted">{l.blurb}</span>
                      <span className="mt-auto pt-2 text-xs font-medium text-ink">{s.tried ? `${s.right} of ${s.total} right` : `${s.total} questions`}</span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>

          <Suspense fallback={null}><GuidedLinks code={sub.code} /></Suspense>

          <Link to={`/quick-recall?pick=${sub.code}`} className="flex items-center gap-4 rounded-3xl border-2 border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="text-3xl" aria-hidden>⚡</span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ink">Quick Recall: {sub.code}</span>
              <span className="block text-sm text-muted">The basic facts as a fast tapping game, until they stick.</span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-muted" />
          </Link>

          {DIAGRAMS.filter((d) => d.code === sub.code).map((d) => (
            <Link key={d.id} to={`/label?d=${d.id}`} className="flex items-center gap-4 rounded-3xl border-2 border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="text-3xl" aria-hidden>{d.emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">Label from memory: {d.title}</span>
                <span className="block text-sm text-muted">A blank diagram with {d.parts.length} labels to put in.</span>
              </span>
              <ArrowRight className="size-5 shrink-0 text-muted" />
            </Link>
          ))}

          <Card>
            <CardHeader title="🗺️ The whole subtopic on one map" description="Tap a box to see what it means and to open its branch." />
            <CardBody className="pt-0"><MindMap nodes={sub.mindMap} citations={[]} onCite={() => {}} /></CardBody>
          </Card>

          <section aria-labelledby="links">
            <h2 id="links" className="mb-3 font-serif text-2xl font-semibold text-ink">How it connects</h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sub.connections.map((c) => {
                const C = tint(worldOf(entryByCode(c.code)?.concept ?? 1).tint)
                return (
                  <li key={c.code}>
                    <Link to={`/learn/${c.code}`} className="block h-full rounded-2xl border border-line bg-surface p-4 hover:shadow-md">
                      <span className={cn('rounded-full px-2 py-0.5 text-xs font-bold', C.soft, C.text)}>{c.code}</span>
                      <span className="mt-1.5 block font-semibold text-ink">{c.label}</span>
                      <span className="text-sm text-muted">{c.why}</span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>

          <SeeItPanel codes={[entry.code]} title="👀 More to see and compare" videos={false} topics={false} books={false} lessons={false} />
          <WhereToRead codes={[entry.category]} />
          <details className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
            <summary className="cursor-pointer font-semibold text-ink">Where these lessons come from</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5">{sub.sources.map((s) => <li key={s}>{s}</li>)}</ul>
          </details>
        </>
      )}
      {after && <Link to={`/learn/${after.code}`} className="flex items-center justify-end gap-1 text-sm font-medium text-primary hover:underline">Next on the path: {after.code} {after.name} <ArrowRight className="size-4" /></Link>}
    </div>
  )
}
