import { useState, type FormEvent } from 'react'
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui'
import { ACTIVITY_TYPES, SUBJECTS, type ActivityType, type SubjectId } from '@/data/catalog'
import type { NewStudySession, StudyTask, Topic } from '@/data/types'
import { validateSession } from '@/data/validation'

function localDateTimeValue(d: Date) {
  const off = d.getTimezoneOffset()
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 16)
}

export interface SessionPrefill {
  minutes?: number
  startedAt?: Date
  subject?: SubjectId | null
  topic?: string | null
  activity?: ActivityType
  taskId?: string | null
}

export function SessionForm({
  prefill,
  tasks,
  topics = [],
  onSubmit,
  onCancel,
  pending,
  serverError,
}: {
  prefill?: SessionPrefill
  tasks: StudyTask[]
  topics?: Topic[]
  onSubmit(s: NewStudySession): Promise<boolean>
  onCancel?(): void
  pending?: boolean
  serverError?: string | null
}) {
  const [activity, setActivity] = useState<ActivityType>(prefill?.activity ?? 'practice_questions')
  const [subject, setSubject] = useState<SubjectId | ''>(prefill?.subject ?? '')
  const [topic, setTopic] = useState(prefill?.topic ?? '')
  const [topicId, setTopicId] = useState('')
  const [taskId, setTaskId] = useState(prefill?.taskId ?? '')
  const [startedAt, setStartedAt] = useState(localDateTimeValue(prefill?.startedAt ?? new Date(Date.now() - 60 * 60_000)))
  const [minutes, setMinutes] = useState(prefill?.minutes ? String(prefill.minutes) : '60')
  const [planned, setPlanned] = useState('')
  const [qDone, setQDone] = useState('')
  const [qCorrect, setQCorrect] = useState('')
  const [focus, setFocus] = useState('')
  const [resource, setResource] = useState('')
  const [outcome, setOutcome] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  const num = (v: string) => (v.trim() === '' ? null : Number(v))

  async function submit(e: FormEvent) {
    e.preventDefault()
    const start = new Date(startedAt)
    if (Number.isNaN(start.getTime())) {
      setError('Enter a valid start time.')
      return
    }
    const mins = Number(minutes)
    const s: NewStudySession = {
      activity_type: activity,
      subject: subject || null,
      topic_id: topicId || null,
      topic: topicId ? (topics.find((t) => t.id === topicId)?.name ?? null) : topic || null,
      task_id: taskId || null,
      started_at: start.toISOString(),
      ended_at: Number.isFinite(mins) ? new Date(start.getTime() + mins * 60_000).toISOString() : null,
      actual_minutes: mins,
      planned_minutes: num(planned),
      questions_completed: num(qDone),
      questions_correct: num(qCorrect),
      focus_level: num(focus),
      resource_note: resource || null,
      learning_outcome: outcome || null,
      notes: notes || null,
    }
    const err = validateSession(s)
    setError(err)
    if (err) return
    if (await onSubmit(s)) {
      setQDone('')
      setQCorrect('')
      setOutcome('')
      setNotes('')
    }
  }

  const openTasks = tasks.filter((t) => t.status !== 'done' && t.status !== 'skipped')

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Activity">
          {(id) => (
            <Select id={id} value={activity} onChange={(e) => setActivity(e.target.value as ActivityType)}>
              <optgroup label="Active study">
                {ACTIVITY_TYPES.filter((a) => a.active).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </optgroup>
              <optgroup label="Passive study">
                {ACTIVITY_TYPES.filter((a) => !a.active).map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </optgroup>
            </Select>
          )}
        </Field>
        <Field label="Subject">
          {(id) => (
            <Select id={id} value={subject} onChange={(e) => setSubject(e.target.value as SubjectId | '')}>
              <option value="">None</option>
              {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Topic">
          {(id) =>
            topics.length > 0 ? (
              <div className="space-y-2">
                <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
                  <option value="">Other / none</option>
                  {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </Select>
                {!topicId && <Input aria-label="Topic (free text)" placeholder="Type a topic" value={topic} onChange={(e) => setTopic(e.target.value)} />}
              </div>
            ) : (
              <Input id={id} value={topic} onChange={(e) => setTopic(e.target.value)} />
            )
          }
        </Field>
        <Field label="Linked task" hint="Optional">
          {(id) => (
            <Select
              id={id}
              value={taskId}
              onChange={(e) => {
                setTaskId(e.target.value)
                const t = tasks.find((x) => x.id === e.target.value)
                if (t) {
                  if (t.subject && !subject) setSubject(t.subject)
                  if (t.topic_id && !topicId) setTopicId(t.topic_id)
                }
              }}
            >
              <option value="">None</option>
              {openTasks.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </Select>
          )}
        </Field>
        <Field label="Started">{(id) => <Input id={id} type="datetime-local" value={startedAt} onChange={(e) => setStartedAt(e.target.value)} />}</Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Minutes">{(id) => <Input id={id} type="number" min={1} max={1440} value={minutes} onChange={(e) => setMinutes(e.target.value)} />}</Field>
          <Field label="Planned">{(id) => <Input id={id} type="number" min={0} max={1440} placeholder="—" value={planned} onChange={(e) => setPlanned(e.target.value)} />}</Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Questions done">{(id) => <Input id={id} type="number" min={0} value={qDone} onChange={(e) => setQDone(e.target.value)} />}</Field>
          <Field label="Correct">{(id) => <Input id={id} type="number" min={0} value={qCorrect} onChange={(e) => setQCorrect(e.target.value)} />}</Field>
        </div>
        <Field label="Focus (1–5)">
          {(id) => (
            <Select id={id} value={focus} onChange={(e) => setFocus(e.target.value)}>
              <option value="">Not rated</option>
              <option value="1">1 · Very distracted</option>
              <option value="2">2</option>
              <option value="3">3 · Okay</option>
              <option value="4">4</option>
              <option value="5">5 · Deep focus</option>
            </Select>
          )}
        </Field>
      </div>
      <Field label="Resource used">{(id) => <Input id={id} value={resource} onChange={(e) => setResource(e.target.value)} />}</Field>
      <Field label="What I learned">{(id) => <Textarea id={id} rows={2} value={outcome} onChange={(e) => setOutcome(e.target.value)} />}</Field>
      <Field label="Notes">{(id) => <Textarea id={id} rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />}</Field>
      {(error || serverError) && <Alert tone="error">{error || serverError}</Alert>}
      <div className="flex justify-end gap-2">
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" loading={pending}>Save session</Button>
      </div>
    </form>
  )
}
