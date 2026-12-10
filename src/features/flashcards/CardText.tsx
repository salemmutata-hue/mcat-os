import { ImageOff } from 'lucide-react'
import { useRepoQuery } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { splitCardText } from './cardMedia'
import { MathText } from '@/features/notebooks/MathText'

const stored = (ref: string) => ref.startsWith('storage:')

/** Card text with its pictures and sounds (private files get links that last an hour). */
export function CardText({ text, className }: { text: string; className?: string }) {
  const parts = splitCardText(text)
  const refs = [...new Set(parts.flatMap((p) => (p.kind !== 'text' && stored(p.ref) ? [p.ref] : [])))]
  const urls = useRepoQuery(`card-media:${refs.join('|')}`, (r) => (refs.length ? r.canvasImageUrls(refs) : Promise.resolve(new Map<string, string>())))
  return (
    <div className={cn('whitespace-pre-wrap', className)}>
      {parts.map((p, i) => {
        if (p.kind === 'text') return <span key={i}><MathText text={p.text} /></span>
        const url = stored(p.ref) ? urls.data?.get(p.ref) : null
        if (!stored(p.ref)) {
          return (
            <span key={i} className="my-1 inline-flex items-center gap-1 rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">
              <ImageOff className="size-3" /> {p.kind === 'image' ? 'Picture' : 'Sound'} not imported: {p.ref}
            </span>
          )
        }
        if (!url) return <span key={i} className="my-2 block h-24 w-40 animate-pulse rounded-lg bg-surface-2" aria-label="Loading" />
        return p.kind === 'image'
          ? <img key={i} src={url} alt="" loading="lazy" className="my-2 block max-h-80 max-w-full rounded-lg" />
          : <audio key={i} src={url} controls className="my-2 block w-full max-w-sm" />
      })}
    </div>
  )
}
