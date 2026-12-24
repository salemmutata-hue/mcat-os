import { ArrowLeft, ArrowRight, Eye, EyeOff, Image as ImageIcon, List, Printer } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Button, EmptyState, Spinner } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { tint } from '@/features/lab/tints'
import { useLessons } from '@/features/learn/content/library'
import { useLearnRecord } from '@/features/learn/useLearnRecord'
import { worldOf } from '@/features/learn/worlds'
import type { Fact } from '@/features/quick-recall/facts'
import { pickRound, recordAnswer, type RecallQuestion } from '@/features/quick-recall/recall'
import { Round } from '@/features/quick-recall/Round'
import { useRecallRecord } from '@/features/quick-recall/useRecallRecord'
import { cn } from '@/lib/cn'
import { Blank, CoverContext, SheetText } from './Cover'
import { Box, FormulaBox, LessonPart, Mnemonic, TableBox } from './parts'
import { SHEET_CODES, sheetFor, topicSheet, TOPIC_CODES, type Sheet, type TopicSheet } from './sheet'
import { marksFor, MarksContext, missedIn, useMarked } from './weak'
import { Flag, WeakSpots } from './WeakSpots'

/** Cards in one drill of your weak spots. */
const DRILL = 20

/** Box colours, starting with the world's own. */
const PALETTE = [1, 3, 5, 4, 2, 10, 7, 8, 9, 11]
const colorsFrom = (first: number) => [first, ...PALETTE.filter((c) => c !== first)]

/** /sheets/:code — a subtopic's sheet (4E.1) or a whole topic's (4E). */
export function SheetPage() {
  const { code = '' } = useParams()
  const lessons = useLessons(SHEET_CODES.filter((c) => c === code || c.startsWith(`${code}.`)))
  if (lessons.error) return <Alert tone="error">{lessons.error}</Alert>
  if (!lessons.ready) return <Spinner label="Opening the sheet" />
  // A new sheet starts uncovered.
  return <SheetView key={code} code={code} />
}

