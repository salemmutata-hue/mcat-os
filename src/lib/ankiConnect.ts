/**
 * Talks to Anki on this computer through the free AnkiConnect add-on
 * (code 2055492159). Anki must be open. The first call asks Anki to allow
 * this site (a pop-up appears in Anki). Nothing leaves your computer:
 * the browser talks to Anki directly at 127.0.0.1:8765.
 */

export const ANKI_URL = 'http://127.0.0.1:8765'
export const ANKICONNECT_CODE = '2055492159'

export class AnkiConnectError extends Error {}

export interface AnkiNoteInfo {
  noteId: number
  modelName: string
  tags: string[]
  fields: Record<string, { value: string; order: number }>
}

export interface NewAnkiNote {
  deckName: string
  modelName: string
  fields: Record<string, string>
  tags: string[]
}

export class AnkiConnect {
  private fetcher: typeof fetch
  private url: string
  constructor(url = ANKI_URL, fetcher?: typeof fetch) {
    this.url = url
    // Wrapped so the browser's fetch is never called unbound ("Illegal invocation").
    this.fetcher = fetcher ?? ((i, init) => fetch(i, init))
  }

  async invoke<T>(action: string, params?: Record<string, unknown>): Promise<T> {
    let res: Response
    try {
      res = await this.fetcher(this.url, { method: 'POST', body: JSON.stringify({ action, version: 6, ...(params ? { params } : {}) }) })
    } catch {
      throw new AnkiConnectError(
        "Can't reach Anki on this computer. Open Anki (with the AnkiConnect add-on installed) and try again. This works from Chrome, Edge or Firefox on the computer where Anki runs, not from a phone or iPad.",
      )
    }
    const json = (await res.json().catch(() => null)) as { result?: T; error?: string | null } | null
    if (!json) throw new AnkiConnectError(`Anki sent an unreadable answer (HTTP ${res.status}).`)
    if (json.error) throw new AnkiConnectError(ankiErrorMessage(json.error))
    return json.result as T
  }

  /** Asks Anki to allow this site; Anki shows a pop-up the first time. */
  async connect(): Promise<{ version: number }> {
    const p = await this.invoke<{ permission: string; version?: number }>('requestPermission')
    if (p.permission !== 'granted') throw new AnkiConnectError('Anki did not allow MCAT OS. In Anki, choose "Yes" on the AnkiConnect pop-up, then try again.')
    return { version: p.version ?? (await this.invoke<number>('version')) }
  }

  deckNames() {
    return this.invoke<string[]>('deckNames')
  }

  modelNames() {
    return this.invoke<string[]>('modelNames')
  }

  modelFieldNames(modelName: string) {
    return this.invoke<string[]>('modelFieldNames', { modelName })
  }

  findNotes(query: string) {
    return this.invoke<number[]>('findNotes', { query })
  }

  async notesInfo(ids: number[]): Promise<AnkiNoteInfo[]> {
    const out: AnkiNoteInfo[] = []
    for (let i = 0; i < ids.length; i += 500) out.push(...(await this.invoke<AnkiNoteInfo[]>('notesInfo', { notes: ids.slice(i, i + 500) })))
    return out
  }

  createDeck(deck: string) {
    return this.invoke<number>('createDeck', { deck })
  }

  /** Returns the new note ids in order; null where Anki refused one (for example a duplicate). */
  async addNotes(notes: NewAnkiNote[]): Promise<(number | null)[]> {
    const out: (number | null)[] = []
    for (let i = 0; i < notes.length; i += 200) {
      out.push(...(await this.invoke<(number | null)[]>('addNotes', { notes: notes.slice(i, i + 200).map((n) => ({ ...n, options: { allowDuplicate: false, duplicateScope: 'deck' } })) })))
    }
    return out
  }

  updateNoteFields(id: number, fields: Record<string, string>) {
    return this.invoke<null>('updateNoteFields', { note: { id, fields } })
  }

  addTags(notes: number[], tags: string) {
    return this.invoke<null>('addTags', { notes, tags })
  }
}

export function ankiErrorMessage(e: string): string {
  if (/permission/i.test(e)) return 'Anki has not allowed MCAT OS yet. Press "Connect to Anki" and choose "Yes" in the pop-up in Anki.'
  if (/unsupported action/i.test(e)) return `Your AnkiConnect is too old for this (${e}). Update it in Anki: Tools → Add-ons → Check for updates.`
  return `Anki says: ${e}`
}
