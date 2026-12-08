import { useState } from 'react'
import { Alert, Button, Field, Select, Textarea } from '@/components/ui'
import type { NewResource, Topic } from '@/data/types'
import { parseResourceLines } from '@/lib/links'

/** Paste many links at once, one per line, optionally with a title. */
export function BulkAddForm({
  topics,
  fixedTopicId,
  onSave,
  onCancel,
}: {
  topics?: Topic[]
  fixedTopicId?: string
  /** Saves one resource; returns false on failure. */
  onSave(r: NewResource): Promise<boolean>
  onCancel(): void
}) {
  const [text, setText] = useState('')
  const [topicId, setTopicId] = useState(fixedTopicId ?? '')
  const [saving, setSaving] = useState(false)
  const [result, setResult] = useState<{ saved: number; failed: number } | null>(null)
  const parsed = parseResourceLines(text)

  async function save() {
    setSaving(true)
    let saved = 0
    const failedLines: string[] = []
    for (const item of parsed.items) {
      const ok = await onSave({ title: item.title, url: item.url, kind: item.kind, topic_id: topicId || null })
      if (ok) saved++
      else failedLines.push(item.title ? `${item.title} | ${item.url}` : item.url)
    }
    setSaving(false)
    setResult({ saved, failed: failedLines.length })
    setText(failedLines.join('\n'))
  }

  return (
    <div className="space-y-3">
      <Field label="Links, one per line" hint="Optionally put a title before the link: “Kaplan Biology | https://drive.google.com/…”. Rows copied from a spreadsheet work too.">
        {(id) => <Textarea id={id} rows={6} value={text} onChange={(e) => { setText(e.target.value); setResult(null) }} placeholder={'Biology folder | https://drive.google.com/drive/folders/…\nhttps://youtu.be/…'} />}
      </Field>
      {!fixedTopicId && topics && (
        <Field label="Topic for all of these">
          {(id) => (
            <Select id={id} value={topicId} onChange={(e) => setTopicId(e.target.value)}>
              <option value="">No topic</option>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
            </Select>
          )}
        </Field>
      )}
      {parsed.items.length > 0 && (
        <p className="text-xs text-muted">
          {parsed.items.length} link{parsed.items.length === 1 ? '' : 's'} found
          {parsed.items.some((i) => !i.titled) && ' · links without a title get a plain label you can rename later'}
          {parsed.skipped.length > 0 && ` · ${parsed.skipped.length} line${parsed.skipped.length === 1 ? '' : 's'} without a link will be ignored`}
        </p>
      )}
      {result && (
        <Alert tone={result.failed ? 'error' : 'success'}>
          {result.failed ? `Added ${result.saved}. ${result.failed} could not be saved and are left in the box; see the error above.` : `Added ${result.saved} resource${result.saved === 1 ? '' : 's'}.`}
        </Alert>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="ghost" onClick={onCancel}>Close</Button>
        <Button onClick={save} loading={saving} disabled={parsed.items.length === 0}>Add {parsed.items.length || ''} link{parsed.items.length === 1 ? '' : 's'}</Button>
      </div>
    </div>
  )
}
