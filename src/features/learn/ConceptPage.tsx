import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { Alert, EmptyState } from '@/components/ui'
import { CONTENT_CATEGORIES, FOUNDATIONAL_CONCEPTS } from '@/data/curriculum'
import { MAP_ENTRIES } from '@/features/content-map/contentMap'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { checkPassed } from './check'
import { BackList } from './CheckPage'
import { learnSubtopic } from './content'
import { LookSwitch } from './LookSwitch'
import { crowns } from './progress'
import { ResetBox } from './ResetBox'
import { Crowns, Scene } from './Scene'
import { useLearnRecord } from './useLearnRecord'
import { worldOf } from './worlds'

/** /learn/concept/:n — one foundational concept: its categories and their subtopics. */
export function ConceptPage() {
  const { n } = useParams()
  const concept = FOUNDATIONAL_CONCEPTS.find((c) => String(c.number) === n)
  const learn = useLearnRecord()
  const { rec, error } = learn
  if (!concept)
    return (
      <EmptyState icon={<span className="text-2xl">🧭</span>} title="No such concept" action={<Link to="/learn" className="text-sm font-medium text-primary">Back to the learning map</Link>}>
        The AAMC outline has foundational concepts 1 to 10.
      </EmptyState>
    )
  const world = worldOf(concept.number)
  const T = tint(world.tint)
  const check = rec.checks?.[concept.number]
  const latest = check?.results.at(-1)
  return (
    <div className="space-y-6">
      <Link to="/learn" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> Learning map</Link>
      <section className="overflow-hidden rounded-3xl border border-line bg-surface">
        <Scene world={world} className="h-36 sm:h-48" />
        <div className="p-5 sm:p-6">
          <p className={cn('text-sm font-bold', T.text)}>Foundational concept {concept.number} · {world.name}</p>
          <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">{concept.title}</h1>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
            <span className="text-muted">📄 Summary sheets:</span>
            {CONTENT_CATEGORIES.filter((c) => c.concept === concept.number).map((c) => <Link key={c.code} to={`/sheets/${c.code}`} className="font-medium text-primary hover:underline">{c.code}</Link>)}
          </p>
        </div>
      </section>
      {error && <Alert tone="error">{error}</Alert>}
      {learn.ready && <LookSwitch learn={learn} />}
      {CONTENT_CATEGORIES.filter((c) => c.concept === concept.number).map((c) => (
        <section key={c.code}>
          <h2 className="mb-3 flex items-baseline gap-2 font-semibold text-ink"><span className={cn('rounded-lg px-2 py-0.5 text-sm font-bold', T.soft, T.text)}>{c.code}</span> <span className="min-w-0">{c.title}</span></h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {MAP_ENTRIES.filter((e) => e.category === c.code).map((e) => {
              const sub = learnSubtopic(e.code)
              return (
                <Link key={e.code} to={`/learn/${e.code}`} className={cn('group flex items-center gap-3 rounded-2xl border border-line p-4 transition hover:-translate-y-0.5 hover:shadow-md', sub ? T.soft : 'bg-surface')}>
                  <span className="min-w-0 flex-1">
                    <span className={cn('text-xs font-bold', sub ? T.text : 'text-muted')}>{e.code}</span>
                    <span className="block font-semibold text-ink">{e.name}</span>
                    <span className="text-xs text-muted">{sub ? `${sub.lessons.length} lessons · ${sub.questions.length} questions` : 'Lessons not built yet'}</span>
                    {sub && <Crowns n={crowns(rec, sub)} className="mt-1 flex" />}
                  </span>
                  <ArrowRight className="size-4 shrink-0 text-muted group-hover:text-ink" />
                </Link>
              )
            })}
          </div>
        </section>
      ))}
      {learn.ready && (
        <section aria-labelledby="checkpoint" className="space-y-3">
          <Link to={`/learn/concept/${concept.number}/check`} className={cn('flex items-center gap-4 rounded-3xl p-5 transition hover:-translate-y-0.5 hover:shadow-md', T.soft)}>
            <span className="text-4xl" aria-hidden>{checkPassed(check) ? '🏅' : '🏁'}</span>
            <span className="min-w-0 flex-1">
              <span id="checkpoint" className="block font-serif text-xl font-semibold text-ink">{check?.run ? 'Go on with your checkpoint' : 'Checkpoint'}</span>
              <span className="block text-sm text-muted">{latest ? `Last time ${latest.right} of ${latest.total} right.` : 'A short mixed test over this foundation, with MCAT-style passages.'} It sends you back only to the lessons you missed.</span>
            </span>
            <ArrowRight className="size-5 shrink-0 text-muted" />
          </Link>
          {!!check?.back.length && <><p className="text-sm font-semibold text-ink">Lessons to do again after your checkpoint</p><BackList ids={check.back} /></>}
        </section>
      )}
      {learn.ready && <ResetBox learn={learn} subs={MAP_ENTRIES.filter((e) => e.concept === concept.number).flatMap((e) => learnSubtopic(e.code) ?? [])} what={`Concept ${concept.number}`} />}
    </div>
  )
}
