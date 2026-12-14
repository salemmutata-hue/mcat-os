import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { ALL_CATEGORY_CODES } from '@/data/curriculum'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { validateMnemonic } from '@/data/validation'
import { LIBRARY } from '@/features/mnemonics/library'
import { withLibraryLayout, myViews, pairByColumn, tileRows, tintIndex, ungroup, acronymFrom, filterViews, flashcardFor, libraryViews, NO_FILTER, partsFromPhrase, recallRound, sectionOf } from '@/features/mnemonics/mnemonics'
import { MnemonicsPage } from '@/features/mnemonics/MnemonicsPage'

beforeEach(() => localStorage.clear())

describe('built-in mnemonics', () => {
  it('have unique keys, real AAMC codes and every piece explained', () => {
    const keys = new Set(LIBRARY.map((m) => m.key))
    expect(keys.size).toBe(LIBRARY.length)
    for (const m of LIBRARY) {
      for (const c of m.codes) expect(ALL_CATEGORY_CODES, `${m.key} ${c}`).toContain(c)
      expect(m.parts.length, m.key).toBeGreaterThan(0)
      for (const p of m.parts) {
        expect(p.cue.trim(), m.key).not.toBe('')
        expect(p.meaning.trim(), m.key).not.toBe('')
      }
      expect(validateMnemonic({ title: m.title, phrase: m.phrase, parts: m.parts, category_codes: m.codes }), m.key).toBeNull()
    }
  })

  it('spell out their acronyms letter by letter', () => {
    const flat = LIBRARY.find((m) => m.key === 'flat-peg')!
    expect(flat.parts.map((p) => p.cue).join('')).toBe('FLATPEG')
    const cadet = LIBRARY.find((m) => m.key === 'cadet')!
    expect(cadet.parts.map((p) => p.cue).join('')).toBe('CADET')
  })
})

describe('tile layout and pair colours', () => {
  const snow = LIBRARY.find((m) => m.key === 'snow-drop')!

  it('lays word acronyms out in rows that line up by column', () => {
    expect(tileRows(snow.phrase, snow.parts)).toEqual([4, 4])
    expect(tileRows('FLAT PEG', LIBRARY.find((m) => m.key === 'flat-peg')!.parts)).toEqual([4, 3])
    expect(tileRows('CADET, face right!', LIBRARY.find((m) => m.key === 'cadet')!.parts)).toBeNull()
    expect(tileRows('Never Let Monkeys Eat Bananas', LIBRARY.find((m) => m.key === 'wbc-order')!.parts)).toBeNull()
    expect(tileRows('AB CD', [{ cue: 'A', meaning: '' }, { cue: 'X', meaning: '' }, { cue: 'C', meaning: '' }, { cue: 'D', meaning: '' }])).toBeNull()
  })

  it('gives SNOW DROP pairs one colour each, in reading order', () => {
    expect(snow.parts.map((p) => p.cue).join('')).toBe('SNOWDROP')
    const colour = (cue: string, nth = 0) => tintIndex(snow.parts, snow.parts.map((p, i) => [p.cue, i] as const).filter(([c]) => c === cue)[nth][1])
    expect(colour('S')).toBe(colour('D'))
    expect(colour('N')).toBe(colour('R'))
    expect(colour('W')).toBe(colour('P'))
    expect(colour('S')).not.toBe(colour('N'))
    expect(snow.parts.find((p) => p.cue === 'S')!.meaning).toBe('Southern blot')
    expect(snow.parts.find((p) => p.cue === 'D')!.meaning).toBe('DNA')
  })

  it('shows copies saved before pair colours in the new layout, keeping your wording', () => {
    const old = ['S=Southern blot', 'D=DNA', 'N=Northern blot', 'R=RNA', 'O=(filler)', 'O=(filler)', 'W=Western blot', 'P=Protein (my note)']
      .map((t) => ({ cue: t.split('=')[0], meaning: t.split('=')[1] }))
    const saved = {
      id: 'm1', user_id: 'u', title: 'Blotting techniques', phrase: 'SNOW DROP', parts: old, notes: 'Read it in pairs', category_codes: ['1B'],
      topic_id: null, flashcard_id: null, source: 'library' as const, library_key: 'snow-drop', status: 'known' as const, created_at: '', updated_at: '',
    }
    const up = withLibraryLayout(saved)
    expect(up.parts.map((p) => p.cue).join('')).toBe('SNOWDROP')
    expect(up.parts.map((p) => p.group)).toEqual(snow.parts.map((p) => p.group))
    expect(up.parts[7].meaning).toBe('Protein (my note)')
    expect(tileRows(up.phrase, up.parts)).toEqual([4, 4])
    expect(myViews([saved])[0].saved!.parts).toEqual(up.parts)
    // Your own edits that change the letters, or a copy you already paired, stay as you left them.
    const edited = { ...saved, parts: old.slice(0, 7) }
    expect(withLibraryLayout(edited)).toBe(edited)
    const mine = { ...saved, parts: ungroup(snow.parts).map((p, i) => ({ ...p, group: i % 2 })) }
    expect(withLibraryLayout(mine)).toBe(mine)
  })

  it('pairs and unpairs your own pieces', () => {
    const parts = 'ABCD'.split('').map((cue) => ({ cue, meaning: cue.toLowerCase() }))
    const p = pairByColumn(parts, [2, 2])
    expect(p.map((x) => x.group)).toEqual([0, 1, 0, 1])
    expect(ungroup(p)).toEqual(parts)
    expect(tintIndex(parts, 3)).toBe(3)
  })
})

