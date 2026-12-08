import { BookMarked } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { categoryTitle } from '@/data/curriculum'
import type { Resource, ResourceSection } from '@/data/types'

/**
 * Chapters in the user's own read materials that cover the given AAMC
 * categories, with real page ranges. Tags come from the AI and are labelled
 * as such.
 */
export function WhereToRead({ codes }: { codes: string[] }) {
  const sectionsQ = useRepoQuery(`sections:codes:${codes.join(',')}`, (r) => (codes.length ? r.listSections({ codes }) : Promise.resolve([])))
  const resourcesQ = useRepoQuery('resources:all', (r) => r.listResources())

  const byResource = new Map<string, ResourceSection[]>()
  for (const s of sectionsQ.data ?? []) byResource.set(s.resource_id, [...(byResource.get(s.resource_id) ?? []), s])
  const resources = (resourcesQ.data ?? []).filter((r) => byResource.has(r.id))

  return (
    <Card>
      <CardHeader title="Where to read" icon={<BookMarked className="size-4" />} description="Chapters in your own materials, tagged by AI" />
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
          <ul className="space-y-3">
            {resources.map((r: Resource) => (
              <li key={r.id}>
                <p className="text-sm font-medium text-ink">{r.title}</p>
                <ul className="mt-1 space-y-0.5 text-xs">
                  {byResource.get(r.id)!.map((s) => (
                    <li key={s.id} className="flex flex-wrap items-baseline gap-x-2">
                      <span className="tabular-nums text-muted">p. {s.start_page === s.end_page ? s.start_page : `${s.start_page}–${s.end_page}`}</span>
                      <span className="min-w-0 flex-1 text-ink">{s.heading ?? 'Untitled section'}</span>
                      {s.category_codes.filter((c) => codes.includes(c)).map((c) => <span key={c} title={categoryTitle(c)}><Badge tone="accent">{c}</Badge></span>)}
                    </li>
                  ))}
                </ul>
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
