import { useRepoQuery } from '@/data/DataProvider'
import type { CanvasNoteSummary, Note, NoteResource } from '@/data/types'

/** Where a handwritten note opens: inside its notebook, or in Personal notes. */
export function canvasNoteUrl(n: Pick<CanvasNoteSummary, 'id' | 'notebook_id'>): string {
  return n.notebook_id ? `/notebooks/${n.notebook_id}/notes/${n.id}` : `/notes/handwritten/${n.id}`
}

export interface NoteRef {
  key: string
  kind: 'handwritten' | 'typed'
  title: string
  to: string
  page: number | null
}

export interface NoteIndex {
  links: NoteResource[]
  /** Notes written from each resource. */
  byResource: Map<string, NoteRef[]>
  /** Set when links can't be loaded (for example before the migration); everything else still works. */
  error: string | null
}

/** Builds the resource → notes index from the link rows and the notes they point at. */
export function buildNoteIndex(links: NoteResource[], canvas: CanvasNoteSummary[], notes: Note[]): Map<string, NoteRef[]> {
  const canvasById = new Map(canvas.map((n) => [n.id, n]))
  const notesById = new Map(notes.map((n) => [n.id, n]))
  const out = new Map<string, NoteRef[]>()
  for (const l of links) {
    let ref: NoteRef | null = null
    if (l.canvas_note_id) {
      const c = canvasById.get(l.canvas_note_id)
      if (c) ref = { key: l.id, kind: 'handwritten', title: c.title, to: canvasNoteUrl(c), page: l.page }
    } else if (l.note_id) {
      const n = notesById.get(l.note_id)
      if (n) ref = { key: l.id, kind: 'typed', title: n.title || 'Untitled note', to: n.topic_id ? `/subjects/${n.topic_id}` : '/notes', page: l.page }
    }
    if (ref) out.set(l.resource_id, [...(out.get(l.resource_id) ?? []), ref])
  }
  return out
}

/** Loads every note link once for a page (Resource Library, topic workspace). */
export function useNoteIndex(): NoteIndex {
  const q = useRepoQuery('note-index', async (r) => {
    try {
      const [links, canvas, notes] = await Promise.all([r.listNoteResources(), r.listAllCanvasNotes(), r.listNotes()])
      return { links, byResource: buildNoteIndex(links, canvas, notes), error: null }
    } catch (e) {
      return { links: [], byResource: new Map<string, NoteRef[]>(), error: e instanceof Error ? e.message : String(e) }
    }
  })
  return q.data ?? { links: [], byResource: new Map(), error: null }
}
