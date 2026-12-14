import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { chunkPages, dedupe, quickScan, readDoc, toNewMnemonic } from '@/features/mnemonics/importDoc'
import { MnemonicsPage } from '@/features/mnemonics/MnemonicsPage'

beforeEach(() => localStorage.clear())

const SHEET = `MCAT mnemonics I like
FLAT PEG: Anterior pituitary hormones
F – FSH
L – LH
A – ACTH
Page 3
WBCs most to least common: “Never Let Monkeys Eat Bananas”
Krebs cycle = Citrate Is Krebs' Starting Substrate For Making Oxaloacetate
Fat soluble vitamins - ADEK`

describe('quick scan of an uploaded sheet', () => {
  it('finds acronym headings, quoted sentences and the pieces under them', () => {
    const found = quickScan(SHEET)
    expect(found.map((m) => m.phrase)).toEqual(['FLAT PEG', 'Never Let Monkeys Eat Bananas', 'ADEK'])
    expect(found[0]).toMatchObject({ title: 'Anterior pituitary hormones' })
    expect(found[0].parts.map((p) => p.meaning)).toEqual(['FSH', 'LH', 'ACTH', '', '', '', ''])
    expect(found[0].parts.map((p) => p.cue).join('')).toBe('FLATPEG')
    expect(found[1]).toMatchObject({ title: 'WBCs most to least common' })
    expect(found[1].parts.map((p) => p.cue)).toEqual(['Never', 'Let', 'Monkeys', 'Eat', 'Bananas'])
    expect(found[2]).toMatchObject({ title: 'Fat soluble vitamins', parts: [{ cue: 'A', meaning: '' }, { cue: 'D', meaning: '' }, { cue: 'E', meaning: '' }, { cue: 'K', meaning: '' }] })
  })

  it('splits long text for the AI and drops repeats', () => {
    expect(chunkPages(['a'.repeat(30), 'b'.repeat(30), 'c'.repeat(10)], 50)).toEqual(['a'.repeat(30), `${'b'.repeat(30)}\n\n${'c'.repeat(10)}`])
    expect(chunkPages(['x'.repeat(120)], 50)).toHaveLength(3)
    expect(dedupe([{ title: 'a', phrase: 'OIL RIG', parts: [], notes: '', codes: [] }, { title: 'b', phrase: 'oil  rig', parts: [], notes: '', codes: [] }])).toHaveLength(1)
  })

  it('notes which file a saved one came from', () => {
    const n = toNewMnemonic({ title: ' T ', phrase: 'ADEK', parts: [{ cue: 'A', meaning: '' }, { cue: '', meaning: '' }], notes: '', codes: ['5D'] }, { fileName: 'list.pdf' })
    expect(n).toMatchObject({ title: 'T', phrase: 'ADEK', parts: [{ cue: 'A', meaning: '' }], notes: 'From your file: list.pdf', category_codes: ['5D'], source: 'mine' })
  })

  it('reads text files and refuses other kinds', async () => {
    const doc = await readDoc(new File([SHEET], 'sheet.txt', { type: 'text/plain' }))
    expect(doc).toMatchObject({ kind: 'text', name: 'sheet.txt' })
    expect(doc.pages[0]).toContain('FLAT PEG')
    await expect(readDoc(new File(['x'], 'a.docx', { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }))).rejects.toThrow(/PDF/)
  })
})

function renderPage(repo: LocalRepository) {
  render(
    <MemoryRouter initialEntries={['/mnemonics']}>
      <AuthProvider><DataProvider repository={repo}><MnemonicsPage /></DataProvider></AuthProvider>
    </MemoryRouter>,
  )
}

describe('Upload on the Mnemonics page', () => {
  it('quick-scans a file, lets you untick one and saves the rest', async () => {
    const user = userEvent.setup()
    const repo = new LocalRepository()
    renderPage(repo)
    await user.click(await screen.findByRole('button', { name: /Upload/ }))
    await user.upload(screen.getByLabelText('Choose a file of mnemonics'), new File([SHEET], 'sheet.txt', { type: 'text/plain' }))
    await user.click(await screen.findByRole('button', { name: /Quick scan/ }))
    expect(screen.getByText(/Found 3/)).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Keep ADEK' }))
    await user.click(screen.getByRole('button', { name: 'Save 2 to My mnemonics' }))
    expect(await screen.findByText('Saved 2 mnemonics from your file.')).toBeInTheDocument()
    const saved = await repo.listMnemonics()
    expect(saved.map((m) => m.phrase).sort()).toEqual(['FLAT PEG', 'Never Let Monkeys Eat Bananas'])
    expect(saved[0].notes).toContain('From your file: sheet.txt')
  })

  it('has the AI read it and starts ones you already have unticked', async () => {
    const user = userEvent.setup()
    const repo = new LocalRepository()
    await repo.createMnemonic({ title: 'Redox', phrase: 'OIL RIG' })
    const ask = vi.spyOn(repo, 'extractMnemonics').mockResolvedValue({
      model: 'test',
      mnemonics: [
        { title: 'Redox', phrase: 'OIL RIG', parts: [], notes: '', codes: ['4E'] },
        { title: 'Big Five', phrase: 'OCEAN', parts: [{ cue: 'O', meaning: 'Openness' }], notes: 'Trait theory', codes: ['7A'] },
      ],
    })
    renderPage(repo)
    await user.click(await screen.findByRole('button', { name: /Upload/ }))
    await user.upload(screen.getByLabelText('Choose a file of mnemonics'), new File(['some text'], 'notes.txt', { type: 'text/plain' }))
    await user.click(await screen.findByRole('button', { name: /Read with AI/ }))
    expect(await screen.findByText(/Found 2/)).toBeInTheDocument()
    expect(ask).toHaveBeenCalledWith({ text: 'some text' })
    expect(screen.getByRole('checkbox', { name: 'Keep OIL RIG' })).not.toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Save 1 to My mnemonics' }))
    await waitFor(async () => expect((await repo.listMnemonics()).map((m) => m.phrase)).toEqual(['OIL RIG', 'OCEAN']))
    const ocean = (await repo.listMnemonics())[1]
    expect(ocean).toMatchObject({ category_codes: ['7A'], parts: [{ cue: 'O', meaning: 'Openness' }] })
  })
})
