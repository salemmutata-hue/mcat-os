import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { EQUATIONS } from '@/features/equations/equations'
import { entryByCode } from '@/features/content-map/contentMap'
import { SUBTOPICS } from '@/features/learn/content'
import { EMPTY_LEARN, finishLesson } from '@/features/learn/progress'
import { EQUATION_IDS } from '@/features/sheets/equationsFor'
import { EXTRAS } from '@/features/sheets/extras'
import { keyPoints, searchSheets, sheetFor, TOPIC_CODES, topicSheet } from '@/features/sheets/sheet'
import { TABLES } from '@/features/sheets/tables'
import { factsOf } from '@/features/quick-recall/facts'
import { EMPTY_RECALL, recordAnswer, type RecallRecord } from '@/features/quick-recall/recall'
import { THEME_FACTS } from '@/features/quick-recall/themes/themes'
import { marksFor, missedIn, rowsOf, lineKey } from '@/features/sheets/weak'
import { savePreference } from '@/lib/preferences'
import { ThemeProvider } from '@/theme/ThemeProvider'

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <AppRoutes />
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </MemoryRouter>,
  )

beforeEach(() => localStorage.clear())
afterEach(cleanup)

describe('summary sheet content', () => {
  it('gives every built subtopic a sheet with a big picture and something from every lesson', () => {
    for (const sub of SUBTOPICS) {
      const s = sheetFor(sub.code)!
      expect(s.branches.length, sub.code).toBeGreaterThan(1)
      expect(s.boxes.map((b) => b.id)).toEqual(sub.lessons.map((l) => l.id))
      for (const b of s.boxes) expect(b.remember.length + b.notes.length + b.pairs.length + b.mnemonics.length + b.figures.length, b.id).toBeGreaterThan(0)
    }
  })

  it('lists all subtopics of a topic, and says which have no sheet yet', () => {
    expect(TOPIC_CODES[0]).toBe('4E')
    for (const code of TOPIC_CODES) for (const p of topicSheet(code)!.parts) expect(Boolean(p.sheet)).toBe(SUBTOPICS.some((s) => s.code === p.code))
    expect(topicSheet('4E')!.parts).toHaveLength(5)
    expect(topicSheet('nope')).toBeUndefined()
  })

  it('points only at real formulas and subtopics, and keeps tables rectangular', () => {
    for (const [code, ids] of Object.entries(EQUATION_IDS)) {
      expect(entryByCode(code), code).toBeDefined()
      for (const id of ids) expect(EQUATIONS.some((e) => e.id === id), id).toBe(true)
    }
    for (const { code } of SUBTOPICS) expect(sheetFor(code)!.tables.length, code).toBeGreaterThan(0)
    for (const [code, tables] of Object.entries(TABLES)) {
      expect(tables.flatMap((t) => t.rows).flat().every(Boolean), `${code}: no empty cells`).toBe(true)
      expect(sheetFor(code)?.tables, code).toBe(tables)
      expect(new Set(tables.map((t) => t.title)).size, code).toBe(tables.length)
      for (const t of tables) for (const r of t.rows) expect(r.length, `${code} ${t.title}`).toBe(t.head.length)
    }
    for (const [code, x] of Object.entries(EXTRAS)) {
      expect(topicSheet(code) ?? entryByCode(code), code).toBeDefined()
      for (const t of x.tables) for (const r of t.rows) expect(r.length, `${code} ${t.title}`).toBe(t.head.length)
    }
  })

  it('keeps bold facts, drops formulas and plain text, and shortens long paragraphs', () => {
    const long = `**One** fact. ${'Filler goes here. '.repeat(20)}A **second** fact.`
    expect(keyPoints(['No bold here.', '$$x = 1$$', '• **Fact:** yes'])).toEqual(['**Fact:** yes'])
    expect(keyPoints([long])).toEqual(['**One** fact. A **second** fact.'])
    expect(keyPoints(['The **law** says:', '$$x = 1$$'])).toEqual(['The **law** says.'])
  })

  it('searches every sheet, names first', () => {
    expect(searchSheets('')).toEqual([])
    expect(searchSheets('half-life').map((h) => h.code)).toContain('4E.1')
    expect(searchSheets('stoichiometry')[0].code).toBe('4E.5')
    expect(searchSheets('zzzz')).toEqual([])
  })
})