function SheetView({ code }: { code: string }) {
  const [covered, setCovered] = useState(false)
  const [full, setFull] = useState(true)
  const [pictures, setPictures] = useState(true)
  const sheet = sheetFor(code)
  const topic = topicSheet(code)
  const entry = entryByCode(code)
  const learn = useLearnRecord()
  const off = learn.rec.look === true
  const { rec, loading, error, update, flush } = useRecallRecord(off)
  const [drill, setDrill] = useState<{ n: number; pool: Fact[]; questions: RecallQuestion[] } | null>(null)
  const sheets = useMemo(() => (sheet ? [sheet] : (topic?.parts.flatMap((p) => p.sheet ?? []) ?? [])), [sheet, topic])
  const missed = useMemo(() => missedIn(rec, sheets.map((s) => s.code)), [rec, sheets])
  const marks = useMemo(() => new Set(sheets.flatMap((s) => [...marksFor(s, missed)])), [sheets, missed])

  if (!sheet && !topic)
    return (
      <EmptyState icon={<span className="text-2xl">📄</span>} title={entry ? 'No sheet yet' : 'No such sheet'} action={<Link to="/sheets" className="text-sm font-medium text-primary">All summary sheets</Link>}>
        {entry ? `${entry.code} ${entry.name} gets its sheet when its lessons are built.` : 'That code isn’t in the AAMC outline.'}
      </EmptyState>
    )

  function play(pool: Fact[]) {
    setDrill((d) => ({ n: (d?.n ?? 0) + 1, pool, questions: pickRound(rec, pool, DRILL) }))
    window.scrollTo?.({ top: 0 })
  }

  if (drill)
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <h1 className="font-semibold text-ink">🎯 Weak spots · {code} {sheet?.name ?? topic?.title}</h1>
        {error && <Alert tone="error">{error}</Alert>}
        {off && <Alert tone="info">“Just looking around” is on in Learn, so this round isn’t saved.</Alert>}
        <Round
          key={drill.n}
          questions={drill.questions}
          onAnswer={(f, right) => update((r) => recordAnswer(r, f, right))}
          onDone={() => flush()}
          onQuit={() => {
            flush()
            setDrill(null)
            window.scrollTo?.({ top: 0 })
          }}
          onAgain={() => play(drill.pool)}
          onMissed={play}
          quitLabel="Back to the sheet"
        />
      </div>
    )

  const world = worldOf(topic?.concept ?? entry?.concept ?? 1)
  const T = tint(world.tint)
  const list = sheet ? SHEET_CODES : TOPIC_CODES
  const at = list.indexOf(code)
  const [before, after] = [list[at - 1], list[at + 1]]
  const category = entry?.category

  return (
    <div className="sheet space-y-4">
      <nav className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted print:hidden" aria-label="Sheets">
        <Link to="/sheets" className="inline-flex items-center gap-1 hover:text-ink"><ArrowLeft className="size-4" /> All sheets</Link>
        {category && <Link to={`/sheets/${category}`} className="hover:text-ink">Whole topic: {category}</Link>}
        <Link to={sheet ? `/learn/${code}` : `/learn/concept/${world.concept}`} className="hover:text-ink">Lessons</Link>
      </nav>

      <header className={cn('rounded-3xl p-5 sm:p-6', T.soft)}>
        <p className={cn('text-sm font-bold', T.text)}>{world.emoji} {sheet ? 'Subtopic sheet' : 'Topic sheet'} · {code}</p>
        <h1 className="mt-1 font-serif text-2xl font-semibold text-ink sm:text-3xl">{sheet?.name ?? topic?.title}</h1>
        {sheet && <p className="mt-1 max-w-3xl text-sm text-ink">{sheet.hook}</p>}
        <div className="mt-4 flex flex-wrap gap-2 print:hidden">
          <Button size="sm" variant={covered ? 'primary' : 'secondary'} aria-pressed={covered} onClick={() => setCovered(!covered)}>
            {covered ? <Eye className="size-4" /> : <EyeOff className="size-4" />} {covered ? 'Show everything' : 'Cover the answers'}
          </Button>
          {sheet && (
            <>
              <Button size="sm" variant="secondary" aria-pressed={!full} onClick={() => setFull(!full)}><List className="size-4" /> {full ? 'Short version' : 'Full version'}</Button>
              <Button size="sm" variant="secondary" aria-pressed={!pictures} onClick={() => setPictures(!pictures)}><ImageIcon className="size-4" /> {pictures ? 'Hide pictures' : 'Show pictures'}</Button>
            </>
          )}
          <Button size="sm" variant="secondary" onClick={() => window.print()}><Printer className="size-4" /> Print or save as PDF</Button>
        </div>
        {covered && <p className="mt-2 text-sm text-ink print:hidden" role="status">Say each covered part out loud first, then tap it to check.</p>}
      </header>

      <CoverContext.Provider value={covered}>
        <div key={String(covered)} className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          {!loading && sheets.length > 0 && (
            <WeakSpots missed={missed} marked={marks.size > 0} played={sheets.some((s) => rec.facts[s.code])} codes={sheets.map((s) => s.code)} onDrill={() => play(missed.map((m) => m.fact))} />
          )}
          <MarksContext.Provider value={marks}>
            {sheet ? <SubtopicBody sheet={sheet} first={world.tint} full={full} pictures={pictures} /> : <TopicBody topic={topic!} first={world.tint} />}
          </MarksContext.Provider>
        </div>
      </CoverContext.Provider>

      <nav className="flex justify-between gap-4 text-sm font-medium text-primary print:hidden" aria-label="Next and previous sheet">
        {before ? <Link to={`/sheets/${before}`} className="inline-flex items-center gap-1 hover:underline"><ArrowLeft className="size-4" /> {before}</Link> : <span />}
        {after && <Link to={`/sheets/${after}`} className="inline-flex items-center gap-1 hover:underline">{after} <ArrowRight className="size-4" /></Link>}
      </nav>
    </div>
  )
}

/** Boxes flow in two columns on wide screens and on paper. */
const Columns = ({ children }: { children: ReactNode }) => <div className="gap-4 @4xl:columns-2 print:columns-2">{children}</div>

