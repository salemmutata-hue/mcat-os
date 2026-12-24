import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, PageHeader, Spinner } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { tint } from '@/features/lab/tints'
import { subtopicState } from '@/features/learn/progress'
import { outlineOf, OUTLINES, useLessons } from '@/features/learn/content/library'
import { useLearnRecord } from '@/features/learn/useLearnRecord'
import { worldOf } from '@/features/learn/worlds'
import { useRecallRecord } from '@/features/quick-recall/useRecallRecord'
import { cn } from '@/lib/cn'
import { searchSheets, SHEET_CODES, topicSheet, TOPIC_CODES } from './sheet'
import { missedIn } from './weak'

/** /sheets — every summary sheet: one per topic and one per subtopic, in study order. */
export function SheetsPage() {
  const [query, setQuery] = useState('')
  const { rec, error } = useLearnRecord()
  // Searching reads every sheet, so their lessons load with the first letters.
  const lessons = useLessons(query.trim() ? SHEET_CODES : [])
  const hits = useMemo(() => (lessons.ready ? searchSheets(query) : []), [query, lessons.ready])
  const topics = useMemo(() => TOPIC_CODES.map((c) => topicSheet(c)!), [])
  const recall = useRecallRecord(true) // Only read here.
  const weak = useMemo(() => {
    const n = new Map<string, number>()
    for (const { fact } of missedIn(recall.rec, OUTLINES.map((s) => s.code))) n.set(fact.code, (n.get(fact.code) ?? 0) + 1)
    return n
  }, [recall.rec])
  const studied = OUTLINES.filter((s) => subtopicState(rec, s) !== 'new')

  return (
    <div className="space-y-6">
      <PageHeader title="📄 Summary Sheets" description="One sheet per topic and one per subtopic, made from your lessons. Look something up, cover the answers to test yourself, or print it." />
      {error && <Alert tone="error">{error}</Alert>}
      {recall.error && <Alert tone="error">{recall.error}</Alert>}
      <label className="relative block max-w-xl">
        <span className="sr-only">Search the sheets</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" aria-hidden />
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search every sheet, for example half-life" className="h-11 w-full rounded-xl border border-line bg-surface pr-3 pl-9 text-base text-ink" />
      </label>

      {lessons.error ? <Alert tone="error">{lessons.error}</Alert> : query.trim() && !lessons.ready ? <Spinner label="Opening every sheet" /> : query.trim() ? (
        <section aria-label="Search results">
          <p className="mb-2 text-sm text-muted" role="status">{hits.length ? `${hits.length} sheet${hits.length === 1 ? '' : 's'}` : 'Nothing on the sheets matches. Try a shorter word.'}</p>
          <ul className="space-y-2">
            {hits.map((h) => (
              <li key={h.code}>
                <Link to={`/sheets/${h.code}`} className="block rounded-2xl border border-line bg-surface p-3 hover:shadow-md">
                  <span className="font-semibold text-ink">{h.code} {h.name}</span>
                  <span className="block text-sm text-muted">{h.line}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <>
          {weak.size > 0 && (
            <section aria-labelledby="weak" className="rounded-3xl bg-danger-soft p-4">
              <h2 id="weak" className="font-semibold text-ink">🎯 Sheets with facts you missed in Quick Recall</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {[...weak].sort((a, b) => b[1] - a[1]).map(([c, n]) => <li key={c}><Link to={`/sheets/${c}`} className="block rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:shadow-md">{c} {entryByCode(c)?.name} <span className="text-danger">· {n} missed</span></Link></li>)}
              </ul>
            </section>
          )}
          {studied.length > 0 && (
            <section aria-labelledby="studied" className="rounded-3xl bg-tint-8-soft p-4">
              <h2 id="studied" className="font-semibold text-ink">🔁 Review what you’ve started or finished</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {studied.map((s) => <li key={s.code}><Link to={`/sheets/${s.code}`} className="block rounded-full bg-surface px-3 py-1.5 text-sm font-medium text-ink hover:shadow-md">{s.code} {entryByCode(s.code)?.name}</Link></li>)}
              </ul>
            </section>
          )}
          <ul className="grid items-start gap-4 md:grid-cols-2">
            {topics.map((t) => {
              const world = worldOf(t.concept)
              const T = tint(world.tint)
              const built = t.parts.filter((p) => outlineOf(p.code))
              const waiting = t.parts.length - built.length
              return (
                <li key={t.code} className={cn('rounded-3xl p-4', T.soft)}>
                  <Link to={`/sheets/${t.code}`} className="group flex items-start gap-3">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface text-2xl" aria-hidden>{world.emoji}</span>
                    <span className="min-w-0">
                      <span className={cn('text-xs font-bold', T.text)}>Topic sheet · {t.code}</span>
                      <span className="block font-semibold text-ink group-hover:underline">{t.title}</span>
                    </span>
                  </Link>
                  <ul className="mt-3 space-y-1">
                    {built.map((p) => <li key={p.code}><Link to={`/sheets/${p.code}`} className="flex gap-2 rounded-xl bg-surface px-3 py-2 text-sm text-ink hover:shadow-md"><span className={cn('shrink-0 font-bold', T.text)}>{p.code}</span><span className="min-w-0">{p.name}</span></Link></li>)}
                  </ul>
                  {waiting > 0 && <p className="mt-2 text-xs text-muted">{waiting} more when {waiting === 1 ? 'its lessons are' : 'their lessons are'} built.</p>}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </div>
  )
}