describe('mnemonic helpers', () => {
  it('splits acronyms into letters and sentences into words, keeping meanings', () => {
    expect(partsFromPhrase('FLAT PEG').map((p) => p.cue)).toEqual(['F', 'L', 'A', 'T', 'P', 'E', 'G'])
    expect(partsFromPhrase('Never Let Monkeys Eat Bananas').map((p) => p.cue)).toEqual(['Never', 'Let', 'Monkeys', 'Eat', 'Bananas'])
    expect(partsFromPhrase('OIL RIG', [{ cue: 'O', meaning: 'Oxidation' }])[0]).toEqual({ cue: 'O', meaning: 'Oxidation' })
    expect(partsFromPhrase('  ')).toEqual([])
  })

  it('builds an acronym from a list', () => {
    expect(acronymFrom(['Openness', ' conscientiousness', '', '2,3-DPG'])).toEqual({
      phrase: 'OC2',
      parts: [{ cue: 'O', meaning: 'Openness' }, { cue: 'C', meaning: 'conscientiousness' }, { cue: '2', meaning: '2,3-DPG' }],
    })
  })

  it('sorts by section and filters by search, section and AAMC code', () => {
    expect(sectionOf(['3A'])).toBe('bb')
    expect(sectionOf(['4C'])).toBe('cp')
    expect(sectionOf(['7A'])).toBe('ps')
    expect(sectionOf([])).toBe('skills')
    const all = libraryViews([])
    expect(filterViews(all, { ...NO_FILTER, q: 'pituitary' }).map((v) => v.libraryKey)).toContain('flat-peg')
    expect(filterViews(all, { ...NO_FILTER, q: 'Fumarate' }).map((v) => v.libraryKey)).toEqual(['krebs'])
    expect(filterViews(all, { ...NO_FILTER, section: 'ps' }).every((v) => v.section === 'ps')).toBe(true)
    expect(filterViews(all, { ...NO_FILTER, code: '4D' }).every((v) => v.codes.includes('4D'))).toBe(true)
  })

  it('puts mnemonics you are still learning first in a recall round', () => {
    const repoRow = (key: string, status: 'learning' | 'known') => ({ id: key, user_id: 'u', title: key, phrase: key, parts: [{ cue: 'x', meaning: 'y' }], notes: null, category_codes: [], topic_id: null, flashcard_id: null, source: 'library' as const, library_key: key, status, created_at: '', updated_at: '' })
    const views = libraryViews([repoRow('flat-peg', 'known'), repoRow('cadet', 'known')])
    const round = recallRound(views, views.length, () => 0.5)
    expect(round.slice(-2).map((v) => v.libraryKey).sort()).toEqual(['cadet', 'flat-peg'])
  })

  it('writes a flashcard that asks you to decode the mnemonic', () => {
    const card = flashcardFor(libraryViews([]).find((v) => v.libraryKey === 'oil-rig')!)
    expect(card.front).toContain('What does “OIL RIG” stand for?')
    expect(card.back).toContain('OIL — Oxidation Is Loss')
    expect(card.deck).toBe('Mnemonics')
    expect(card.category_code).toBe('4E')
  })
})

