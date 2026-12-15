import { RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, EmptyState, MicButton, PageHeader, Spinner, Textarea } from '@/components/ui'
import { categoryTitle } from '@/data/curriculum'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { confetti } from '@/features/fun/confetti'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { fromFlashcard, GRADE_LABEL, keyHits, lastGrades, REVERSE_CARDS, reverseQueue, reversible, type ReverseCard, type ReverseGrade } from './reverseCards'

type Source = 'builtin' | 'mine'

/** Reverse flashcards: see the answer, build the question and the mechanism. */
export function ReversePage() {
  const q = useRepoQuery('reverse-cards', async (r) => {
    const [log, cards] = await Promise.all([r.listTraining('reverse'), r.listFlashcards()])
    return { grades: lastGrades(log), mine: reversible(cards).map(fromFlashcard) }
  })
  const [source, setSource] = useState<Source>('builtin')
  const [i, setI] = useState(0)
  const [session, setSession] = useState<ReverseGrade[]>([])

  const queue = useMemo(() => (q.data ? reverseQueue(source === 'builtin' ? REVERSE_CARDS : q.data.mine, q.data.grades) : []), [q.data, source])

  const header = (
    <PageHeader
      title="Reverse Flashcards"
      description={<>You get the answer. You build the question: which mechanism produces it, and why. · <Link to="/training" className="text-primary hover:underline">Question Training</Link></>}
    />
  )
  if (q.loading && !q.data) return <>{header}<Spinner label="Loading cards" /></>
  if (q.error) return <>{header}<Alert tone="error">{q.error.message}</Alert></>
  const card = queue.length ? queue[i % queue.length] : null
  const nailed = session.filter((g) => g === 'nailed').length

  return (
    <>
      {header}
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm" role="group" aria-label="Cards">
        {(['builtin', 'mine'] as Source[]).map((s) => (
          <button key={s} type="button" aria-pressed={source === s} onClick={() => { setSource(s); setI(0) }}
            className={cn('rounded-full border px-3 py-1', source === s ? 'border-transparent bg-tint-4-soft font-medium text-tint-4' : 'border-line text-muted hover:bg-surface-2')}>
            {s === 'builtin' ? `🧠 MCAT mechanisms (${REVERSE_CARDS.length})` : `🗂️ My flashcards, back to front (${q.data!.mine.length})`}
          </button>
        ))}
        {session.length > 0 && <span className="ml-auto text-muted">This session: {nailed} of {session.length} nailed</span>}
      </div>
      {!card ? (
        <EmptyState title="No cards to reverse yet" action={<Link to="/flashcards" className="text-primary hover:underline">Go to Flashcards</Link>}>Text flashcards (no images or cloze) can be played back to front here.</EmptyState>
      ) : (
        <CardView key={`${source}-${i}`} card={card} seen={q.data!.grades.get(card.id)?.grade ?? null} onGraded={(g) => { setSession([...session, g]); if (g === 'nailed' && session.length >= 4 && session.slice(-4).every((x) => x === 'nailed')) confetti(); setI(i + 1) }} />
      )}
    </>
  )
}

function CardView({ card, seen, onGraded }: { card: ReverseCard; seen: ReverseGrade | null; onGraded(g: ReverseGrade): void }) {
  const { repo } = useData()
  const [text, setText] = useState('')
  const [shown, setShown] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const hits = keyHits(text, card.keys)
  const mine = card.id.startsWith('card:')

  async function grade(g: ReverseGrade) {
    setSaving(true)
    setError(null)
    try {
      await repo.createTraining({ kind: 'reverse', question_ref: card.id, data: { source: mine ? 'card' : 'builtin', grade: g, text: text.trim().slice(0, 1500), keyHits: hits.filter(Boolean).length, keyTotal: card.keys.length, code: card.code } })
      onGraded(g)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader title="🔁 Here is the answer" icon={<RotateCcw className="size-4" />} description={[card.code ? `${card.code} · ${categoryTitle(card.code)}` : null, seen ? `last time: ${GRADE_LABEL[seen].label}` : 'new'].filter(Boolean).join(' · ')} />
      <CardBody className="space-y-4 pt-0">
        <p className="rounded-xl bg-tint-4-soft p-4 text-lg font-semibold text-tint-4"><MathText text={card.answer} /></p>
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">{mine ? 'What was the question on the front of this card?' : 'What produces this, and why?'}</p>
          <div className="flex items-start gap-2">
            <Textarea aria-label="Your question and mechanism" rows={3} maxLength={1500} value={text} disabled={shown} onChange={(e) => setText(e.target.value)} placeholder={mine ? 'Write the question this answers' : 'Name the mechanism, then explain why it gives this result'} className="flex-1" />
            {!shown && <MicButton onText={(t) => setText(text ? `${text} ${t}` : t)} label="Speak your answer" />}
          </div>
        </div>
        {!shown ? (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setShown(true)} disabled={!text.trim()}>Show the mechanism</Button>
            <Button variant="ghost" onClick={() => setShown(true)}>I don't know</Button>
          </div>
        ) : (
          <>
            <div className="space-y-2 rounded-xl border border-primary bg-primary-soft p-4 text-sm">
              <p className="font-semibold text-ink"><MathText text={card.mechanism} /></p>
              {card.why && <p className="text-ink"><MathText text={card.why} /></p>}
            </div>
            {card.keys.length > 0 && (
              <div className="text-sm">
                <p className="mb-1 text-muted">Key ideas found in what you wrote (simple word match):</p>
                <ul className="flex flex-wrap gap-1.5">
                  {card.keys.map((key, j) => (
                    <li key={key.idea} className={cn('rounded-full px-2.5 py-0.5', hits[j] ? 'bg-tint-5-soft text-tint-5' : 'bg-surface-2 text-muted')}>{hits[j] ? '✓' : '○'} {key.idea}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="How did you do?">
              <span className="text-sm text-muted">How did you do?</span>
              {(Object.keys(GRADE_LABEL) as ReverseGrade[]).map((g) => (
                <button key={g} type="button" disabled={saving} onClick={() => void grade(g)} className={cn('rounded-full px-3 py-1 text-sm font-medium', GRADE_LABEL[g].tint)}>{GRADE_LABEL[g].label}</button>
              ))}
            </div>
          </>
        )}
        {error && <Alert tone="error">Couldn't save: {error}</Alert>}
      </CardBody>
    </Card>
  )
}
