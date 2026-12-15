import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useRepoQuery } from '@/data/DataProvider'
import { tint } from '@/features/notebooks/tints'
import { videosForCodes } from '@/features/videos/videos'
import { cn } from '@/lib/cn'
import { categoryOf, isEmpty, seeItFor } from './seeIt'

interface Tile { key: string; to: string; emoji: string; kind: string; title: string; tint: number }

/**
 * "See it, fix it": colourful tiles to the Science Lab simulation, look-alike
 * comparison, mnemonic, video and Content Map topic for these AAMC codes.
 * Shows nothing when MCAT OS has nothing for them.
 */
export function SeeItPanel({ codes, title = '👀 See it, then fix it', videos = true, topics = true }: { codes: string[]; title?: string; videos?: boolean; topics?: boolean }) {
  const s = seeItFor(codes)
  const q = useRepoQuery('videos', (r) => r.listVideos())
  const vids = videos ? videosForCodes(q.data ?? [], [...new Set(codes.map(categoryOf))]).slice(0, 2) : []
  if (isEmpty(s) && !vids.length) return null
  const tiles: Tile[] = [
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
              <Link to={t.to} className={cn('flex h-full items-center gap-2.5 rounded-lg border-l-4 p-2.5 transition-transform hover:-translate-y-0.5', c.soft, c.border)}>
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-surface text-lg" aria-hidden>{t.emoji}</span>
                <span className="min-w-0">
                  <span className={cn('block text-[11px] font-semibold uppercase tracking-wide', c.ink)}>{t.kind}</span>
                  <span className="line-clamp-2 text-sm font-medium text-ink">{t.title}</span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
