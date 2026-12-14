import { Lightbulb } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import type { Topic } from '@/data/types'
import { libraryViews } from './mnemonics'

/** A topic's mnemonics: yours linked to it, plus built-in ones for the same AAMC areas. */
export function TopicMnemonics({ topic }: { topic: Topic }) {
  const q = useRepoQuery('mnemonics:topic', (r) => r.listMnemonics())
  const mine = (q.data ?? []).filter((m) => m.topic_id === topic.id)
  const mineKeys = new Set(mine.map((m) => m.library_key).filter(Boolean))
  const related = libraryViews(q.data ?? []).filter((v) => !(v.libraryKey && mineKeys.has(v.libraryKey)) && v.saved?.topic_id !== topic.id && v.codes.some((c) => topic.category_codes.includes(c)))
  const items = [...mine.map((m) => ({ id: m.id, phrase: m.phrase, title: m.title, yours: true })), ...related.slice(0, 6).map((v) => ({ id: v.id, phrase: v.phrase, title: v.title, yours: false }))]
  return (
    <Card>
      <CardHeader
        title="Mnemonics"
        icon={<Lightbulb className="size-4" />}
        action={<Link to={`/mnemonics?new=1&topic=${topic.id}${topic.category_codes[0] ? `&code=${topic.category_codes[0]}` : ''}`} className="text-xs font-medium text-primary hover:underline">Add one</Link>}
      />
      <CardBody className="pt-0 text-sm">
        {q.error && !q.data ? (
          <p className="text-muted">{q.error.message}</p>
        ) : !q.data ? (
          <p className="text-muted">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-muted">No mnemonics for this topic yet.</p>
        ) : (
          <ul className="space-y-1.5">
            {items.map((m) => (
              <li key={m.id} className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold text-ink">{m.phrase}</span>
                <span className="text-xs text-muted">{m.title}{m.yours ? '' : ' · from the library'}</span>
              </li>
            ))}
          </ul>
        )}
        {items.length > 0 && (
          <Link to={`/mnemonics${topic.category_codes[0] ? `?code=${topic.category_codes[0]}` : ''}`} className="mt-2 inline-block text-xs font-medium text-primary hover:underline">Open in Mnemonics</Link>
        )}
      </CardBody>
    </Card>
  )
}