describe('mnemonics in storage', () => {
  it('saves, links, cleans up and keeps one copy per built-in mnemonic', async () => {
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ name: 'Endocrine system', category_codes: ['3A'] })
    const [card] = await repo.createFlashcards([{ front: 'f', back: 'b' }])
    const m = await repo.createMnemonic({ title: ' Pituitary ', phrase: 'FLAT PEG', parts: [{ cue: 'F', meaning: 'FSH' }, { cue: ' ', meaning: '' }], notes: '  ', category_codes: ['3A', '3A'], topic_id: topic.id, flashcard_id: card.id, source: 'library', library_key: 'flat-peg' })
    expect(m).toMatchObject({ title: 'Pituitary', parts: [{ cue: 'F', meaning: 'FSH' }], notes: null, category_codes: ['3A'], status: 'learning' })
    await expect(repo.createMnemonic({ title: 'x', phrase: 'y', library_key: 'flat-peg' })).rejects.toThrow(/already/)
    await expect(repo.createMnemonic({ title: 'x', phrase: 'y', category_codes: ['99Z'] })).rejects.toThrow(/AAMC/)
    await repo.deleteTopic(topic.id)
    await repo.deleteFlashcards([card.id])
    const [after] = await repo.listMnemonics()
    expect(after.topic_id).toBeNull()
    expect(after.flashcard_id).toBeNull()
    expect((await repo.exportAll()).mnemonics).toHaveLength(1)
    await repo.deleteMnemonic(m.id)
    expect(await repo.listMnemonics()).toEqual([])
  })
})

function renderPage(repo = new LocalRepository(), path = '/mnemonics') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider><DataProvider repository={repo}><MnemonicsPage /></DataProvider></AuthProvider>
    </MemoryRouter>,
  )
  return repo
}

