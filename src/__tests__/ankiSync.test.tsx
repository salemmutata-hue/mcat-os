import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Flashcard } from '@/data/types'
import { AnkiSync } from '@/features/flashcards/AnkiSync'
import { loadBaseline, pairKey, planSync, roundTrip, sideKey, textToAnkiHtml, type AnkiNoteInDeck } from '@/features/flashcards/ankiSync'
import { AnkiConnect, type AnkiNoteInfo } from '@/lib/ankiConnect'

beforeEach(() => localStorage.clear())

const card = (over: Partial<Flashcard>): Flashcard => ({ id: 'c1', front: 'F', back: 'B', deck: 'Bio', source_ref: null, tags: [], suspended: false, ...over }) as unknown as Flashcard
const note = (id: number, front: string, back: string, over: Partial<AnkiNoteInDeck> = {}): AnkiNoteInDeck => ({ noteId: id, modelName: 'Basic', tags: [], deck: 'Anki Bio', fields: { Front: { value: front, order: 0 }, Back: { value: back, order: 1 } }, ...over })
const model = { name: 'Basic', front: 'Front', back: 'Back' }

describe('Anki sync planning', () => {
  it('sends new cards and brings new notes, only from picked decks', () => {
    const p = planSync({
      cards: [card({ id: 'a', deck: 'Bio::Cells', front: 'x < y\nz' }), card({ id: 'b', deck: 'Chem' })],
      notes: [note(1, 'Mito<br>chondria', 'Power&amp;house'), note(2, 'Other', 'deck', { deck: 'Elsewhere' })],
      pushDecks: ['Bio'], pullDecks: ['Anki Bio'], model, baseline: {},
    })
    expect(p.toAnki.map((x) => x.card.id)).toEqual(['a'])
    expect(p.toAnki[0].note).toEqual({ deckName: 'Bio::Cells', modelName: 'Basic', fields: { Front: 'x &lt; y<br>z', Back: 'B' }, tags: ['mcat-os', 'mcatos::a'] })
    expect(p.toApp.map((x) => x.card)).toEqual([{ front: 'Mito\nchondria', back: 'Power&house', deck: 'Anki Bio', source: 'anki', source_ref: 'anki:1:0', tags: [] }])
  })

  it('copies one-sided edits, asks about two-sided ones, and never re-adds linked cards', () => {
    const linkedByRef = card({ id: 'r', source_ref: 'anki:5:0', front: 'Q', back: 'new answer' })
    const linkedByTag = card({ id: 't', front: 'Same', back: 'Same' })
    const both = card({ id: 'z', source_ref: 'anki:7:0', front: 'mine', back: 'mine' })
    const baseline = {
      [pairKey('r', 5)]: [sideKey({ front: 'Q', back: 'old' }), sideKey({ front: 'Q', back: 'old' })] as [string, string],
      [pairKey('z', 7)]: [sideKey({ front: 'o', back: 'o' }), sideKey({ front: 'o', back: 'o' })] as [string, string],
    }
    const p = planSync({
      cards: [linkedByRef, linkedByTag, both, card({ id: 'gone', source_ref: 'anki:99:0', deck: 'Bio' })],
      notes: [note(5, 'Q', 'old'), note(6, 'Same', 'Same', { tags: ['mcatos::t'] }), note(7, 'theirs', 'theirs')],
      pushDecks: ['Bio'], pullDecks: ['Anki Bio'], model, baseline,
    })
    expect(p.updateAnki.map((x) => x.card.id)).toEqual(['r'])
    expect(p.same.map((x) => x.card.id)).toEqual(['t'])
    expect(p.conflicts.map((x) => x.card.id)).toEqual(['z'])
    expect(p.toAnki).toEqual([])
    expect(p.toApp).toEqual([])
  })

  it("won't overwrite Anki notes with pictures or clozes", () => {
    const p = planSync({
      cards: [card({ id: 'r', source_ref: 'anki:5:0', front: 'Q', back: 'edited' })],
      notes: [note(5, 'Q', 'old <img src="a.png">')],
      pushDecks: [], pullDecks: [], model,
      baseline: { [pairKey('r', 5)]: [sideKey({ front: 'Q', back: 'old\n[image:a.png]' }), sideKey({ front: 'Q', back: 'old\n[image:a.png]' })] },
    })
    expect(p.updateAnki).toEqual([])
    expect(p.skipped[0].why).toMatch(/pictures/)
  })

  it('round-trips text through Anki HTML', () => {
    expect(textToAnkiHtml('a & b\nc')).toBe('a &amp; b<br>c')
    expect(roundTrip({ front: 'a < b', back: 'line 1\nline 2' })).toEqual({ front: 'a < b', back: 'line 1\nline 2' })
  })
})