describe('summary sheet pages', () => {
  it('shows the index in study order, with what you studied on top', async () => {
    await savePreference(new LocalRepository(), 'learn', finishLesson(EMPTY_LEARN, '4E.1-1', [2, 2]))
    open('/sheets')
    const review = await screen.findByRole('region', { name: /Review what you’ve started/ })
    expect(within(review).getByRole('link', { name: '4E.1 Atomic Nucleus' })).toHaveAttribute('href', '/sheets/4E.1')
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search the sheets' }), { target: { value: 'positron' } })
    expect(within(screen.getByRole('region', { name: 'Search results' })).getByRole('link', { name: /4E\.1/ })).toBeInTheDocument()
  })

  it('covers the answers and shows one when tapped', async () => {
    open('/sheets/4E.1')
    const table = await screen.findByRole('region', { name: 'The five decays' })
    expect(within(table).getByRole('cell', { name: 'very heavy nuclei' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Cover the answers' }))
    const covered = screen.getByRole('region', { name: 'The five decays' })
    const blanks = within(covered).getAllByRole('button', { name: /Covered/ })
    expect(blanks).toHaveLength(20)
    expect(within(covered).queryByRole('cell', { name: 'very heavy nuclei' })).toBeNull()
    fireEvent.click(blanks[3])
    expect(within(covered).getByRole('cell', { name: 'very heavy nuclei' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Show everything' }))
    expect(screen.queryByRole('button', { name: /Covered/ })).toBeNull()
  })

  it('has a short version, pictures you can hide, and printing', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    open('/sheets/4E.1')
    expect(await screen.findByRole('heading', { name: 'Binding energy' })).toBeInTheDocument()
    expect(screen.getAllByRole('figure').length).toBeGreaterThan(3)
    fireEvent.click(screen.getByRole('button', { name: 'Short version' }))
    expect(screen.queryByRole('heading', { name: 'Binding energy' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Hide pictures' }))
    expect(screen.queryAllByRole('figure')).toHaveLength(0)
    fireEvent.click(screen.getByRole('button', { name: /Print/ }))
    expect(print).toHaveBeenCalled()
  })

  it('puts the whole topic on one sheet and links to each part', async () => {
    open('/sheets/4E')
    expect(await screen.findByRole('region', { name: 'Easy to mix up' })).toBeInTheDocument()
    for (const n of [1, 2, 3, 4, 5]) expect(screen.getByRole('link', { name: `Open the sheet 4E.${n}` })).toHaveAttribute('href', `/sheets/4E.${n}`)
  })

  it('draws every sheet without an error', async () => {
    for (const code of [...TOPIC_CODES, ...SUBTOPICS.map((s) => s.code)]) {
      open(`/sheets/${code}`)
      expect(await screen.findByRole('heading', { level: 1 }), code).toBeInTheDocument()
      cleanup()
    }
  }, 60_000)

  it('says so when there is no such sheet', async () => {
    open('/sheets/99Z')
    expect(await screen.findByText('No such sheet')).toBeInTheDocument()
  })

  it('is linked from the lessons', async () => {
    open('/learn/4E.1')
    expect(await screen.findByRole('link', { name: /Summary sheet/ })).toHaveAttribute('href', '/sheets/4E.1')
  })
})

describe('sheet pages after 4E', () => {
  it('shows the comparison table and italics without asterisks', async () => {
    open('/sheets/1A.5')
    const table = within(await screen.findByRole('region', { name: TABLES['1A.5'][0].title }))
    expect(table.getAllByRole('rowheader')).toHaveLength(TABLES['1A.5'][0].rows.length)
    expect(screen.getByText('Allosteric', { selector: 'em *, em' })).toBeInTheDocument()
    expect(document.body.textContent).not.toContain('*Allosteric*')
  })
})

describe('weak spots from Quick Recall', () => {
  const fact = (code: string, front: string) => factsOf([code]).find((f) => f.front === front)!
  const play = (...answers: [string, string, boolean][]) => answers.reduce<RecallRecord>((r, [code, front, right]) => recordAnswer(r, fact(code, front), right), EMPTY_RECALL)

  it('lists what you got wrong last time, most often missed first', () => {
    const rec = play(['3B.10', 'Tendon', false], ['3B.10', 'Tendon', false], ['1C.2', 'Genotype', false], ['7B.1', 'Obedience', false], ['7B.1', 'Obedience', true])
    const missed = missedIn(rec, ['1C.2', '3B.10', '7B.1'])
    expect(missed.map((m) => [m.fact.front, m.wrong, m.of])).toEqual([['Tendon', 2, 2], ['Genotype', 1, 1]])
    expect(missedIn(rec, ['7B.1'])).toEqual([])
  })

  it('includes the themed cards of the subtopic', () => {
    const card = THEME_FACTS[0]
    expect(missedIn(recordAnswer(EMPTY_RECALL, card, false), [card.code]).map((m) => m.fact.id)).toEqual([card.id])
  })

  it('marks only lines that say the missed fact', () => {
    const sheet = sheetFor('3B.10')!
    const marks = [...marksFor(sheet, missedIn(play(['3B.10', 'Tendon', false]), ['3B.10']))]
    expect(marks.length).toBeGreaterThan(0)
    expect(marks.length).toBeLessThanOrEqual(3)
    for (const m of marks) expect(m).toMatch(/tendon/i)
    expect(rowsOf(sheet).map(lineKey)).toEqual(expect.arrayContaining(marks))
    expect(marksFor(sheet, []).size).toBe(0)
  })

  it('shows them on the sheet, and drills just those until you know them', async () => {
    const repo = new LocalRepository()
    await savePreference(repo, 'quickRecall', play(['3B.10', 'Tendon', false], ['1C.2', 'Genotype', false]))
    open('/sheets/3B.10')
    const box = within(await screen.findByRole('region', { name: 'Your weak spots' }))
    expect(box.getAllByRole('listitem')).toHaveLength(1)
    expect(box.getByText('Tendon')).toBeInTheDocument()
    expect(screen.getAllByRole('img', { name: 'You missed this in Quick Recall' }).length).toBeGreaterThan(0)

    fireEvent.click(box.getByRole('button', { name: /Drill just these/ }))
    const asked = screen.getByTestId('prompt').textContent
    fireEvent.click(screen.getByRole('button', { name: asked === 'Tendon' ? 'Muscle to bone' : 'Tendon' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Back to the sheet' }, { timeout: 3000 }))
    expect(await screen.findByText(/Nothing here that you missed/)).toBeInTheDocument()
    expect(screen.queryByRole('img', { name: 'You missed this in Quick Recall' })).toBeNull()
    await vi.waitFor(async () => {
      const saved = (await repo.getProfile())?.preferences?.quickRecall as RecallRecord
      expect(Object.values(saved.facts['3B.10'])).toEqual(['01'])
      expect(Object.values(saved.facts['1C.2'])).toEqual(['0'])
    })
  })

  it('covers the answers of weak spots too', async () => {
    await savePreference(new LocalRepository(), 'quickRecall', play(['3B.10', 'Tendon', false]))
    open('/sheets/3B.10')
    await screen.findByRole('region', { name: 'Your weak spots' })
    fireEvent.click(screen.getByRole('button', { name: 'Cover the answers' }))
    expect(within(screen.getByRole('region', { name: 'Your weak spots' })).getByRole('button', { name: /Covered/ })).toBeInTheDocument()
  })

  it('points to the sheets that need work from the overview, and to the game when nothing was played', async () => {
    await savePreference(new LocalRepository(), 'quickRecall', play(['3B.10', 'Tendon', false]))
    open('/sheets')
    const weak = await screen.findByRole('region', { name: /facts you missed/ })
    expect(within(weak).getByRole('link', { name: /3B\.10.*1 missed/ })).toHaveAttribute('href', '/sheets/3B.10')
    cleanup()
    open('/sheets/4E.1')
    expect(await screen.findByText(/will stand out on this sheet/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Play Quick Recall' })).toHaveAttribute('href', '/quick-recall?pick=4E.1')
  })
})