describe('Mnemonics page', () => {
  it('reveals pieces, saves a built-in one, makes a flashcard and survives a reload', async () => {
    const user = userEvent.setup()
    const repo = renderPage()
    await user.type(await screen.findByLabelText('Search mnemonics'), 'pituitary')
    const card = screen.getByText('Anterior pituitary hormones').closest('div.rounded-\\[var\\(--radius-card\\)\\]') as HTMLElement
    await user.click(within(card).getByRole('button', { name: /FLAT PEG/ }))
    const tile = within(card).getByRole('button', { name: 'F: tap to reveal' })
    await user.click(tile)
    expect(within(card).getByText('Follicle-stimulating hormone (FSH)')).toBeInTheDocument()

    await user.click(within(card).getByRole('button', { name: /Flashcard/ }))
    expect(await screen.findByText(/Flashcard added/)).toBeInTheDocument()
    const [saved] = await repo.listMnemonics()
    expect(saved).toMatchObject({ library_key: 'flat-peg', source: 'library' })
    expect(saved.flashcard_id).not.toBeNull()
    const cards = await repo.listFlashcards()
    expect(cards).toHaveLength(1)
    expect(cards[0]).toMatchObject({ deck: 'Mnemonics', category_code: '3A', source_ref: `mnemonic:${saved.id}` })

    // A fresh repository over the same storage (a page refresh) still has it.
    expect(await new LocalRepository().listMnemonics()).toHaveLength(1)
  })

  it('writes your own mnemonic from a list and links it to a topic', async () => {
    const user = userEvent.setup()
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ name: 'Personality', category_codes: ['7A'] })
    renderPage(repo, `/mnemonics?new=1&topic=${topic.id}&code=7A`)
    await user.type(await screen.findByLabelText('What does it help you remember?'), 'Big Five')
    await user.type(screen.getByLabelText('Things to remember, one per line'), 'Openness{enter}Conscientiousness{enter}Extraversion{enter}Agreeableness{enter}Neuroticism')
    await user.click(screen.getByRole('button', { name: 'First letters → pieces' }))
    expect(screen.getByLabelText('The mnemonic')).toHaveValue('OCEAN')
    expect(screen.getByLabelText('Piece 5 meaning')).toHaveValue('Neuroticism')
    expect(screen.getByLabelText('Topic (optional)')).toHaveValue(topic.id)
    await user.click(screen.getByRole('button', { name: 'Save mnemonic' }))
    expect(await screen.findByText('Saved “OCEAN”.')).toBeInTheDocument()
    const [m] = await repo.listMnemonics()
    expect(m).toMatchObject({ title: 'Big Five', phrase: 'OCEAN', source: 'mine', topic_id: topic.id, category_codes: ['7A'] })
    expect(m.parts).toHaveLength(5)
    expect(screen.getByRole('tab', { name: 'My mnemonics (1)' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('link', { name: /Personality/ })).toHaveAttribute('href', `/subjects/${topic.id}`)
  })

  it('shows SNOW DROP as two rows and lets you pair your own', async () => {
    const user = userEvent.setup()
    renderPage()
    await user.type(await screen.findByLabelText('Search mnemonics'), 'blotting')
    await user.click(screen.getByRole('button', { name: /SNOW DROP/ }))
    expect(screen.getByRole('list', { name: 'Word 1' })).toHaveTextContent(/^Stap ?Ntap ?Otap ?Wtap$/)
    expect(screen.getByRole('list', { name: 'Word 2' })).toHaveTextContent(/^Dtap ?Rtap ?Otap ?Ptap$/)

    await user.click(screen.getByRole('button', { name: /New mnemonic/ }))
    await user.type(screen.getByLabelText('The mnemonic'), 'AB CD')
    await user.click(screen.getByRole('button', { name: 'Split the mnemonic into pieces' }))
    const pair = screen.getByRole('checkbox', { name: /same column go together/ })
    expect(pair).not.toBeChecked()
    await user.click(pair)
    expect(pair).toBeChecked()
    expect(screen.getByLabelText('Piece 1 cue').className).toBe(screen.getByLabelText('Piece 3 cue').className)
    expect(screen.getByLabelText('Piece 1 cue').className).not.toBe(screen.getByLabelText('Piece 2 cue').className)
  })

  it('asks the AI for a suggestion and adds it to the notes', async () => {
    const user = userEvent.setup()
    const repo = new LocalRepository()
    const help = vi.spyOn(repo, 'cardHelp').mockResolvedValue({ model: 'test', text: 'Picture a FLAT PEG board…' })
    renderPage(repo)
    await user.click(await screen.findByRole('button', { name: /New mnemonic/ }))
    await user.type(screen.getByLabelText('What does it help you remember?'), 'Pituitary hormones')
    await user.click(screen.getByRole('button', { name: /Suggest one with AI/ }))
    expect(await screen.findByText('Picture a FLAT PEG board…')).toBeInTheDocument()
    expect(help).toHaveBeenCalledWith(expect.objectContaining({ mode: 'mnemonic' }))
    await user.click(screen.getByRole('button', { name: /Add to notes/ }))
    expect(screen.getByLabelText('Notes, story or picture (optional)')).toHaveValue('Picture a FLAT PEG board…')
    await user.type(screen.getByLabelText('The mnemonic'), 'FLAT PEG')
    await user.click(screen.getByRole('button', { name: 'Save mnemonic' }))
    await waitFor(async () => expect((await repo.listMnemonics())[0]?.source).toBe('ai'))
  })

  it('plays a recall round and saves what you knew', async () => {
    const user = userEvent.setup()
    const repo = renderPage()
    await user.type(await screen.findByLabelText('Search mnemonics'), 'Krebs')
    await user.click(screen.getByRole('button', { name: /Recall game/ }))
    expect(screen.getByText(/1 of 1/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Show all/ }))
    await user.click(screen.getByRole('button', { name: /I knew it/ }))
    expect(await screen.findByText('1 / 1')).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listMnemonics())[0]).toMatchObject({ library_key: 'krebs', status: 'known' }))
  })
})