/** A pretend Anki answering like AnkiConnect. */
function fakeAnki(notes: (AnkiNoteInfo & { deck: string })[]) {
  let next = 100
  const calls: string[] = []
  const fetcher = (async (_url: string, init?: RequestInit) => {
    const { action, params } = JSON.parse(String(init?.body)) as { action: string; params?: Record<string, unknown> }
    calls.push(action)
    const ok = (result: unknown) => new Response(JSON.stringify({ result, error: null }))
    switch (action) {
      case 'requestPermission': return ok({ permission: 'granted', version: 6 })
      case 'deckNames': return ok(['Default', 'Anki Bio'])
      case 'modelNames': return ok(['Basic', 'Cloze'])
      case 'modelFieldNames': return ok(['Front', 'Back'])
      case 'findNotes': {
        const q = String(params!.query)
        if (q.startsWith('tag:')) return ok(notes.filter((n) => n.tags.some((t) => t.startsWith('mcatos::'))).map((n) => n.noteId))
        return ok(notes.filter((n) => q.includes(`deck:${n.deck}"`)).map((n) => n.noteId))
      }
      case 'notesInfo': return ok((params!.notes as number[]).map((id) => notes.find((n) => n.noteId === id) ?? {}))
      case 'createDeck': return ok(1)
      case 'addNotes': return ok((params!.notes as { deckName: string; fields: Record<string, string>; tags: string[] }[]).map((n) => {
        const id = next++
        notes.push({ noteId: id, modelName: 'Basic', tags: n.tags, deck: n.deckName, fields: { Front: { value: n.fields.Front, order: 0 }, Back: { value: n.fields.Back, order: 1 } } })
        return id
      }))
      case 'updateNoteFields': {
        const p = params!.note as { id: number; fields: Record<string, string> }
        const n = notes.find((x) => x.noteId === p.id)!
        for (const [k, v] of Object.entries(p.fields)) n.fields[k].value = v
        return ok(null)
      }
      default: return new Response(JSON.stringify({ result: null, error: 'unsupported action' }))
    }
  }) as typeof fetch
  return { client: new AnkiConnect('http://anki.test', fetcher), notes, calls }
}

describe('Sync with Anki card', () => {
  it('connects, shows the plan, and syncs both ways', async () => {
    const repo = new LocalRepository()
    await repo.createFlashcards([{ front: 'What makes ATP?', back: 'ATP synthase', deck: 'MCAT::Bio' }])
    const anki = fakeAnki([{ noteId: 1, modelName: 'Basic', tags: [], deck: 'Anki Bio', fields: { Front: { value: 'Km means?', order: 0 }, Back: { value: 'Substrate at half Vmax', order: 1 } } }])
    const cards = await repo.listFlashcards()
    render(<MemoryRouter><AuthProvider><DataProvider repository={repo}><AnkiSync cards={cards} client={anki.client} /></DataProvider></AuthProvider></MemoryRouter>)
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /Connect to Anki/ }))
    await user.click(await screen.findByRole('button', { name: 'MCAT' }))
    await user.click(screen.getByRole('button', { name: 'Anki Bio' }))
    await user.click(screen.getByRole('button', { name: /Check what changed/ }))
    expect(await screen.findByText(/1 new card to add to Anki/)).toBeInTheDocument()
    expect(screen.getByText(/1 new Anki note to add here/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Sync now/ }))
    expect(await screen.findByText(/Synced: 1 added to Anki, 1 added here/)).toBeInTheDocument()
    expect(anki.notes.find((n) => n.deck === 'MCAT::Bio')?.tags).toEqual(['mcat-os', `mcatos::${cards[0].id}`])
    await waitFor(async () => expect((await repo.listFlashcards()).map((c) => c.front).sort()).toEqual(['Km means?', 'What makes ATP?']))
    expect(Object.keys(loadBaseline())).toHaveLength(2)
  })

  it('explains when Anki is not running', async () => {
    const client = new AnkiConnect('http://anki.test', (async () => { throw new TypeError('Failed to fetch') }) as typeof fetch)
    render(<MemoryRouter><AuthProvider><DataProvider repository={new LocalRepository()}><AnkiSync cards={[]} client={client} /></DataProvider></AuthProvider></MemoryRouter>)
    await userEvent.setup().click(screen.getByRole('button', { name: /Connect to Anki/ }))
    expect(await screen.findByText(/Can't reach Anki on this computer/)).toBeInTheDocument()
  })
})
