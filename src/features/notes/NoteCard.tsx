import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { NewNote, Note, Topic } from '@/data/types'
import { LookPicker } from '@/components/personal/LookPicker'
import { cn } from '@/lib/cn'
import { COLOR_CLASS, useLook } from '@/lib/personalize'
import { NoteEditor } from './NoteEditor'
import { NoteLinks } from './NoteLinks'

export function NoteCard({
  note,
  topics,
  showTopic,
  onSave,
  onDelete,
}: {
  note: Note
  topics?: Topic[]
  showTopic?: boolean
  onSave(id: string, n: NewNote): Promise<boolean>
  onDelete(id: string): void
}) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const topic = topics?.find((t) => t.id === note.topic_id)
  const look = useLook('note', note.id)

  if (editing) {
    return (
      <div className="rounded-lg border border-line p-3">
        <NoteEditor note={note} topics={topics} fixedTopicId={showTopic ? undefined : (note.topic_id ?? undefined)} onCancel={() => setEditing(false)}
          onSave={async (n) => { const ok = await onSave(note.id, n); if (ok) setEditing(false); return ok }} />
      </div>
    )
  }

  return (
    <article className={cn('group rounded-lg border border-line p-3', look.color && `border-l-4 ${COLOR_CLASS[look.color].border} ${COLOR_CLASS[look.color].chip.split(' ')[0]}`)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          {(note.title || look.icon) && <h3 className="text-sm font-semibold text-ink">{look.icon && <span className="mr-1" aria-hidden>{look.icon}</span>}{note.title}</h3>}
          <p className="text-xs text-muted">
            {new Date(note.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            {showTopic && topic && <> · <Link to={`/subjects/${topic.id}`} className="text-primary hover:underline">{topic.name}</Link></>}
          </p>
        </div>
        <div className="flex shrink-0 gap-1 opacity-70 group-hover:opacity-100">
          <LookPicker kind="note" id={note.id} label={note.title || 'this note'} />
          {confirming ? (
            <>
              <button className="rounded px-2 py-1 text-xs text-danger hover:bg-danger-soft" onClick={() => onDelete(note.id)}>Delete</button>
              <button className="rounded px-2 py-1 text-xs text-muted hover:bg-surface-2" onClick={() => setConfirming(false)}>Keep</button>
            </>
          ) : (
            <>
              <button className="rounded p-1 text-muted hover:bg-surface-2 hover:text-ink" onClick={() => setEditing(true)} aria-label={`Edit note ${note.title}`}><Pencil className="size-4" /></button>
              <button className="rounded p-1 text-muted hover:bg-surface-2 hover:text-danger" onClick={() => setConfirming(true)} aria-label={`Delete note ${note.title}`}><Trash2 className="size-4" /></button>
            </>
          )}
        </div>
      </div>
      {note.body && <p className="mt-2 whitespace-pre-wrap text-sm text-ink">{note.body}</p>}
      <details className="mt-2">
        <summary className="cursor-pointer text-xs text-muted hover:text-ink">Books and files</summary>
        <div className="mt-2"><NoteLinks target={{ note_id: note.id }} /></div>
      </details>
    </article>
  )
}
