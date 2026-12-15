import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { CASES, STEP_INFO, type StepKind } from '@/features/research/cases'
import { ResearchRoomPage } from '@/features/research/ResearchRoomPage'
import { cleanHistory, isRight, levelOpen, stepProfile, weakestStep, withAnswer, type Answer } from '@/features/research/research'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const ORDER = Object.keys(STEP_INFO) as StepKind[]
const rightAnswer = (t: (typeof CASES)[number]['steps'][number]['task']): Answer =>
  t.type === 'sort' ? t.items.map((i) => i.bucket) : t.type === 'multi' ? t.correct : t.answer

describe('research studies', () => {
  it('every study has the ten steps in order with valid answers', () => {
    expect(new Set(CASES.map((c) => c.id)).size).toBe(CASES.length)
    for (const c of CASES) {
      expect(c.steps.map((s) => s.kind), c.id).toEqual(ORDER)
      expect(c.figure.chart ?? c.figure.table, c.id).toBeTruthy()
      for (const code of c.codes) expect(CONTENT_CATEGORIES.map((x) => x.code), `${c.id} ${code}`).toContain(code)
      for (const s of c.steps) {
        const t = s.task
        if (t.type === 'tap') expect(t.answer).toBeLessThan(c.background.length)
        if (t.type === 'choice') {
          expect(t.answer).toBeLessThan(t.choices.length)
          expect(new Set(t.choices).size).toBe(t.choices.length)
          if (t.sketches) expect(t.sketches).toHaveLength(t.choices.length)
        }
        if (t.type === 'sort') for (const it of t.items) expect(it.bucket).toBeLessThan(t.buckets.length)
        if (t.type === 'multi') {
          expect(t.correct.length).toBeGreaterThan(0)
          expect(t.correct.length).toBeLessThan(t.options.length)
          for (const k of t.correct) expect(k).toBeLessThan(t.options.length)
        }
        expect(isRight(t, rightAnswer(t)), `${c.id} ${s.kind}`).toBe(true)
      }
    }
  })

  it('has studies on every level and the predict step comes before the figure', () => {
    for (const l of [1, 2, 3]) expect(CASES.some((c) => c.level === l)).toBe(true)
    expect(ORDER.indexOf('predict')).toBe(5)
    expect(ORDER.indexOf('figure')).toBe(6)
  })

  it('grades multi-select and sorting exactly', () => {
    const multi = { type: 'multi' as const, options: ['a', 'b', 'c'], correct: [0, 2] }
    expect(isRight(multi, [2, 0])).toBe(true)
    expect(isRight(multi, [0])).toBe(false)
    expect(isRight(multi, [0, 1, 2])).toBe(false)
    const sort = { type: 'sort' as const, buckets: ['x', 'y'], items: [{ text: 'p', bucket: 0 }, { text: 'q', bucket: 1 }] }
    expect(isRight(sort, [0, 1])).toBe(true)
    expect(isRight(sort, [0, 0])).toBe(false)
  })

  it('cleans stored history and only counts real answers', () => {
    const c = CASES[0]
    const h = cleanHistory({ [c.id]: { answers: [c.steps[0].task.type === 'tap' ? 0 : 0, 'bad', 1], done: '2026-12-15' }, nope: { answers: [0] }, [CASES[1].id]: 'x' })
    expect(Object.keys(h)).toEqual([c.id])
    expect(h[c.id].answers).toEqual([0])
    expect(h[c.id].done).toBeUndefined()
    const p = stepProfile(h)
    expect(p[0]).toMatchObject({ kind: 'background', total: 1 })
    expect(p.slice(1).every((x) => x.total === 0)).toBe(true)
    expect(weakestStep(p)).toBeNull()
  })

  it('saves answers in order, marks a study done and opens the next level', () => {
    const c = CASES.find((x) => x.level === 1)!
    let h = {}
    expect(levelOpen(2, h)).toBe(false)
    // Skipping ahead is ignored.
    expect(withAnswer(h, c, 3, 0, '2026-12-15')).toBe(h)
    c.steps.forEach((s, i) => { h = withAnswer(h, c, i, rightAnswer(s.task), '2026-12-15') })
    expect(cleanHistory(h)[c.id]).toMatchObject({ done: '2026-12-15' })
    expect(levelOpen(2, h)).toBe(true)
    expect(levelOpen(3, h)).toBe(false)
  })
})

describe('Research Room page', () => {
  it('works a study through all ten steps and saves every answer', async () => {
    const repo = new LocalRepository()
    const c = CASES.find((x) => x.level === 1)!
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}>
        <MemoryRouter initialEntries={[`/research?study=${c.id}`]}><ResearchRoomPage /></MemoryRouter>
      </DataProvider></AuthProvider></ThemeProvider>,
    )
    await screen.findByRole('heading', { name: new RegExp(c.title) })
    // The results stay hidden until the prediction step is answered.
    expect(screen.getByText(/The results appear after you predict them/)).toBeInTheDocument()

    for (const [i, s] of c.steps.entries()) {
      await screen.findByText(`Step ${i + 1} of 10`)
      const t = s.task
      if (t.type === 'tap') fireEvent.click(screen.getByRole('button', { name: c.background[t.answer] }))
      if (t.type === 'choice') fireEvent.click(screen.getAllByRole('button', { name: new RegExp(`^${'ABCDEF'[t.answer]}\\.`) })[0])
      if (t.type === 'sort') {
        t.items.forEach((it) => fireEvent.click(within(screen.getByRole('radiogroup', { name: it.text })).getByRole('radio', { name: t.buckets[it.bucket] })))
        fireEvent.click(screen.getByRole('button', { name: 'Check' }))
      }
      if (t.type === 'multi') {
        t.correct.forEach((k) => fireEvent.click(screen.getByRole('checkbox', { name: new RegExp(t.options[k].slice(0, 20).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) })))
        fireEvent.click(screen.getByRole('button', { name: 'Check' }))
      }
      await screen.findByText(/✅ Right\./)
      if (i < c.steps.length - 1) fireEvent.click(screen.getByRole('button', { name: /^Next: / }))
    }
    expect(await screen.findByText('🎓 Study complete: 10/10 steps right')).toBeInTheDocument()
    await waitFor(async () => {
      const saved = cleanHistory((await repo.getProfile())?.preferences?.researchRoom)
      expect(saved[c.id].answers).toHaveLength(10)
      expect(saved[c.id].done).toBeTruthy()
    })
  })

  it('shows locked levels and an empty profile before any answers', async () => {
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={new LocalRepository()}>
        <MemoryRouter initialEntries={['/research']}><ResearchRoomPage /></MemoryRouter>
      </DataProvider></AuthProvider></ThemeProvider>,
    )
    expect(await screen.findByText(/Start a study to see which steps/)).toBeInTheDocument()
    expect(screen.getByText('Finish any Level 1 study to open this level.')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Locked/ }).length).toBe(CASES.filter((c) => c.level > 1).length)
  })
})
