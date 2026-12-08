import { useState, type FormEvent } from 'react'
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui'
import { PRIORITIES, SUBJECTS, TASK_TYPES, type Priority, type SubjectId, type TaskType } from '@/data/catalog'
import type { NewStudyTask } from '@/data/types'
import { validateTask } from '@/data/validation'

export function TaskForm({
  defaultDate,
  onSubmit,
  onCancel,
  pending,
  serverError,
}: {
  defaultDate: string
  onSubmit(task: NewStudyTask): Promise<boolean>
  onCancel?(): void
  pending?: boolean
  serverError?: string | null
}) {
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState<SubjectId | ''>('')
  const [topic, setTopic] = useState('')
  const [taskType, setTaskType] = useState<TaskType>('content_review')
  const [priority, setPriority] = useState<Priority>('medium')
  const [date, setDate] = useState(defaultDate)
  const [minutes, setMinutes] = useState('')
  const [resource, setResource] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const task: NewStudyTask = {
      title,
      subject: subject || null,
      topic: topic || null,
      task_type: taskType,
      priority,
      scheduled_date: date || null,
      estimated_minutes: minutes ? Number(minutes) : null,
      resource_note: resource || null,
      notes: notes || null,
    }
    const err = validateTask(task)
    setError(err)
    if (err) return
    const ok = await onSubmit(task)
    if (ok) {
      setTitle('')
      setTopic('')
      setMinutes('')
      setResource('')
      setNotes('')
    }
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <Field label="Task">
        {(id) => <Input id={id} placeholder="e.g. Review acid–base equilibria" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Subject">
          {(id) => (
            <Select id={id} value={subject} onChange={(e) => setSubject(e.target.value as SubjectId | '')}>
              <option value="">None</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Topic">{(id) => <Input id={id} placeholder="e.g. Buffers" value={topic} onChange={(e) => setTopic(e.target.value)} />}</Field>
        <Field label="Type">
          {(id) => (
            <Select id={id} value={taskType} onChange={(e) => setTaskType(e.target.value as TaskType)}>
              {TASK_TYPES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Priority">
          {(id) => (
            <Select id={id} value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {PRIORITIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Date">{(id) => <Input id={id} type="date" value={date} onChange={(e) => setDate(e.target.value)} />}</Field>
        <Field label="Estimated minutes">
          {(id) => <Input id={id} type="number" min={0} max={1440} inputMode="numeric" value={minutes} onChange={(e) => setMinutes(e.target.value)} />}
        </Field>
      </div>
      <Field label="Resource" hint="Optional: book and chapter, video link, question set…">
        {(id) => <Input id={id} value={resource} onChange={(e) => setResource(e.target.value)} />}
      </Field>
      <Field label="Notes">{(id) => <Textarea id={id} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
      {(error || serverError) && <Alert tone="error">{error || serverError}</Alert>}
      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={pending}>
          Add task
        </Button>
      </div>
    </form>
  )
}
