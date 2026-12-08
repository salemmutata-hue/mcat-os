import { useState, type FormEvent } from 'react'
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui'
import { SUBJECTS, type SubjectId } from '@/data/catalog'
import type { NewTopic, Topic, TopicKind } from '@/data/types'
import { validateTopic } from '@/data/validation'
import { CategoryPicker } from './CategoryPicker'

export const KIND_LABEL: Record<TopicKind, string> = { topic: 'Topic', subtopic: 'Subtopic', concept: 'Concept' }

export function TopicForm({
  initial,
  topics,
  submitLabel,
  onSubmit,
  onCancel,
  pending,
  serverError,
}: {
  initial?: Partial<Topic>
  topics: Topic[]
  submitLabel: string
  onSubmit(t: NewTopic): Promise<boolean>
  onCancel?(): void
  pending?: boolean
  serverError?: string | null
}) {
  const [name, setName] = useState(initial?.name ?? '')
  const [kind, setKind] = useState<TopicKind>(initial?.kind ?? 'topic')
  const [subject, setSubject] = useState<SubjectId | ''>(initial?.subject ?? '')
  const [parentId, setParentId] = useState(initial?.parent_id ?? '')
  const [summary, setSummary] = useState(initial?.summary ?? '')
  const [categories, setCategories] = useState<string[]>(initial?.category_codes ?? [])
  const [error, setError] = useState<string | null>(null)

  // A topic cannot be placed under itself or under one of its own descendants.
  const blocked = new Set<string>()
  if (initial?.id) {
    const walk = (id: string) => {
      blocked.add(id)
      topics.filter((t) => t.parent_id === id).forEach((t) => walk(t.id))
    }
    walk(initial.id)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const t: NewTopic = { name, kind, subject: subject || null, parent_id: parentId || null, summary: summary || null, category_codes: categories }
    const err = validateTopic(t)
    setError(err)
    if (err) return
    await onSubmit(t)
  }

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" className="sm:col-span-2">
          {(id) => <Input id={id} value={name} maxLength={120} placeholder="e.g. Acids and Bases" onChange={(e) => setName(e.target.value)} autoFocus />}
        </Field>
        <Field label="Type">
          {(id) => (
            <Select id={id} value={kind} onChange={(e) => setKind(e.target.value as TopicKind)}>
              {Object.entries(KIND_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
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
        <Field label="Inside" hint="Optional parent topic." className="sm:col-span-2">
          {(id) => (
            <Select id={id} value={parentId} onChange={(e) => setParentId(e.target.value)}>
              <option value="">Nothing (top level)</option>
              {topics.filter((t) => !blocked.has(t.id)).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Overview" hint="Optional. Your own summary of the topic.">
        {(id) => <Textarea id={id} rows={3} value={summary} onChange={(e) => setSummary(e.target.value)} />}
      </Field>
      <div className="space-y-1.5">
        <p className="text-sm font-medium text-ink">AAMC content categories</p>
        <p className="text-xs text-muted">Pick every category this topic belongs to. A topic can sit in more than one section.</p>
        <CategoryPicker value={categories} onChange={setCategories} />
      </div>
      {(error || serverError) && <Alert tone="error">{error || serverError}</Alert>}
      <div className="flex justify-end gap-2">
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" loading={pending}>{submitLabel}</Button>
      </div>
    </form>
  )
}
