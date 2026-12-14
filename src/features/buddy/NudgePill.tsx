import { MessageCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useRepoQuery } from '@/data/DataProvider'

/** Top bar: how many unread nudges your study buddies sent. Hidden when there are none. */
export function NudgePill() {
  const q = useRepoQuery('buddy-messages', (r) => r.listBuddyMessages())
  const unread = (q.data ?? []).filter((m) => !m.read_at).length
  if (!unread) return null
  return (
    <Link
      to="/settings#buddy"
      className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent/15 px-2.5 py-1 text-xs font-semibold text-accent hover:bg-accent/25"
      aria-label={`${unread} new ${unread === 1 ? 'nudge' : 'nudges'} from your study buddy`}
    >
      <MessageCircle className="size-3.5" /> {unread}
    </Link>
  )
}
