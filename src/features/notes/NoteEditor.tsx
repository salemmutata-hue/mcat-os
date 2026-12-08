import { useState, type FormEvent } from 'react'
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui'
import type { NewNote, Note, Topic } from '@/data/types'
import { validateNote } from '@/data/validation'

export function NoteEditor({
  note,
  topics,
  fixedTopicId,
  onSave,
  onCancel,
  pending,
  serverError,
}: {
  note?: Note
  topics?: Topic[]
  fixedTopicId?: string
  onSave(n: NewNote): Promise<boolean>
  onCancel?(): void
  pending?: boolean
  serverError?: string | null
}) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')
  const [topicId, setTopicId] = useState(fixedTopicId ?? note?.topic_id ?? '')
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const n: NewNote = { title, body, topic_id: topicId || null }
    const err = validateNote(n)
    setError(err)
    if (err) return
    if ((await onSave(n)) && !note) {
      setTitle('')
      setBody('')
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <Field label="Title">{(id) => <Input id={id} value={title} maxLength={200} onChange={(e) => setTitle(e.target.value)} />}</Field>
      <Field label="Note">{(id) => <Textarea id={id} rows={6} value={body} onChange={(e) => setBody(e.target.value)} />}</Field>
      {!fixedTopicId && topics && (
        <Field label="Topic">
          {(id) => (
            <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
              <option value="">No topic</option>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
      )}
      {(error || serverError) && <Alert tone="error">{error || serverError}</Alert>}
      <div className="flex justify-end gap-2">
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" loading={pending}>{note ? 'Save note' : 'Add note'}</Button>
      </div>
    </form>
  )
}
