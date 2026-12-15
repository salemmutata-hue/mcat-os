import { Link } from 'react-router-dom'
import { Alert, PageHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { tint } from '@/features/notebooks/tints'
import { canOpenInReader, readerUrl } from '@/features/reader/bookFile'
import { cn } from '@/lib/cn'
import { BESIDE_PLACES, isEmbedded } from './split'

/** "What should go on this side?" Big colourful choices, plus the books you opened last. */
export function BesidePage() {
  const q = useRepoQuery('resources:all', (r) => r.listResources())
  const books = (q.data ?? [])
    .filter((r) => canOpenInReader(r) && r.last_opened_at)
    .sort((a, b) => (b.last_opened_at ?? '').localeCompare(a.last_opened_at ?? ''))
    .slice(0, 6)
  const embedded = isEmbedded()
  return (
    <>
      <PageHeader title="What goes on this side?" description="Pick a place. You can move around inside this side like the full app, and change it any time from the menu above it." />
      {q.error && <Alert tone="error" className="mb-4">Couldn't load your books: {q.error.message}</Alert>}
      <ul className="grid grid-cols-2 gap-3 @lg:grid-cols-3 @3xl:grid-cols-4">
        {BESIDE_PLACES.map((p) => {
          const c = tint(p.tint - 1)
          return (
            <li key={p.to}>
              <Link to={p.to} className={cn('flex h-full flex-col items-start gap-2 rounded-xl border-l-4 p-3 transition-transform hover:-translate-y-0.5', c.soft, c.border)}>
                <span className="grid size-10 place-items-center rounded-full bg-surface text-xl" aria-hidden>{p.emoji}</span>
                <span className="text-sm font-semibold text-ink">{p.label}</span>
              </Link>
            </li>
          )
        })}
      </ul>

      {books.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-sm font-semibold text-ink">📖 Books you opened last</h2>
          <ul className="space-y-2">
            {books.map((b) => (
              <li key={b.id}>
                <Link to={readerUrl(b.id)} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2.5 text-sm text-ink hover:border-primary hover:text-primary">
                  <span className="grid size-8 shrink-0 place-items-center rounded-md bg-tint-2-soft" aria-hidden>📘</span>
                  <span className="min-w-0 flex-1 truncate font-medium">{b.title}</span>
                  <span className="shrink-0 text-xs text-muted">opens where you stopped</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!embedded && (
        <p className="mt-6 text-xs text-muted">
          Tip: tap <strong>Side by side</strong> at the top of any page to put this next to it. On an iPad you can also hold a link and choose “Open in New Window” to use Safari's own Split View.
        </p>
      )}
    </>
  )
}
