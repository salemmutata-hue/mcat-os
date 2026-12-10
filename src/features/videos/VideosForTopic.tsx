import { MonitorPlay } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { categoryTitle } from '@/data/curriculum'
import { formatDuration } from '@/lib/youtube'
import { videosForCodes } from './videos'

/** Videos in your library that teach this topic's AAMC areas. */
export function VideosForTopic({ codes }: { codes: string[] }) {
  const q = useRepoQuery('videos', (r) => r.listVideos())
  const list = videosForCodes(q.data ?? [], codes)
  if (codes.length === 0) return null
  return (
    <Card>
      <CardHeader title="Videos" icon={<MonitorPlay className="size-4" />} description="From your video library, sorted by AAMC area" action={<Link to="/videos" className="text-xs font-medium text-primary hover:underline">Video library</Link>} />
      <CardBody className="pt-0">
        {q.error ? (
          <Alert tone="error">{q.error.message}</Alert>
        ) : !q.data ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : list.length === 0 ? (
          <p className="text-sm text-muted">No videos for {codes.join(', ')} yet. Add YouTube playlists in the <Link to="/videos" className="text-primary hover:underline">Video library</Link>.</p>
        ) : (
          <ul className="space-y-1.5">
            {list.slice(0, 12).map((v) => (
              <li key={v.id} className="flex flex-wrap items-baseline gap-x-2 text-sm">
                <Link to={`/videos?play=${v.youtube_id}`} className="min-w-0 flex-1 text-ink hover:text-primary hover:underline">{v.watched_at ? '✓ ' : ''}{v.title}</Link>
                <span className="text-xs text-muted tabular-nums">{formatDuration(v.duration_s)}</span>
                {v.category_codes.filter((c) => codes.includes(c)).map((c) => <span key={c} title={categoryTitle(c)}><Badge tone="accent">{c}</Badge></span>)}
              </li>
            ))}
            {list.length > 12 && <li className="text-xs text-muted">and {list.length - 12} more in the Video library</li>}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}
