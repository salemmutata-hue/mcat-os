import { storyParts } from '@/features/flashcards/psychSocStories'
import { cn } from '@/lib/cn'

/** A Psych/Soc story; once revealed, the part that gives the concept away is highlighted. */
export function Story({ story, reveal, className }: { story: string; reveal: boolean; className?: string }) {
  return (
    <p className={cn('leading-relaxed text-ink', className)}>
      {storyParts(story).map((p, i) =>
        p.giveaway && reveal ? (
          <mark key={i} className="rounded bg-accent-soft px-0.5 font-medium text-ink" title="The giveaway">
            {p.text}
          </mark>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </p>
  )
}
