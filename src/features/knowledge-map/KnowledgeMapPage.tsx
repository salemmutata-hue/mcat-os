import { ArrowRight, Network, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Card, CardBody, CardHeader, PageHeader, Spinner } from '@/components/ui'
import { categoryTitle, CONTENT_CATEGORIES, type SectionId } from '@/data/curriculum'
import { useRepoQuery } from '@/data/DataProvider'
import { analyse, pct } from '@/features/analytics/analysis'
import { cn } from '@/lib/cn'
import { orderAreas } from '@/features/planner/schedule'
import { areaInfo, type AreaInfo, type AreaStatus, layoutSection, leadsTo, prereqsOf, rootCauses, shoreUp } from './map'

const STATUS: Record<AreaStatus, { label: string; emoji: string; box: string; chip: string }> = {
  'learned-strong': { label: 'Learned and strong', emoji: '🌟', box: 'fill-tint-5-soft stroke-tint-5', chip: 'bg-tint-5-soft text-tint-5' },
  strong: { label: 'Strong in questions', emoji: '✅', box: 'fill-tint-5-soft stroke-tint-5', chip: 'bg-tint-5-soft text-tint-5' },
  learned: { label: 'Checked off as learned', emoji: '📗', box: 'fill-tint-1-soft stroke-tint-1', chip: 'bg-tint-1-soft text-tint-1' },
  weak: { label: 'Weak: missing 40%+', emoji: '⚠️', box: 'fill-danger-soft stroke-danger', chip: 'bg-danger-soft text-danger' },
  started: { label: 'Started', emoji: '🌱', box: 'fill-tint-6-soft stroke-tint-6', chip: 'bg-tint-6-soft text-tint-6' },
  new: { label: 'Not started', emoji: '⚪', box: 'fill-surface-2 stroke-line', chip: 'bg-surface-2 text-muted' },
}

const SECTIONS: { id: SectionId; title: string }[] = [
  { id: 'bb', title: 'Bio/Biochem' },
  { id: 'cp', title: 'Chem/Phys' },
  { id: 'ps', title: 'Psych/Soc' },
]

const W = 150
const H = 54
const GX = 48
const GY = 14

