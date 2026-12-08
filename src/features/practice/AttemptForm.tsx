import { useState, type FormEvent } from 'react'
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui'
import { CONFIDENCE_LEVELS, EXAM_SECTIONS, QUESTION_TYPES, SUBJECTS, type Confidence, type QuestionType, type SubjectId } from '@/data/catalog'
import { ALL_CATEGORY_CODES, categoryTitle, sectionOfCategory, type SectionId } from '@/data/curriculum'
import type { NewQuestionAttempt, Topic } from '@/data/types'
import { validateAttempt } from '@/data/validation'
import { cn } from '@/lib/cn'

const LETTERS = ['A', 'B', 'C', 'D'] as const

function LetterPicker({ label, value, onChange }: { label: string; value: string; onChange(v: string): void }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink">{label}</p>
      <div className="flex gap-1.5" role="radiogroup" aria-label={label}>
        {LETTERS.map((l) => (
          <button key={l} type="button" role="radio" aria-checked={value === l} onClick={() => onChange(value === l ? '' : l)}
            className={cn('size-10 rounded-lg border text-sm font-semibold', value === l ? 'border-primary bg-primary text-primary-ink' : 'border-line bg-surface text-ink hover:bg-surface-2')}>
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}

export function AttemptForm({
  topics,
  lastSource,
  onSubmit,
  onCancel,
  pending,
  serverError,
}: {
  topics: Topic[]
  lastSource?: string
  onSubmit(a: NewQuestionAttempt): Promise<boolean>
  onCancel?(): void
  pending?: boolean
  serverError?: string | null
}) {
  const [source, setSource] = useState(lastSource ?? '')
  const [ref, setRef] = useState('')
  const [section, setSection] = useState<SectionId | ''>('')
  const [subject, setSubject] = useState<SubjectId | ''>('')
  const [topicId, setTopicId] = useState('')
  const [category, setCategory] = useState('')
  const [qType, setQType] = useState<QuestionType | ''>('')
  const [selected, setSelected] = useState('')
  const [correctAns, setCorrectAns] = useState('')
  const [result, setResult] = useState<'correct' | 'incorrect' | ''>('')
  const [confidence, setConfidence] = useState<Confidence | ''>('')
  const [changed, setChanged] = useState(false)
  const [seconds, setSeconds] = useState('')
  const [reasoning, setReasoning] = useState('')
  const [confused, setConfused] = useState('')
  const [learned, setLearned] = useState('')
  const [needsReview, setNeedsReview] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // When both letters are known, the result follows from them.
  const derived = selected && correctAns ? (selected === correctAns ? 'correct' : 'incorrect') : ''
  const effectiveResult = derived || result

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!effectiveResult) return setError('Mark whether you got it right.')
    if (!confidence) return setError('Choose how confident you were.')
    const topic = topics.find((t) => t.id === topicId)
    const a: NewQuestionAttempt = {
      source: source || null,
      question_ref: ref || null,
      section_id: section || (category ? sectionOfCategory(category) : null),
      subject: subject || topic?.subject || null,
      topic_id: topicId || null,
      category_code: category || null,
      question_type: qType || null,
      selected_answer: selected || null,
      correct_answer: correctAns || null,
      is_correct: effectiveResult === 'correct',
      confidence,
      changed_answer: changed,
      time_seconds: seconds ? Number(seconds) : null,
      my_reasoning: reasoning || null,
      what_confused: confused || null,
      what_learned: learned || null,
      needs_review: needsReview,
    }
    const err = validateAttempt(a)
    setError(err)
    if (err) return
    if (await onSubmit(a)) {
      setRef('')
      setSelected('')
      setCorrectAns('')
      setResult('')
      setConfidence('')
      setChanged(false)
      setSeconds('')
      setReasoning('')
      setConfused('')
      setLearned('')
      setNeedsReview(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Source" hint="e.g. UWorld, AAMC Section Bank">{(id) => <Input id={id} value={source} maxLength={120} onChange={(e) => setSource(e.target.value)} />}</Field>
        <Field label="Question ID" hint="Optional">{(id) => <Input id={id} value={ref} maxLength={120} onChange={(e) => setRef(e.target.value)} />}</Field>
        <Field label="Question type">
          {(id) => (
            <Select id={id} value={qType} onChange={(e) => setQType(e.target.value as QuestionType | '')}>
              <option value="">Not set</option>
              {QUESTION_TYPES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Section">
          {(id) => (
            <Select id={id} value={section} onChange={(e) => setSection(e.target.value as SectionId | '')}>
              <option value="">Not set</option>
              {EXAM_SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Subject">
          {(id) => (
            <Select id={id} value={subject} onChange={(e) => setSubject(e.target.value as SubjectId | '')}>
              <option value="">Not set</option>
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Topic">
          {(id) => (
            <Select id={id} value={topicId} onChange={(e) => {
              setTopicId(e.target.value)
              const t = topics.find((x) => x.id === e.target.value)
              if (t && !category && t.category_codes.length === 1) setCategory(t.category_codes[0])
            }}>
              <option value="">Not set</option>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Content category" className="sm:col-span-2 lg:col-span-3">
          {(id) => (
            <Select id={id} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Not set</option>
              {ALL_CATEGORY_CODES.map((c) => <option key={c} value={c}>{c.replace('CARS-', 'CARS ')} · {categoryTitle(c)}</option>)}
            </Select>
          )}
        </Field>
      </div>

      <div className="flex flex-wrap gap-6">
        <LetterPicker label="My answer" value={selected} onChange={setSelected} />
        <LetterPicker label="Correct answer" value={correctAns} onChange={setCorrectAns} />
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink">Result</p>
          <div className="flex gap-1.5" role="radiogroup" aria-label="Result">
            {(['correct', 'incorrect'] as const).map((r) => (
              <button key={r} type="button" role="radio" aria-checked={effectiveResult === r} disabled={Boolean(derived)} onClick={() => setResult(r)}
                className={cn('h-10 rounded-lg border px-3 text-sm font-medium capitalize disabled:cursor-default',
                  effectiveResult === r ? (r === 'correct' ? 'border-primary bg-primary text-primary-ink' : 'border-danger bg-danger-soft text-danger') : 'border-line bg-surface text-ink hover:bg-surface-2')}>
                {r}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <p className="mb-1.5 text-sm font-medium text-ink">Confidence</p>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Confidence">
          {CONFIDENCE_LEVELS.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={confidence === c.id} onClick={() => setConfidence(c.id)}
              className={cn('rounded-lg border px-3 py-2 text-sm', confidence === c.id ? 'border-primary bg-primary-soft font-medium text-primary' : 'border-line bg-surface text-ink hover:bg-surface-2')}>
              {c.name}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted">A correct answer that wasn't confident doesn't count as mastery.</p>
      </div>

      <div className="flex flex-wrap items-end gap-6">
        <Field label="Time (seconds)" className="w-36">{(id) => <Input id={id} type="number" min={0} max={7200} value={seconds} onChange={(e) => setSeconds(e.target.value)} />}</Field>
        <label className="flex items-center gap-2 pb-2.5 text-sm text-ink"><input type="checkbox" className="accent-forest-700" checked={changed} onChange={(e) => setChanged(e.target.checked)} /> I changed my answer</label>
        <label className="flex items-center gap-2 pb-2.5 text-sm text-ink"><input type="checkbox" className="accent-forest-700" checked={needsReview} onChange={(e) => setNeedsReview(e.target.checked)} /> Needs further review</label>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Why I chose my answer">{(id) => <Textarea id={id} rows={3} value={reasoning} onChange={(e) => setReasoning(e.target.value)} />}</Field>
        <Field label="What confused me">{(id) => <Textarea id={id} rows={3} value={confused} onChange={(e) => setConfused(e.target.value)} />}</Field>
        <Field label="What I learned">{(id) => <Textarea id={id} rows={3} value={learned} onChange={(e) => setLearned(e.target.value)} />}</Field>
      </div>

      {(error || serverError) && <Alert tone="error">{error || serverError}</Alert>}
      <div className="flex justify-end gap-2">
        {onCancel && <Button variant="ghost" onClick={onCancel}>Close</Button>}
        <Button type="submit" loading={pending}>Save attempt</Button>
      </div>
    </form>
  )
}