function SubtopicBody({ sheet, first, full, pictures }: { sheet: Sheet; first: number; full: boolean; pictures: boolean }) {
  const marked = useMarked()
  const colors = colorsFrom(first)
  const c = (i: number) => colors[i % colors.length]
  return (
    <Columns>
      <Box title="The big picture" emoji="🗺️" color={first}>
        <ul className="space-y-2">
          {sheet.branches.map((b) => (
            <li key={b.label} className={cn('break-inside-avoid', marked([b.label, b.note]))}>
              <Flag line={[b.label, b.note]} /><strong>{b.label}</strong>{b.note && <>: <Blank><SheetText text={b.note} /></Blank></>}
              {b.kids.length > 0 && (
                <ul className="mt-0.5 space-y-0.5 border-l-2 border-line pl-3">
                  {b.kids.map((k) => <li key={k.label} className={cn(marked([k.label, k.note]))}><Flag line={[k.label, k.note]} /><span className="font-medium"><SheetText text={k.label} /></span>{k.note && <span className="text-muted">: <Blank><SheetText text={k.note} /></Blank></span>}</li>)}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </Box>
      {sheet.tables.map((t, i) => <TableBox key={t.title} table={t} color={c(i + 1)} />)}
      {sheet.formulas.length > 0 && <FormulaBox formulas={sheet.formulas} color={9} />}
      {sheet.traps.length > 0 && (
        <Box title="Common traps" emoji="🪤" color={7}>
          <ul className="list-disc space-y-1 pl-4">{sheet.traps.map((t) => <li key={t} className={cn(marked([t]))}><Flag line={[t]} /><SheetText text={t} cloze /></li>)}</ul>
        </Box>
      )}
      {sheet.boxes.map((b, i) => (
        <LessonPart key={b.id} box={b} color={c(i)} full={full} pictures={pictures} aside={<Link to={`/learn/lesson/${b.id}`} className="shrink-0 text-xs font-semibold underline underline-offset-2 print:hidden" aria-label={`Open the lesson ${b.title}`}>Lesson</Link>} />
      ))}
    </Columns>
  )
}

function TopicBody({ topic, first }: { topic: TopicSheet; first: number }) {
  const marked = useMarked()
  const colors = colorsFrom(first)
  const c = (i: number) => colors[i % colors.length]
  const built = topic.parts.filter((p) => p.sheet)
  const missing = topic.parts.filter((p) => !p.sheet)
  const formulas = built.flatMap((p) => p.sheet!.formulas).filter((f, i, all) => all.findIndex((g) => g.tex === f.tex) === i)
  if (!built.length)
    return (
      <EmptyState icon={<span className="text-2xl">🚧</span>} title="No sheet yet">
        {topic.code} gets its sheet when its lessons are built.
      </EmptyState>
    )
  return (
    <>
      <Columns>
        {built.map((p, i) => (
          <Box key={p.code} title={`${p.code} ${p.name}`} emoji="📄" color={c(i)} aside={<Link to={`/sheets/${p.code}`} className="shrink-0 text-xs font-semibold underline underline-offset-2 print:hidden" aria-label={`Open the sheet ${p.code}`}>Full sheet</Link>}>
            <ul className="space-y-1.5">
              {p.sheet!.branches.map((b) => (
                <li key={b.label} className={cn('break-inside-avoid', marked([b.label, b.note]))}>
                  <Flag line={[b.label, b.note]} /><strong>{b.label}</strong>{b.note && <>: <Blank><SheetText text={b.note} /></Blank></>}
                  {b.kids.length > 0 && <span className="block text-muted">{b.kids.map((k, j) => <span key={k.label}>{j > 0 && ' · '}<SheetText text={k.label} /></span>)}</span>}
                </li>
              ))}
            </ul>
          </Box>
        ))}
        {topic.tables.map((t, i) => <TableBox key={t.title} table={t} color={c(built.length + i)} />)}
        {formulas.length > 0 && <FormulaBox formulas={formulas} color={9} />}
        <Box title="Every mnemonic" emoji="🧠" color={2}>
          {built.flatMap((p) => p.sheet!.boxes.flatMap((b) => b.mnemonics.map((m, i) => <Mnemonic key={`${b.id}-${i}`} m={m} color={2} />)))}
        </Box>
      </Columns>
      {missing.length > 0 && <p className="text-sm text-muted">Not on this sheet yet, because their lessons aren’t built: {missing.map((p) => `${p.code} ${p.name}`).join(', ')}.</p>}
    </>
  )
}
