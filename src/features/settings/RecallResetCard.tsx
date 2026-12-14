import { NotebookPen } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { isRecallMistake, isRecallTitle } from '@/features/recall/recall'

/** Settings: clear what blank-page recall saved (attempt notes, drawings, the mistakes it logged), after a confirm. */
export function RecallResetCard() {
  const { repo, invalidate } = useData()
  const q = useRepoQuery('recall-reset', async (r) => {
    const [notes, canvases, mistakes] = await Promise.all([r.listNotes(), r.listAllCanvasNotes().catch(() => []), r.listMistakes()])
    return {
      notes: notes.filter((n) => isRecallTitle(n.title)).map((n) => n.id),
      canvases: canvases.filter((c) => isRecallTitle(c.title)).map((c) => c.id),
      mistakes: mistakes.filter(isRecallMistake).map((m) => m.id),
    }
  })
  const [confirm, setConfirm] = useState(false)
  const [step, setStep] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const d = q.data ?? { notes: [], canvases: [], mistakes: [] }
  const total = d.notes.length + d.canvases.length + d.mistakes.length

  async function clear() {
    setError(null)
    setDone(null)
    try {
      const jobs: [string, string[], (id: string) => Promise<void>][] = [
        ['attempts', d.notes, (id) => repo.deleteNote(id)],
        ['drawings', d.canvases, (id) => repo.deleteCanvasNote(id)],
        ['mistakes', d.mistakes, (id) => repo.deleteMistake(id)],
      ]
      for (const [label, ids, del] of jobs) {
        for (let i = 0; i < ids.length; i += 10) {
          setStep(`Removing ${label}: ${Math.min(i + 10, ids.length)} of ${ids.length}…`)
          await Promise.all(ids.slice(i, i + 10).map(del))
        }
      }
      setDone(`Cleared ${d.notes.length} attempt${d.notes.length === 1 ? '' : 's'}, ${d.canvases.length} drawing${d.canvases.length === 1 ? '' : 's'} and ${d.mistakes.length} logged miss${d.mistakes.length === 1 ? '' : 'es'}.`)
    } catch (e) {
      setError(`${e instanceof Error ? e.message : 'Could not clear it.'} Anything removed before the error stays removed.`)
    } finally {
      setStep(null)
      setConfirm(false)
      invalidate()
    }
  }

  return (
    <Card>
      <CardHeader title="Clear blank-page recall" icon={<NotebookPen className="size-4" />} description="Start blank-page recall fresh: removes your saved attempts (with their scores), drawings and the misses it logged in the Mistake Notebook. Your other notes, mistakes and Content Map progress stay." />
      <CardBody className="space-y-2">
        {q.error && <Alert tone="error">{q.error.message}</Alert>}
        <p className="text-sm text-muted">
          {q.data ? (total ? `${d.notes.length} attempt${d.notes.length === 1 ? '' : 's'} · ${d.canvases.length} drawing${d.canvases.length === 1 ? '' : 's'} · ${d.mistakes.length} logged miss${d.mistakes.length === 1 ? '' : 'es'}` : 'Nothing saved from blank-page recall.') : 'Counting…'}
          {' '}<Link to="/recall" className="text-primary hover:underline">Open blank-page recall</Link>
        </p>
        {confirm ? (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="danger" disabled={Boolean(step)} loading={Boolean(step)} onClick={() => void clear()}>Yes, clear {total}</Button>
            <Button size="sm" variant="ghost" disabled={Boolean(step)} onClick={() => setConfirm(false)}>Keep it</Button>
          </div>
        ) : (
          <Button size="sm" variant="secondary" disabled={!total || Boolean(step)} onClick={() => setConfirm(true)}>Clear recall history</Button>
        )}
        {step && <p className="text-sm text-muted" role="status">{step}</p>}
        {done && <Alert tone="success">{done}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}
      </CardBody>
    </Card>
  )
}