/** Knowledge Map: the AAMC areas, how they build on each other, and where you stand in each. */
export function KnowledgeMapPage() {
  const q = useRepoQuery('knowledge-map', async (r) => {
    const [answered, topics] = await Promise.all([r.listAnsweredPracticeQuestions(), r.listTopics()])
    return { answered, topics }
  })
  const [picked, setPicked] = useState<string | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // On a phone the details sit under the map: bring them into view.
    if (picked && typeof window.matchMedia === 'function' && !window.matchMedia('(min-width: 1024px)').matches) panel.current?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [picked])
  if (q.loading && !q.data) return <Spinner label="Drawing your map" />
  if (q.error && !q.data) return <Alert tone="error" title="Couldn't load your map">{q.error.message}</Alert>
  const a = analyse(q.data!.answered)
  const groups = [...a.areas, ...a.fewAreas]
  const info = new Map(CONTENT_CATEGORIES.map((c) => [c.code, areaInfo(c.code, groups, q.data!.topics)]))
  const roots = rootCauses(info)
  const road = orderAreas(CONTENT_CATEGORIES.map((c) => c.code), 'roadmap')
  const counts = Object.fromEntries((Object.keys(STATUS) as AreaStatus[]).map((s) => [s, [...info.values()].filter((i) => i.status === s).length]))

  return (
    <>
      <PageHeader
        title="Knowledge Map"
        description="Every AAMC content area, arrows from what to learn first to what builds on it, coloured by where you stand from your own answers and checked-off topics. Tap an area for details."
      />

      <ul className="mb-4 flex flex-wrap gap-2 text-xs" aria-label="Legend">
        {(Object.keys(STATUS) as AreaStatus[]).map((s) => (
          <li key={s} className={cn('rounded-full px-2.5 py-1 font-medium', STATUS[s].chip)}>
            <span aria-hidden>{STATUS[s].emoji}</span> {STATUS[s].label} · {counts[s]}
          </li>
        ))}
      </ul>

      <Card className="mb-4">
        <CardHeader
          title="Your road map"
          description="The order to review content in: groundwork first within each section, sections mixed. The review schedule builder and the AI Study Coach use this order. Areas you've learned are skipped."
          action={<Link to="/planner/review-schedule" className="text-xs font-medium text-primary hover:underline">Build or update my plan</Link>}
        />
        <CardBody className="pt-0">
          <ol className="flex flex-wrap gap-1.5" aria-label="Road map">
            {road.map((c, i) => {
              const st = STATUS[info.get(c)!.status]
              const done = info.get(c)!.status === 'learned' || info.get(c)!.status === 'learned-strong'
              return (
                <li key={c}>
                  <button onClick={() => setPicked(c)} title={categoryTitle(c)} className={cn('rounded-full px-2.5 py-1 text-xs font-medium', st.chip, done && 'line-through opacity-60')}>
                    <span className="mr-1 opacity-70">{i + 1}.</span>{c}
                  </button>
                </li>
              )
            })}
          </ol>
        </CardBody>
      </Card>

      {roots.length > 0 && (
        <Card className="mb-4">
          <CardHeader title="Shore these up first" description="Weak areas whose groundwork is also weak or not yet reviewed. Fixing the groundwork often lifts both." />
          <CardBody className="space-y-2 pt-0">
            {roots.map((r) => (
              <p key={r.area} className="text-sm text-ink">
                <button className="font-semibold text-danger hover:underline" onClick={() => setPicked(r.area)}>{r.area}</button> {categoryTitle(r.area)} builds on{' '}
                {r.first.map((p, i) => (
                  <span key={p}>
                    {i > 0 && ', '}
                    <button className="font-semibold text-primary hover:underline" onClick={() => setPicked(p)}>{p}</button>
                  </span>
                ))}
                : review {r.first.length === 1 ? 'it' : 'them'} first.
              </p>
            ))}
          </CardBody>
        </Card>
      )}

      <div className="grid gap-4 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
        <div className="min-w-0 space-y-4">
          {SECTIONS.map((s) => (
            <SectionMap key={s.id} section={s} info={info} picked={picked} onPick={setPicked} />
          ))}
          <p className="text-xs text-muted">The arrows follow the usual teaching order in MCAT prep books (general guidance, not an official AAMC list). Links to other sections are listed when you tap an area.</p>
        </div>
        <div ref={panel} className="scroll-mt-4 @3xl:sticky @3xl:top-4 @3xl:self-start">
          {picked ? <AreaPanel info={info} code={picked} onPick={setPicked} onClose={() => setPicked(null)} /> : (
            <Card>
              <CardBody className="pt-5 text-sm text-muted">Tap an area to see your numbers, what to learn first and what it leads to.</CardBody>
            </Card>
          )}
        </div>
      </div>
    </>
  )
}

function SectionMap({ section, info, picked, onPick }: { section: { id: SectionId; title: string }; info: Map<string, AreaInfo>; picked: string | null; onPick: (c: string) => void }) {
  const { nodes, cols, rows } = layoutSection(section.id)
  const at = new Map(nodes.map((n) => [n.code, n]))
  const x = (c: number) => c * (W + GX) + 4
  const y = (r: number) => r * (H + GY) + 4
  const width = cols * (W + GX) - GX + 8
  const height = rows * (H + GY) - GY + 8
  const edges = nodes.flatMap((n) => prereqsOf(n.code).filter((p) => at.has(p)).map((p) => [at.get(p)!, n] as const))
  return (
    <Card>
      <CardHeader title={section.title} icon={<Network className="size-4" />} />
      <CardBody className="overflow-x-auto pt-0">
        <svg width="100%" viewBox={`0 0 ${width} ${height}`} role="group" aria-label={`${section.title} map`} className="h-auto max-w-none" style={{ minWidth: Math.round(width * 0.6) }}>
          {edges.map(([from, to]) => {
            const x1 = x(from.col) + W
            const y1 = y(from.row) + H / 2
            const x2 = x(to.col)
            const y2 = y(to.row) + H / 2
            const hot = picked === from.code || picked === to.code
            return <path key={`${from.code}-${to.code}`} d={`M${x1},${y1} C${x1 + GX / 2},${y1} ${x2 - GX / 2},${y2} ${x2 - 4},${y2}`} className={cn('fill-none', hot ? 'stroke-primary' : 'stroke-line')} strokeWidth={hot ? 2.5 : 1.5} markerEnd="url(#km-arrow)" />
          })}
          <defs>
            <marker id="km-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M0,0 L8,4 L0,8 z" className="fill-muted" />
            </marker>
          </defs>
          {nodes.map((n) => {
            const i = info.get(n.code)!
            const st = STATUS[i.status]
            const title = categoryTitle(n.code)
            return (
              <g key={n.code} transform={`translate(${x(n.col)},${y(n.row)})`} role="button" tabIndex={0} aria-label={`${n.code} ${title}: ${st.label}`} aria-pressed={picked === n.code}
                onClick={() => onPick(n.code)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onPick(n.code)} className="cursor-pointer outline-none">
                <rect width={W} height={H} rx={12} className={st.box} strokeWidth={picked === n.code ? 3 : 1.5} />
                <text x={10} y={20} className="fill-ink text-[13px] font-semibold">{st.emoji} {n.code}</text>
                <text x={10} y={38} className="fill-muted text-[10.5px]">{title.length > 24 ? `${title.slice(0, 23)}…` : title}</text>
              </g>
            )
          })}
        </svg>
      </CardBody>
    </Card>
  )
}

