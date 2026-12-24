import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useRepoQuery } from '@/data/DataProvider'
import { tint } from '@/features/notebooks/tints'
import { canOpenInReader, readerUrl } from '@/features/reader/bookFile'
import { pageRange } from '@/features/reading/sections'
import { OpenBeside } from '@/features/split/OpenBeside'
import { videosForCodes } from '@/features/videos/videos'
import { cn } from '@/lib/cn'
import { entryByCode } from '@/features/content-map/contentMap'
import { OUTLINES } from '@/features/learn/content/library'
import { categoryOf, isEmpty, seeItFor } from './seeIt'

interface Tile { key: string; to: string; emoji: string; kind: string; title: string; tint: number; beside?: boolean }

/**
 * "See it, fix it": colourful tiles to the Science Lab simulation, look-alike
 * comparison, mnemonic, video and Content Map topic for these AAMC codes.
 * Shows nothing when MCAT OS has nothing for them.
 */
export function SeeItPanel({ codes, title = '👀 See it, then fix it', videos = true, topics = true, books = true, lessons = true }: { codes: string[]; title?: string; videos?: boolean; topics?: boolean; books?: boolean; lessons?: boolean }) {
  const s = seeItFor(codes)
  const q = useRepoQuery('videos', (r) => r.listVideos())
  const cats = [...new Set(codes.map(categoryOf))]
  const vids = videos ? videosForCodes(q.data ?? [], cats).slice(0, 2) : []
  const reads = useBookPages(books ? cats : [])
  const learn = lessons ? OUTLINES.filter((x) => codes.includes(x.code) || codes.includes(categoryOf(x.code))).slice(0, 2) : []
  if (!learn.length && isEmpty(s) && !vids.length && !reads.length) return null
  const tiles: Tile[] = [
    ...learn.map((x) => ({ key: `n${x.code}`, to: `/learn/${x.code}`, emoji: '📖', kind: 'Learn it step by step', title: entryByCode(x.code)?.name ?? x.code, tint: 6 })),
    ...reads,
    ...s.labs.map((m) => ({ key: `l${m.id}`, to: `/lab/${m.id}`, emoji: m.emoji, kind: 'Simulate it', title: m.title, tint: 5 })),
    ...s.confusions.map((p) => ({ key: `c${p.id}`, to: `/confusions/${p.id}`, emoji: p.emoji, kind: 'Tell them apart', title: p.title, tint: 4 })),
    ...vids.map((v) => ({ key: `v${v.id}`, to: `/videos?play=${v.youtube_id}`, emoji: '▶️', kind: 'Watch it', title: v.title, tint: 1 })),
    ...s.mnemonics.map((m) => ({ key: `m${m.category}`, to: `/mnemonics?code=${m.category}`, emoji: '💡', kind: `Remember it · ${m.count} for ${m.category}`, title: m.titles.join(', ') + (m.count > 2 ? '…' : ''), tint: 3 })),
    ...(topics ? s.topics : []).map((t) => ({ key: `t${t.code}`, to: `/content-map/${t.code}`, emoji: '🗺️', kind: `AAMC ${t.code}`, title: t.name, tint: 2 })),
  ]
  return (
    <section aria-label="See it, then fix it" className="rounded-xl border border-line bg-surface-2/50 p-3">
      <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-ink"><Eye className="size-4 text-primary" aria-hidden />{title}</p>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {tiles.map((t) => {
          const c = tint(t.tint - 1)
          return (
            <li key={t.key}>
              <Link to={t.to} className={cn('relative flex h-full items-center gap-2.5 rounded-lg border-l-4 p-2.5 transition-transform hover:-translate-y-0.5', c.soft, c.border, t.beside && 'pr-9')}>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-lg" aria-hidden>{t.emoji}</span>
                <span className="min-w-0">
                  <span className={cn('block text-[11px] font-semibold uppercase tracking-wide', c.ink)}>{t.kind}</span>
                  <span className="line-clamp-2 text-sm font-medium text-ink">{t.title}</span>
                </span>
                {t.beside && <OpenBeside to={t.to} label={`Open ${t.title} side by side`} className="absolute right-1 top-1" />}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** Up to two tagged chapters in your own readable books for these categories, opening at their first page. */
function useBookPages(cats: string[]): Tile[] {
  const key = cats.join(',')
  const q = useRepoQuery(`seeit:books:${key}`, async (r) => {
    if (!cats.length) return []
    const [sections, resources] = await Promise.all([r.listSections({ codes: cats }), r.listResources()])
    const byId = new Map(resources.filter(canOpenInReader).map((x) => [x.id, x]))
    return sections.filter((x) => byId.has(x.resource_id)).map((x) => ({ section: x, book: byId.get(x.resource_id)! }))
  })
  // Prefer one chapter per book so two different books show up.
  const picked: NonNullable<typeof q.data> = []
  for (const x of q.data ?? []) if (!picked.some((p) => p.book.id === x.book.id) && picked.length < 2) picked.push(x)
  for (const x of q.data ?? []) if (picked.length < 2 && !picked.includes(x)) picked.push(x)
  return picked.map(({ section: x, book }) => ({
    key: `b${x.id}`,
    to: readerUrl(book.id, x.start_page, x.end_page),
    emoji: '📖',
    kind: `Read it · p. ${pageRange(x)}`,
    title: `${x.heading ?? 'Tagged section'} · ${book.title}`,
    tint: 6,
    beside: true,
  }))
}
