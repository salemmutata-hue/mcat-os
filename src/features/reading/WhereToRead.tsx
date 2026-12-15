import { BookMarked, BookOpen, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { categoryTitle } from '@/data/curriculum'
import type { Resource, ResourceSection } from '@/data/types'
import { canOpenInReader, readerUrl } from '@/features/reader/bookFile'
import { OpenBeside } from '@/features/split/OpenBeside'
import { pageRange } from './sections'

/**
 * Chapters in the user's own read materials that cover the given AAMC
 * categories, with real page ranges. Tags come from the AI and are labelled
 * as such. Tapping a chapter opens the book in the app at its first page.
 */
export function WhereToRead({ codes }: { codes: string[] }) {
  const sectionsQ = useRepoQuery(`sections:codes:${codes.join(',')}`, (r) => (codes.length ? r.listSections({ codes }) : Promise.resolve([])))
  const resourcesQ = useRepoQuery('resources:all', (r) => r.listResources())

  const byResource = new Map<string, ResourceSection[]>()
  for (const s of sectionsQ.data ?? []) byResource.set(s.resource_id, [...(byResource.get(s.resource_id) ?? []), s])
  const resources = (resourcesQ.data ?? []).filter((r) => byResource.has(r.id))

  return (
    <Card>
      <CardHeader title="Where to read" icon={<BookMarked className="size-4" />} description="Chapters in your own materials, tagged by AI. Tap one to open the book at that page." />
      <CardBody className="pt-0">
        {sectionsQ.error && <Alert tone="error">{sectionsQ.error.message}</Alert>}
        {codes.length === 0 ? (
          <p className="text-sm text-muted">Add AAMC content categories to this topic (Edit) to see matching chapters from your materials.</p>
        ) : !sectionsQ.data ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : resources.length === 0 ? (
          <p className="text-sm text-muted">
            None of your read materials are tagged {codes.join(', ')} yet. Use <Link to="/library" className="text-primary hover:underline">Resource Library → Read &amp; tag</Link> to read your PDFs.
          </p>
        ) : (
          <ul className="space-y-4">
            {resources.map((r: Resource) => (
              <li key={r.id}>
                <p className="flex items-center gap-1.5 text-sm font-medium text-ink"><span aria-hidden>📘</span>{r.title}</p>
                <BookSections resource={r} sections={byResource.get(r.id)!} codes={codes} />
              </li>
            ))}
          </ul>
        )}
        {resources.length > 0 && (
          <Link to={`/practice?codes=${encodeURIComponent(codes.join(','))}`} className="mt-3 inline-block text-sm font-medium text-primary hover:underline">
            Practice questions on this topic →
          </Link>
        )}
      </CardBody>
    </Card>
  )
}

const FIRST = 6

/** A book's tagged chapters, the first few shown until you ask for all. */
function BookSections({ resource, sections, codes }: { resource: Resource; sections: ResourceSection[]; codes: string[] }) {
  const [all, setAll] = useState(false)
  const shown = all ? sections : sections.slice(0, FIRST)
  return (
    <>
      <ul className="mt-1 space-y-0.5 text-xs">
        {shown.map((s) => <SectionLink key={s.id} resource={resource} section={s} codes={codes} />)}
      </ul>
      {sections.length > FIRST && (
        <button type="button" className="mt-1 px-1.5 text-xs font-medium text-primary hover:underline" onClick={() => setAll(!all)}>
          {all ? 'Show fewer' : `Show all ${sections.length} sections`}
        </button>
      )}
    </>
  )
}

/**
 * One tagged chapter: opens the book in the reader at its first page (or the
 * original file when the reader can't open it), with a button to open it
 * next to this page.
 */
export function SectionLink({ resource: r, section: s, codes }: { resource: Resource; section: ResourceSection; codes?: string[] }) {
  const shown = codes ? s.category_codes.filter((c) => codes.includes(c)) : s.category_codes
  const body = (
    <>
      <span className="shrink-0 tabular-nums text-muted group-hover:text-primary">p. {pageRange(s)}</span>
      <span className="min-w-0 flex-1 text-ink group-hover:text-primary">{s.heading ?? 'Untitled section'}</span>
      <span className="flex gap-1">{shown.map((c) => <span key={c} title={categoryTitle(c)}><Badge tone="accent">{c}</Badge></span>)}</span>
    </>
  )
  const rowCls = 'group flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2 rounded-md px-1.5 py-1 hover:bg-tint-2-soft'
  if (canOpenInReader(r)) {
    const to = readerUrl(r.id, s.start_page, s.end_page)
    return (
      <li className="flex items-center gap-1">
        <Link to={to} className={rowCls} aria-label={`Open ${r.title} at page ${s.start_page}${s.heading ? `: ${s.heading}` : ''}`}>
          <BookOpen className="size-3.5 shrink-0 self-center text-tint-2" aria-hidden />
          {body}
        </Link>
        <OpenBeside to={to} label={`Open ${r.title} p. ${s.start_page} side by side`} />
      </li>
    )
  }
  if (r.url) {
    return (
      <li className="flex items-center gap-1">
        <a href={r.url} target="_blank" rel="noopener noreferrer" className={rowCls} title="This file can't open in the app's reader, so it opens where it lives. Go to the page yourself.">
          <ExternalLink className="size-3.5 shrink-0 self-center text-muted" aria-hidden />
          {body}
        </a>
      </li>
    )
  }
  return <li className={rowCls}>{body}</li>
}
