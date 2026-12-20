import { ArrowRight, Eye, ScanSearch, Shuffle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, CardBody, CardHeader } from '@/components/ui'
import { spotItems } from './spot'
import { Story } from './Story'

/**
 * Everyday stories for a Psych/Soc area on topic pages: read one, guess,
 * reveal the concept, or jump into a Spot the Concept round for the area.
 * Renders nothing for areas without stories (the science sections).
 */
export function SpotStoriesCard({ codes }: { codes: string[] }) {
  const items = spotItems(codes.filter((c) => /^(6|7|8|9|10)[A-Z]$/.test(c)))
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(false)
  if (!items.length) return null
  const it = items[i % items.length]
  const area = [...new Set(items.map((x) => x.code))]

  return (
    <Card>
      <CardHeader
        icon={<ScanSearch className="h-4 w-4" />}
        title="🧍 Everyday examples"
        description="On the MCAT, Psych/Soc questions are short stories about someone. Can you spot the concept?"
      />
      <CardBody className="space-y-3 pt-0">
        <div className="rounded-xl bg-surface-2 p-4">
          <Story story={it.term.story} reveal={shown} />
        </div>
        {shown ? (
          <p className="text-sm">
            <span className="font-semibold text-ink">{it.term.term}</span> <span className="text-muted">· {it.term.definition}</span>
          </p>
        ) : null}
        <div className="flex flex-wrap gap-2">
          {!shown && (
            <Button size="sm" onClick={() => setShown(true)}>
              <Eye className="h-4 w-4" /> Show the concept
            </Button>
          )}
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              setI(i + 1)
              setShown(false)
            }}
          >
            <Shuffle className="h-4 w-4" /> Another story ({(i % items.length) + 1}/{items.length})
          </Button>
          <Link to={`/spot${area.length === 1 ? `?area=${area[0]}` : ''}`} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-primary hover:bg-surface-2">
            Spot the Concept round <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </CardBody>
    </Card>
  )
}
