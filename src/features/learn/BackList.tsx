import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { lessonInfo } from './content/library'

/** Lessons a checkpoint sent you back to. */
export function BackList({ ids }: { ids: string[] }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2">
      {ids.flatMap((id) => lessonInfo(id) ?? []).map(({ sub, lesson }) => (
        <li key={lesson.id}>
          <Link to={`/learn/lesson/${lesson.id}`} className="flex h-full items-center gap-3 rounded-2xl bg-tint-6-soft p-3 transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="text-2xl" aria-hidden>{lesson.emoji}</span>
            <span className="min-w-0 flex-1"><span className="block text-xs font-bold text-muted">{sub.code}</span><span className="block text-sm font-semibold text-ink">{lesson.title}</span></span>
            <ArrowRight className="size-4 shrink-0 text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
