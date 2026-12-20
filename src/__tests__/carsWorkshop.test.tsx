import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { TrainingEntry } from '@/data/types'
import { AuthorChairPage } from '@/features/cars/AuthorChairPage'
import { TrapTrainingPage } from '@/features/cars/TrapTrainingPage'
import { CARS_TRAP_IDS, loadRounds, roundFromAi, saveRound, sortDeck, trapStats, weakestTrap } from '@/features/cars/workshop'
import { BUILT_IN } from '@/features/cars/workshopContent'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const flat = (s: string) => s.replace(/\s+/g, ' ')

describe('built-in CARS workshop content', () => {
  it('is well formed: lines are quoted from the passage, one supported answer per trap question, every trap used', () => {
    const used = new Set<string>()
    for (const p of BUILT_IN) {
      expect(p.chair.length).toBeGreaterThanOrEqual(3)
      for (const c of p.chair) {
        expect(c.options).toHaveLength(4)
        expect(c.answer).toBeGreaterThanOrEqual(0)
        expect(c.answer).toBeLessThan(4)
        expect(flat(p.text)).toContain(flat(c.line))
      }
      for (const q of p.traps) {
        expect(q.choices).toHaveLength(4)
        expect(q.choices.filter((c) => c.trap === null)).toHaveLength(1)
        for (const c of q.choices) if (c.trap) used.add(c.trap)
      }
    }
    expect([...used].sort()).toEqual([...CARS_TRAP_IDS].sort())
    const ids = BUILT_IN.flatMap((p) => [...p.chair.map((c) => c.id), ...p.traps.map((t) => t.id)])
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('workshop logic', () => {
  it('keeps only well-formed AI items and saves rounds on this device', () => {
    const r = roundFromAi({ passage_title: 'X', passage: 'Text.', chair: [{ scenario: 's', options: ['a', 'b', 'c', 'd'], answer: 2, why: 'w', line: '' }, { scenario: 's', options: ['a'], answer: 0 }], traps: [{ stem: 'q', choices: [{ text: 'a', trap: null }, { text: 'b', trap: 'extreme' }, { text: 'c', trap: 'scope_shift' }, { text: 'd', trap: 'contradicts' }] }, { stem: 'q', choices: [{ text: 'a', trap: null }, { text: 'b', trap: null }, { text: 'c' }, { text: 'd' }] }] }, 'ai-1')!
    expect(r.chair).toHaveLength(1)
    expect(r.traps).toHaveLength(1)
    expect(roundFromAi({ passage: 'Text.', chair: [], traps: [] }, 'x')).toBeNull()
    saveRound(r)
    expect(loadRounds().map((x) => x.id)).toEqual(['ai-1'])
  })

  it('counts spotted traps, falls, confusions and the weakest trap', () => {
    const e = (data: Record<string, unknown>, i: number): TrainingEntry => ({ id: String(i), user_id: 'u', kind: 'cars_trap', attempt_id: null, question_ref: 'q', created_at: '2026-12-20T00:00:00Z', data })
    const log = [
      e({ itemId: 'a', mode: 'question', right: false, fellFor: 'extreme', calls: [{ actual: null, called: 'extreme' }, { actual: 'scope_shift', called: 'scope_shift' }, { actual: 'half_right', called: 'contradicts' }] }, 1),
      e({ itemId: 'b', mode: 'sort', calls: [{ actual: 'half_right', called: 'contradicts' }] }, 2),
      e({ itemId: 'c', mode: 'sort', calls: [{ actual: null, called: null }] }, 3),
    ]
    const s = trapStats(log)
    expect(s.questions).toBe(1)
    expect(s.right).toBe(0)
    expect(s.rows.find((r) => r.trap === 'half_right')).toMatchObject({ seen: 2, spotted: 0, confusedWith: 'contradicts' })
    expect(s.rows.find((r) => r.trap === 'extreme')).toMatchObject({ fell: 1 })
    expect(s.validSeen).toBe(2)
    expect(s.validSpotted).toBe(1)
    expect(weakestTrap(s.rows)?.trap).toBe('extreme')
    const deck = sortDeck(BUILT_IN, 'half_right', () => 0.3)
    expect(deck[0].choice.trap).toBe('half_right')
    expect(deck).toHaveLength(BUILT_IN.reduce((n, p) => n + p.traps.length * 4, 0))
  })
})

function renderPage(node: React.ReactNode, repo = new LocalRepository()) {
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter>{node}</MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
  return repo
}

describe("Author's chair page", () => {
  it('shows a scenario, reveals the author’s likely response and logs the pick', async () => {
    const repo = renderPage(<AuthorChairPage />)
    expect(await screen.findByText(/violin museum lets visiting musicians/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Object: any handling/ }))
    expect(await screen.findByText(/The author would more likely pick A/)).toBeInTheDocument()
    await waitFor(async () => expect(await repo.listTraining('author_chair')).toHaveLength(1))
    expect((await repo.listTraining('author_chair'))[0].data).toMatchObject({ itemId: 'museum-1', selected: 1, answer: 0, source: 'builtin' })
    fireEvent.click(screen.getByRole('button', { name: /Next scenario/ }))
    expect(screen.getByText(/ceremonial drum/)).toBeInTheDocument()
  })
})

describe('CARS trap training page', () => {
  it('asks for the answer, then each wrong choice’s trap, then checks and logs', async () => {
    const repo = renderPage(<TrapTrainingPage rand={() => 0.5} />)
    expect(await screen.findByText('The author’s main point is that:')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /museums should, where/ }))
    fireEvent.click(screen.getAllByRole('radio', { name: /Extreme answer/ })[0])
    fireEvent.click(screen.getAllByRole('radio', { name: /Partly correct/ })[1])
    expect(screen.getByRole('button', { name: 'Name 1 more' })).toBeDisabled()
    fireEvent.click(screen.getAllByRole('radio', { name: /Outside knowledge/ })[2])
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    await waitFor(async () => expect(await repo.listTraining('cars_trap')).toHaveLength(1))
    const [entry] = await repo.listTraining('cars_trap')
    expect(entry.data).toMatchObject({ mode: 'question', right: true, fellFor: null, calls: [{ actual: 'extreme', called: 'extreme' }, { actual: 'half_right', called: 'half_right' }, { actual: 'outside_knowledge', called: 'outside_knowledge' }] })
    expect((await screen.findAllByText(/Spotted 1\/1/)).length).toBe(3)
  })

  it('sorts single choices', async () => {
    const repo = renderPage(<TrapTrainingPage rand={() => 0.5} />)
    fireEvent.click(await screen.findByRole('tab', { name: /Trap sorter/ }))
    fireEvent.click(screen.getByRole('radio', { name: /Supported/ }))
    await waitFor(async () => expect(await repo.listTraining('cars_trap')).toHaveLength(1))
    expect(screen.getByRole('button', { name: /Next choice/ })).toBeEnabled()
  })
})
