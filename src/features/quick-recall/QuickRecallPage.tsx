import { ArrowLeft, ArrowRight, Check, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { categoryTitle } from '@/data/curriculum'
import { entryByCode } from '@/features/content-map/contentMap'
import { tint } from '@/features/lab/tints'
import { COURSE, outlineOf } from '@/features/learn/content/library'
import { lessonOf } from '@/features/learn/progress'
import { useLearnRecord } from '@/features/learn/useLearnRecord'
import { WORLDS, worldOf } from '@/features/learn/worlds'
import { cn } from '@/lib/cn'
import { FACT_COUNT, FACTS, factsOf, type Fact } from './facts'
import { pickRound, recordAnswer, strengthOf, tallyFacts, tallyOf, type RecallQuestion, type RecallRecord, type Tally } from './recall'
import { Round } from './Round'
import { themeById } from './themes/themes'
import { ThemeCards, ThemeModes } from './themes/ThemePicker'
import { useRecallRecord } from './useRecallRecord'

const SIZES = [10, 20, 40]

/** Tile colour, from red to green like the amino acid quiz. Grey until you play it. */
function tileTone(t: Tally): string {
  if (!t.seen) return 'border-line bg-surface'
  const share = t.known / t.total
  if (share >= 0.8) return 'border-tint-5 bg-tint-5-soft'
  if (share >= 0.4) return 'border-tint-6 bg-tint-6-soft'
  return 'border-danger/50 bg-danger-soft'
}

/** /quick-recall — pick subtopics, then fast rounds of their basic facts. */
export function QuickRecallPage() {
  const [params, setParams] = useSearchParams()
  const asked = (params.get('pick') ?? '').split(',').filter((c) => FACTS[c])
  const learn = useLearnRecord()
  const off = learn.rec.look === true
  const { rec, loading, error, update, flush } = useRecallRecord(off)
  const [choice, setChoice] = useState<string[] | null>(asked.length ? asked : null)
  const [world, setWorld] = useState<number | null>(null)
  const [size, setSize] = useState(20)
  const [round, setRound] = useState<{ n: number; pool: Fact[]; questions: RecallQuestion[] } | null>(null)

  if (loading || !learn.ready) return learn.error ? <Alert tone="error">{learn.error}</Alert> : <Spinner label="Loading Quick Recall" />

  const picked = choice ?? rec.last
  const concept = world ?? entryByCode(picked[0])?.concept ?? COURSE[0].concept
  const inWorld = COURSE.filter((e) => e.concept === concept)
  const categories = [...new Set(inWorld.map((e) => e.category))]
  const studied = COURSE.filter((e) => outlineOf(e.code)?.lessons.some((l) => lessonOf(learn.rec, l.id).done)).map((e) => e.code)
  const shaky = factsOf(COURSE.map((e) => e.code)).filter((f) => strengthOf(rec, f) === 'shaky')
  const sum = tallyOf(rec, picked)

  function play(pool: Fact[], codes?: string[]) {
    if (codes) update((r) => ({ ...r, last: codes }))
    setRound((r) => ({ n: (r?.n ?? 0) + 1, pool, questions: pickRound(rec, pool, size) }))
    window.scrollTo?.({ top: 0 })
  }
  const toggle = (codes: string[]) => setChoice(codes.every((c) => picked.includes(c)) ? picked.filter((c) => !codes.includes(c)) : [...new Set([...picked, ...codes])])

  const theme = themeById(params.get('theme'))

  if (round)
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        {error && <Alert tone="error">{error}</Alert>}
        <Round
          key={round.n}
          questions={round.questions}
          onAnswer={(f, right) => update((r) => recordAnswer(r, f, right))}
          onDone={() => flush()}
          onQuit={() => {
            flush()
            setRound(null)
          }}
          onAgain={() => play(round.pool)}
          onMissed={(facts) => play(facts)}
          quitLabel={theme ? 'Pick another mode' : undefined}
        />
      </div>
    )

  const sizes = (
    <div role="group" aria-label="Cards per round" className="flex overflow-hidden rounded-lg border border-line">
      {SIZES.map((n) => (
        <button key={n} type="button" aria-pressed={size === n} aria-label={`${n} cards`} onClick={() => setSize(n)} className={cn('h-10 px-3 text-sm font-medium', size === n ? 'bg-primary-soft text-ink' : 'text-muted')}>{n}</button>
      ))}
    </div>
  )
  const notes = (
    <>
      {error && <Alert tone="error">{error}</Alert>}
      {off && <Alert tone="info">“Just looking around” is on, so this visit isn’t saved. <Link to="/learn" className="font-medium underline">Turn it off in Learn</Link></Alert>}
    </>
  )

  if (theme)
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <Link to="/quick-recall" className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-muted hover:text-ink"><ArrowLeft className="size-4" /> Quick Recall</Link>
        <PageHeader title={`${theme.emoji} ${theme.title}`} description={theme.blurb} actions={<div className="flex items-center gap-2 text-sm text-muted">{sizes} cards a round</div>} />
        {notes}
        <ThemeModes theme={theme} tally={(facts) => tallyFacts(rec, facts)} onPlay={(facts) => play(facts)} />
      </div>
    )

  const themes = <ThemeCards tally={(facts) => tallyFacts(rec, facts)} onOpen={(id) => setParams({ theme: id })} />

  return (
    <div className="space-y-5">
      <PageHeader title="Quick Recall" description={`Tap the right answer, fast. ${FACT_COUNT.toLocaleString('en-US')} basic facts over all ${COURSE.length} AAMC subtopics: what Z is, which hormone, which unit. Play a themed quiz with drawings, or pick your subtopics.`} />
      {notes}

      {!asked.length && themes}
      {!asked.length && (
        <Link to="/label" className="flex items-center gap-4 rounded-2xl border-2 border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-md">
          <span className="text-3xl" aria-hidden>🏷️</span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-ink">Label from Memory</span>
            <span className="block text-sm text-muted">Blank diagrams of the heart, nephron, neuron and more. Put the labels in yourself.</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-muted" aria-hidden />
        </Link>
      )}
      <h2 className="text-lg font-bold text-ink">📚 By subtopic</h2>

      {(studied.length > 0 || shaky.length > 0) && (
        <div className="flex flex-wrap gap-2">
          {studied.length > 0 && <Button variant="secondary" onClick={() => setChoice(studied)}>📖 Pick what I’ve started in Learn ({studied.length})</Button>}
          {shaky.length > 0 && <Button variant="secondary" onClick={() => play(shaky)}>🎯 Play my shaky facts ({shaky.length})</Button>}
        </div>
      )}

      <div role="group" aria-label="Choose a world" className="flex flex-wrap gap-2">
        {WORLDS.map((w) => {
          const T = tint(w.tint)
          const n = picked.filter((c) => entryByCode(c)?.concept === w.concept).length
          return (
            <button key={w.concept} type="button" aria-label={`${w.concept}. ${w.short}${n ? `, ${n} picked` : ''}`} aria-pressed={w.concept === concept} onClick={() => setWorld(w.concept)} className={cn('flex min-h-11 items-center gap-2 rounded-full border-2 px-3 sm:px-4 text-sm font-semibold', w.concept === concept ? cn(T.soft, T.text, 'border-current') : 'border-line bg-surface text-ink')}>
              <span aria-hidden>{w.emoji}</span> {w.concept}
              <span className={cn(w.concept !== concept && 'hidden lg:inline')}>{w.short}</span>
              {n > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-primary-ink">{n}</span>}
            </button>
          )
        })}
      </div>

      {categories.map((cat) => {
        const list = inWorld.filter((e) => e.category === cat)
        const codes = list.map((e) => e.code)
        const all = codes.every((c) => picked.includes(c))
        return (
          <section key={cat} aria-label={cat}>
            <div className="mb-2 flex items-center justify-between gap-3">
              <h2 className="min-w-0 text-sm text-muted"><span className={cn('text-base font-bold', tint(worldOf(concept).tint).text)}>{cat}</span> {categoryTitle(cat)}</h2>
              <button type="button" onClick={() => toggle(codes)} className="min-h-11 shrink-0 text-sm font-medium text-primary hover:underline">{all ? `Clear ${cat}` : `Pick all ${cat}`}</button>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {list.map((e) => {
                const on = picked.includes(e.code)
                const t = tallyOf(rec, [e.code])
                return (
                  <button key={e.code} type="button" aria-pressed={on} onClick={() => toggle([e.code])} className={cn('flex min-h-24 flex-col rounded-2xl border-2 p-3 text-left transition', tileTone(t), on ? 'shadow-md ring-2 ring-primary' : 'opacity-85 hover:opacity-100')}>
                    <span className="flex items-center justify-between text-xs font-bold text-ink">
                      {e.code}
                      {on ? <Check className="size-4 text-primary" aria-hidden /> : <Plus className="size-4 text-muted" aria-hidden />}
                    </span>
                    <span className="line-clamp-3 text-sm font-semibold text-ink">{e.name}</span>
                    <span className="mt-auto pt-1 text-xs text-muted">{t.seen ? `${t.known} of ${t.total} known` : `${t.total} facts`}</span>
                  </button>
                )
              })}
            </div>
          </section>
        )
      })}
      <p className="text-xs text-muted">Red, yellow and green show how many facts you know. A fact counts as known when you got it right the last two times. Your latest answer to each fact counts as Recall in your Brain Model, and every fact you play comes back in <Link to="/flashcards" className="underline">Flashcards</Link> just before you’d forget it. The facts were written for MCAT OS, not copied from your books.</p>

      <div className={cn('z-10 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-surface p-3 shadow-lg', picked.length > 0 && 'sticky bottom-4')}>
        <p className="min-w-0 flex-1 basis-40 text-sm text-ink">
          {picked.length ? <><strong>{picked.length === 1 ? entryByCode(picked[0])?.code : `${picked.length} subtopics`}</strong> · {sum.total} facts{sum.seen > 0 && `, ${sum.known} known`}</> : 'Tap the subtopics you want.'}
          {picked.length > 0 && <button type="button" onClick={() => setChoice([])} className="ml-2 text-muted underline hover:text-ink">Clear</button>}
        </p>
        {sizes}
        <Button className="flex-1 sm:flex-none" disabled={!picked.length} onClick={() => play(factsOf(picked), picked)}>⚡ Start</Button>
      </div>

      {picked.length === 1 && <FactList code={picked[0]} rec={rec} />}
      {asked.length > 0 && themes}
    </div>
  )
}

/** The whole deck, to look over before playing. */
function FactList({ code, rec }: { code: string; rec: RecallRecord }) {
  return (
    <Card>
      <CardHeader title={`Look over ${code} first`} description="Every fact in this deck. ✓ known, ✗ still shaky." />
      <CardBody className="grid gap-5 pt-0 lg:grid-cols-2">
        {FACTS[code].map((s) => (
          <section key={s.title}>
            <h3 className="mb-1 text-sm font-bold text-ink">{s.title}</h3>
            <dl className="divide-y divide-line text-sm">
              {s.facts.map((f) => {
                const st = strengthOf(rec, f)
                return (
                  <div key={f.id} className="grid grid-cols-[1fr_1.2fr_1rem] gap-3 py-1.5">
                    <dt className="font-medium text-ink">{f.front}</dt>
                    <dd className="text-muted">{f.back}</dd>
                    <dd className={st === 'known' ? 'text-tint-5' : 'text-danger'}>{st === 'known' ? <span aria-label="Known">✓</span> : st === 'shaky' ? <span aria-label="Shaky">✗</span> : null}</dd>
                  </div>
                )
              })}
            </dl>
          </section>
        ))}
      </CardBody>
    </Card>
  )
}
