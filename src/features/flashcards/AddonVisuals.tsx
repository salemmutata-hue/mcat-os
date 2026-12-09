import { cn } from '@/lib/cn'

const COLORS = ['bg-tint-1', 'bg-tint-2', 'bg-tint-3', 'bg-tint-4', 'bg-tint-5', 'bg-tint-6', 'bg-accent', 'bg-primary']

/** Falling confetti, made with CSS only. Hidden when the device asks for reduced motion. */
export function Confetti({ pieces = 80 }: { pieces?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: pieces }, (_, i) => {
        // Spread the pieces evenly with a fixed pattern, so renders are stable.
        const left = (i * 37) % 100
        const delay = ((i * 53) % 100) / 100
        const dur = 2.2 + ((i * 29) % 100) / 60
        const size = 6 + (i % 4) * 2
        return (
          <span
            key={i}
            className={cn('absolute -top-4 block rounded-[2px] [animation:confetti-fall_linear_forwards]', COLORS[i % COLORS.length])}
            style={{ left: `${left}%`, width: size, height: size * 0.5, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}
          />
        )
      })}
    </div>
  )
}

const CAT: Record<1 | 2 | 3 | 4, { face: string; line: string }> = {
  1: { face: '🙀', line: "We'll see that one again soon!" },
  2: { face: '😼', line: 'Tough one, but you got there.' },
  3: { face: '😺', line: 'Nice!' },
  4: { face: '😻', line: 'Too easy!' },
}

/** The study cat's reaction to the last rating. */
export function StudyCat({ rating, streak }: { rating: 1 | 2 | 3 | 4 | null; streak: number }) {
  if (!rating) return null
  const c = CAT[rating]
  return (
    <div role="status" className="fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 shadow-lg">
      <span className="text-3xl motion-safe:animate-bounce" aria-hidden>{c.face}</span>
      <span className="text-sm text-ink">{streak >= 5 && rating > 1 ? `${streak} in a row! ` : ''}{c.line}</span>
    </div>
  )
}
