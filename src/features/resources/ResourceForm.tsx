import { useState, type FormEvent } from 'react'
import { Alert, Button, Field, Input, Select, Textarea } from '@/components/ui'
import { RESOURCE_KINDS, SUBJECTS, type ResourceKind, type SubjectId } from '@/data/catalog'
import type { NewResource, Resource, Topic } from '@/data/types'
import { validateNewResource, validateResource } from '@/data/validation'
import { describeLink } from '@/lib/links'

export function ResourceForm({
  resource,
  topics,
  fixedTopicId,
  onSave,
  onCancel,
  pending,
  serverError,
}: {
  resource?: Resource
  topics?: Topic[]
  fixedTopicId?: string
  onSave(r: NewResource): Promise<boolean>
  onCancel?(): void
  pending?: boolean
  serverError?: string | null
}) {
  const [url, setUrl] = useState(resource?.url ?? '')
  const [title, setTitle] = useState(resource?.title ?? '')
  const [kind, setKind] = useState<ResourceKind>(resource?.kind ?? 'other')
  const [kindTouched, setKindTouched] = useState(Boolean(resource))
  const [topicId, setTopicId] = useState(fixedTopicId ?? resource?.topic_id ?? '')
  const [subject, setSubject] = useState<SubjectId | ''>(resource?.subject ?? '')
  const [description, setDescription] = useState(resource?.description ?? '')
  const [error, setError] = useState<string | null>(null)

  function changeUrl(value: string) {
    setUrl(value)
    if (!kindTouched) setKind(describeLink(value).kind)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const isUpload = resource?.source === 'upload'
    const info = describeLink(url)
    const r: NewResource = { ...(isUpload ? {} : { url: url.trim() }), title: title.trim() || (isUpload ? resource.title : info.label), kind, subject: subject || null, topic_id: topicId || null, description }
    const err = resource ? validateResource(r) : validateNewResource(r)
    setError(err)
    if (err) return
    if ((await onSave(r)) && !resource) {
      setUrl('')
      setTitle('')
      setDescription('')
      setKind('other')
      setSubject('')
      setKindTouched(false)
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      {resource?.source !== 'upload' && (
        <Field label="Link" hint="In Google Drive: right-click a file or folder → Share → Copy link.">
          {(id) => <Input id={id} type="url" inputMode="url" placeholder="https://drive.google.com/…" value={url ?? ''} onChange={(e) => changeUrl(e.target.value)} autoFocus={!resource} />}
        </Field>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Title" hint={!title && url ? `Leave blank to use “${describeLink(url).label}”.` : undefined}>
          {(id) => <Input id={id} value={title} maxLength={200} placeholder="e.g. Kaplan Biochemistry, ch. 2" onChange={(e) => setTitle(e.target.value)} />}
        </Field>
        <Field label="Type">
          {(id) => (
            <Select id={id} value={kind} onChange={(e) => { setKind(e.target.value as ResourceKind); setKindTouched(true) }}>
              {RESOURCE_KINDS.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Subject">
        {(id) => (
          <Select id={id} value={subject} onChange={(e) => setSubject(e.target.value as SubjectId | '')}>
            <option value="">No subject</option>
            {SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </Select>
        )}
      </Field>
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
      <Field label="Notes (optional)">{(id) => <Textarea id={id} rows={2} value={description ?? ''} placeholder="Which chapters, how useful it is…" onChange={(e) => setDescription(e.target.value)} />}</Field>
      {(error || serverError) && <Alert tone="error">{error || serverError}</Alert>}
      <div className="flex justify-end gap-2">
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancel</Button>}
        <Button type="submit" loading={pending}>{resource ? 'Save' : 'Add resource'}</Button>
      </div>
    </form>
  )
}
