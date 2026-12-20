import { Pin, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button, Card, CardBody } from '@/components/ui'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { addEvidence, layeredSegments, MAX_EVIDENCE, VERDICT_LABEL, type EvidenceReview } from './evidence'

/** The passage in Evidence mode: select lines and pin them as evidence; after answering, your lines and the explanation's lines side by side. */
export function EvidencePassage({
  passage,
  title,
  evidence,
  onChange,
  review,
}: {
  passage: string
  title?: string | null
  evidence: string[]
  /** Leave out once the question is answered (the marks are locked). */
  onChange?: (list: string[]) => void
  /** After answering: shows the explanation's support lines too. */
  review?: EvidenceReview | null
}) {
  const ref = useRef<HTMLDivElement>(null)
  // Phones clear the selection when a button is tapped, so keep the last selection made inside the passage.
  const last = useRef('')
  useEffect(() => {
    if (!onChange) return
    const onSel = () => {
      const sel = window.getSelection()
      if (sel && ref.current && sel.anchorNode && ref.current.contains(sel.anchorNode) && sel.toString().trim()) last.current = sel.toString()
    }
    document.addEventListener('selectionchange', onSel)
    return () => document.removeEventListener('selectionchange', onSel)
  }, [onChange])

  function pin() {
    if (!onChange) return
    const sel = window.getSelection()
    const inside = sel && ref.current && sel.anchorNode && ref.current.contains(sel.anchorNode) ? sel.toString() : ''
    const text = inside.trim() ? inside : last.current
    last.current = ''
    sel?.removeAllRanges()
    if (text.trim()) onChange(addEvidence(evidence, text))
  }

  const segments = layeredSegments(passage, review ? [evidence, review.support] : [evidence])
  return (
    <Card className="lg:max-h-[75vh] lg:overflow-y-auto">
      <CardBody className="pt-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">Passage · 📌 Evidence mode</p>
          {onChange && (
            <Button size="sm" variant="secondary" onMouseDown={(e) => e.preventDefault()} onClick={pin} disabled={evidence.length >= MAX_EVIDENCE}>
              <Pin className="size-4" /> Mark as evidence
            </Button>
          )}
        </div>
        {onChange && (
          <p className="mb-3 rounded-lg bg-tint-4-soft px-3 py-2 text-xs text-ink">
            Select the line or lines that prove your answer, then press <strong>Mark as evidence</strong>. You can submit once you have marked at least one.
          </p>
        )}
        {review && (
          <p className="mb-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
            <span><mark className="rounded bg-accent-soft px-1 text-ink">Your evidence</mark></span>
            <span><span className="border-b-2 border-primary px-1 text-ink">Lines the explanation leans on</span></span>
          </p>
        )}
        {title && <h2 className="mb-2 font-semibold text-ink">{title}</h2>}
        <div ref={ref} className="whitespace-pre-wrap text-sm leading-relaxed text-ink" data-testid="evidence-passage">
          {segments.map((s, i) => {
            const mine = s.layers.includes(0)
            const support = s.layers.includes(1)
            if (!mine && !support) return <span key={i}><MathText text={s.text} /></span>
            return (
              <mark key={i} data-evidence={mine || undefined} data-support={support || undefined} className={cn('px-0.5 text-ink', mine ? 'rounded bg-accent-soft' : 'bg-transparent', support && 'border-b-2 border-primary')}>
                <MathText text={s.text} />
              </mark>
            )
          })}
        </div>
        {onChange && evidence.length > 0 && (
          <ul className="mt-3 space-y-1.5 border-t border-line pt-3" aria-label="Your evidence">
            {evidence.map((e, i) => (
              <li key={i} className="flex items-start gap-2 rounded-lg bg-accent-soft px-2 py-1.5 text-xs text-ink">
                <span aria-hidden>📌</span>
                <span className="line-clamp-3 flex-1">{e}</span>
                <button type="button" className="rounded p-0.5 text-muted hover:bg-surface hover:text-ink" aria-label={`Remove evidence ${i + 1}`} onClick={() => onChange(evidence.filter((_, j) => j !== i))}>
                  <X className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}

/** After answering: how your evidence compares with the lines behind the correct answer. */
export function EvidenceReviewCard({ review, correct }: { review: EvidenceReview; correct: boolean }) {
  const v = VERDICT_LABEL[review.verdict]
  return (
    <div className="space-y-2 rounded-xl border border-line p-3" aria-label="Evidence check">
      <p className={cn('rounded-lg px-3 py-1.5 text-sm', v.tint)}>
        {v.emoji} <strong>{v.label}.</strong> {v.meaning}
        {review.verdict === 'elsewhere' && correct && ' You got it right anyway: check the reasoning still holds from the lines below.'}
        {review.verdict === 'matched' && !correct && ' Right lines, wrong conclusion: re-read what they actually say.'}
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <p className="mb-1 text-xs font-semibold text-ink">📌 Your evidence</p>
          <ul className="space-y-1">
            {review.yours.map((y, i) => (
              <li key={i} className="flex gap-1.5 text-xs text-ink">
                <span aria-label={y.inSupport ? 'Also used by the explanation' : 'Not used by the explanation'}>{review.verdict === 'unknown' ? '•' : y.inSupport ? '✅' : '➖'}</span>
                <span className="line-clamp-3">{y.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1 text-xs font-semibold text-ink">🔎 Lines the explanation leans on</p>
          {review.support.length ? (
            <ul className="space-y-1">
              {review.support.map((s, i) => <li key={i} className="line-clamp-3 border-l-2 border-primary pl-2 text-xs text-ink">{s}</li>)}
            </ul>
          ) : (
            <p className="text-xs text-muted">The explanation doesn’t quote or closely echo any line of the passage.</p>
          )}
        </div>
      </div>
      {(review.sharedWithAnswer.length > 0 || review.sharedWithPick.length > 0) && (
        <p className="text-xs text-muted">
          {review.sharedWithAnswer.length > 0 && <>Your evidence shares {review.sharedWithAnswer.length} key word{review.sharedWithAnswer.length === 1 ? '' : 's'} with the correct answer. </>}
          {review.sharedWithPick.length > 0 && <>It shares {review.sharedWithPick.length} with the answer you picked{review.sharedWithPick.length > review.sharedWithAnswer.length ? ', more than with the correct one: the trap may have echoed the passage’s words' : ''}.</>}
        </p>
      )}
      <p className="text-[11px] text-muted">Matched by shared words and quotes in the explanation, not by AI: a best guess for you to judge.</p>
    </div>
  )
}
