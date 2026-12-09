import { useState, type FormEvent } from 'react'
import { Alert, Button, Field, Input, Select, MicButton, Textarea } from '@/components/ui'
import { appendSpeech } from '@/lib/dictation'
import { MISTAKE_TYPES, type MistakeType } from '@/data/catalog'
import type { NewMistake, Topic } from '@/data/types'
import { validateMistake } from '@/data/validation'
import { addDays, toDateKey } from '@/lib/dates'

export function MistakeForm({
  initial,
  topics,
  submitLabel = 'Add to notebook',
  onSubmit,
  onCancel,
  pending,
  serverError,
}: {
  initial?: Partial<NewMistake>
  topics: Topic[]
  submitLabel?: string
  onSubmit(m: NewMistake): Promise<boolean>
  onCancel?(): void
  pending?: boolean
  serverError?: string | null
}) {
  const [type, setType] = useState<MistakeType>(initial?.mistake_type ?? 'conceptual')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [lesson, setLesson] = useState(initial?.lesson ?? '')
  const [topicId, setTopicId] = useState(initial?.topic_id ?? '')
  const [reviewOn, setReviewOn] = useState(initial?.review_on ?? toDateKey(addDays(new Date(), 3)))
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const m: NewMistake = { ...initial, mistake_type: type, description, lesson: lesson || null, topic_id: topicId || null, review_on: reviewOn || null }
    const err = validateMistake(m)
    setError(err)
    if (err) return
    await onSubmit(m)
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Mistake type">
          {(id) => (
            <Select id={id} value={type} onChange={(e) => setType(e.target.value as MistakeType)}>
              {MISTAKE_TYPES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Topic">
          {(id) => (
            <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
              <option value="">Not set</option>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Review on">{(id) => <Input id={id} type="date" value={reviewOn} onChange={(e) => setReviewOn(e.target.value)} />}</Field>
      </div>
      <Field label="What went wrong">
        {(id) => (
          <div className="flex items-start gap-2">
            <Textarea id={id} rows={2} value={description} placeholder="e.g. Thought adding acid would raise the pH" onChange={(e) => setDescription(e.target.value)} />
            <MicButton label="Say what went wrong" onText={(t) => setDescription((d) => appendSpeech(d, t))} />
          </div>
        )}
      </Field>
      <Field label="Lesson / correct thinking" hint="Optional">
        {(id) => (
          <div className="flex items-start gap-2">
            <Textarea id={id} rows={2} value={lesson} onChange={(e) => setLesson(e.target.value)} />
            <MicButton label="Say the lesson" onText={(t) => setLesson((d) => appendSpeech(d, t))} />
          </div>
        )}
      </Field>
      {(error || serverError) && <Alert tone="error">{error || serverError}</Alert>}
      <div className="flex justify-end gap-2">
        {onCancel && <Button variant="ghost" onClick={onCancel}>Skip</Button>}
        <Button type="submit" loading={pending}>{submitLabel}</Button>
      </div>
    </form>
  )
}
