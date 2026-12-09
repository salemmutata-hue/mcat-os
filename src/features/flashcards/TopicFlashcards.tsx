import { Layers } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { dueQueue } from './schedule'

/** A topic's flashcards: how many, how many are due, and links to study or add more. */
export function TopicFlashcards({ topicId }: { topicId: string }) {
  const q = useRepoQuery('flashcards:topic', (r) => r.listFlashcards())
  const cards = (q.data ?? []).filter((c) => c.topic_id === topicId)
  const due = dueQueue(cards)
  return (
    <Card>
      <CardHeader title="Flashcards" icon={<Layers className="size-4" />} action={<Link to={`/flashcards?topic=${topicId}`} className="text-xs font-medium text-primary hover:underline">{cards.length ? 'Study or add' : 'Add cards'}</Link>} />
      <CardBody className="pt-0 text-sm text-muted">
        {q.error && !q.data ? q.error.message : !q.data ? 'Loading…' : cards.length ? `${cards.length} card${cards.length === 1 ? '' : 's'} for this topic · ${due.queue.length} to study now.` : 'No cards for this topic yet.'}
      </CardBody>
    </Card>
  )
}