function AreaPanel({ info, code, onPick, onClose }: { info: Map<string, AreaInfo>; code: string; onPick: (c: string) => void; onClose: () => void }) {
  const i = info.get(code)!
  const st = STATUS[i.status]
  const first = shoreUp(code, info)
  const Chip = ({ c }: { c: string }) => {
    const s = STATUS[info.get(c)?.status ?? 'new']
    return <button onClick={() => onPick(c)} className={cn('rounded-full px-2.5 py-1 text-xs font-medium', s.chip)} title={categoryTitle(c)}><span aria-hidden>{s.emoji}</span> {c}</button>
  }
  return (
    <Card>
      <CardHeader title={`${code} ${categoryTitle(code)}`} action={<button onClick={onClose} aria-label="Close" className="text-muted hover:text-ink"><X className="size-4" /></button>} />
      <CardBody className="space-y-3 pt-0 text-sm">
        <p className={cn('inline-block rounded-full px-2.5 py-1 text-xs font-medium', st.chip)}><span aria-hidden>{st.emoji}</span> {st.label}</p>
        <p className="text-ink">
          {i.answers ? `Answered ${i.answers.n}, missed ${i.answers.missed} (${pct(i.answers.missed / i.answers.n)}).${i.answers.n < 5 ? ' Too few answers to judge yet.' : ''}` : 'No answers in this area yet.'}
          <br />
          {i.topics.total ? `${i.topics.learned} of ${i.topics.total} topics checked off as learned.` : 'No topics for this area yet.'}
        </p>
        {i.status === 'weak' && first.length > 0 && (
          <Alert tone="warning">Review {first.join(', ')} first: this area builds on {first.length === 1 ? 'it' : 'them'}, and you haven’t got {first.length === 1 ? 'it' : 'them'} down yet.</Alert>
        )}
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Learn first</p>
          <div className="flex flex-wrap gap-1.5">{prereqsOf(code).length ? prereqsOf(code).map((c) => <Chip key={c} c={c} />) : <span className="text-muted">Nothing: a starting point.</span>}</div>
        </div>
        <div>
          <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted">Leads to</p>
          <div className="flex flex-wrap gap-1.5">{leadsTo(code).length ? leadsTo(code).map((c) => <Chip key={c} c={c} />) : <span className="text-muted">Nothing else builds on it here.</span>}</div>
        </div>
        <div className="flex flex-col gap-1.5 border-t border-line pt-3">
          <Link to="/subjects" className="inline-flex items-center gap-1 text-primary hover:underline">Topics and your material <ArrowRight className="size-3.5" aria-hidden /></Link>
          <Link to="/tutor" className="inline-flex items-center gap-1 text-primary hover:underline">Ask the AI Tutor <ArrowRight className="size-3.5" aria-hidden /></Link>
          <Link to="/practice" className="inline-flex items-center gap-1 text-primary hover:underline">Practise questions <ArrowRight className="size-3.5" aria-hidden /></Link>
        </div>
      </CardBody>
    </Card>
  )
}
