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
    for (const [code, tables] of Object.entries(TABLES)) {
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
