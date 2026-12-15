import { ArrowLeft, Atom, Eye, Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, Spinner } from '@/components/ui'
import { CodeLinks } from '@/features/lab/CodeLinks'
import { labModule } from '@/features/lab/modules'
import { MathText } from '@/features/notebooks/MathText'
import { recordSort } from './confusions'
import { CompareTable } from './CompareTable'
import { CustomEditor } from './CustomEditor'
import { confusionById, SECTION_LABEL } from './library'
import { SortGame } from './SortGame'
import { useConfusionRecord } from './useConfusionRecord'

/** /confusions/:id — one comparison (built-in or your own). */
export function ConfusionPairPage() {
  const { pairId } = useParams()
  const navigate = useNavigate()
  const { rec, loading, update } = useConfusionRecord()
  const [error, setError] = useState<string | null>(null)
  const [showTraps, setShowTraps] = useState(false)
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const pair = confusionById(pairId)
  const custom = rec.custom.find((c) => c.id === pairId)

  if (loading && !pair) return <Spinner label="Loading the comparison" />

  const back = (
    <Link to="/confusions" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
      <ArrowLeft className="h-4 w-4" /> Confusion Library
    </Link>
  )

  if (custom) {
    return (
      <div className="space-y-4">
        {back}
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h1 className="font-serif text-2xl font-semibold text-ink">
            {custom.a} vs {custom.b}
          </h1>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
              <Pencil className="h-4 w-4" /> Edit
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={async () => {
                if (!confirming) return setConfirming(true)
                try {
                  await update((r) => ({ ...r, custom: r.custom.filter((c) => c.id !== custom.id) }))
                  navigate('/confusions')
                } catch (e) {
                  setError(e instanceof Error ? e.message : String(e))
                }
              }}
            >
              <Trash2 className="h-4 w-4" /> {confirming ? 'Tap again to delete' : 'Delete'}
            </Button>
          </div>
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        {editing ? (
          <Card>
            <CardBody>
              <CustomEditor
                start={custom}
                onCancel={() => setEditing(false)}
                onSave={async (p) => {
                  await update((r) => ({ ...r, custom: r.custom.map((c) => (c.id === p.id ? p : c)) }))
                  setEditing(false)
                }}
              />
            </CardBody>
          </Card>
        ) : (
          <>
            {custom.tell && <div className="rounded-2xl bg-accent-soft p-4 text-sm font-medium text-ink">🔑 {custom.tell}</div>}
            <CompareTable a={{ name: custom.a, tint: 9 }} b={{ name: custom.b, tint: 10 }} rows={custom.rows} />
            {custom.traps && (
              <Card>
                <CardHeader title="⚠️ Traps I fall into" />
                <CardBody>
                  <p className="text-sm whitespace-pre-wrap text-ink">{custom.traps}</p>
                </CardBody>
              </Card>
            )}
          </>
        )}
      </div>
    )
  }

  if (!pair)
    return (
      <EmptyState
        title="That comparison isn't here"
        action={
          <Link to="/confusions" className="text-sm font-medium text-primary">
            Back to the library
          </Link>
        }
      >
        It may have been deleted.
      </EmptyState>
    )

  const lab = labModule(pair.lab)
  const score = rec.scores[pair.id]
  return (
    <div className="space-y-4">
      {back}
      <div>
        <h1 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
          <span aria-hidden>{pair.emoji} </span>
          {pair.title}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {SECTION_LABEL[pair.section].emoji} {SECTION_LABEL[pair.section].label}
          {score ? ` · sorted ${score[0]} of ${score[1]} right so far` : ''}
        </p>
        <div className="mt-2">
          <CodeLinks codes={pair.codes} skills={pair.section === 'skills'} />
        </div>
      </div>

      <div className="rounded-2xl bg-accent-soft p-4 text-sm font-medium text-ink">
        🔑 <MathText text={pair.tell} />
      </div>

      <CompareTable a={pair.a} b={pair.b} rows={pair.rows} />

      <Card>
        <CardHeader title="⚠️ Common traps" action={!showTraps && <Button size="sm" variant="secondary" onClick={() => setShowTraps(true)}><Eye className="h-4 w-4" /> Reveal</Button>} description={showTraps ? undefined : 'Think of the traps you’d expect first, then reveal.'} />
        {showTraps && (
          <CardBody>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink">
              {pair.traps.map((t) => (
                <li key={t}>
                  <MathText text={t} />
                </li>
              ))}
            </ul>
          </CardBody>
        )}
      </Card>

      <Card>
        <CardHeader title="🎯 Practice: sort the scenarios" description={`Tap the side each scenario belongs to. ${pair.examples.length} scenarios.`} />
        <CardBody>
          {error && <Alert tone="error">{error}</Alert>}
          <SortGame
            key={pair.id}
            pair={pair}
            onFinish={async (right, tried) => {
              try {
                await update((r) => recordSort(r, pair.id, right, tried))
                setError(null)
              } catch (e) {
                setError(`Your score could not be saved: ${e instanceof Error ? e.message : String(e)}`)
              }
            }}
          />
        </CardBody>
      </Card>

      {lab && (
        <Link to={`/lab/${lab.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 hover:bg-surface-2">
          <Atom className="h-6 w-6 text-primary" />
          <span>
            <span className="block font-semibold text-ink">
              Try it in the Science Lab: {lab.emoji} {lab.title}
            </span>
            <span className="text-sm text-muted">Switch between the two and watch the graph change.</span>
          </span>
        </Link>
      )}
    </div>
  )
}
