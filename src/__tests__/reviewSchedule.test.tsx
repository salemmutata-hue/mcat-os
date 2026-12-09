import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { ResourceSection } from '@/data/types'
import { ReviewSchedulePage } from '@/features/planner/ReviewSchedulePage'
import { buildSchedule, learnedCodes, orderAreas, publishersInLibrary, SCHEDULE_NOTE, type BookResource, type ScheduleOptions } from '@/features/planner/schedule'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const sec = (o: Partial<ResourceSection>): ResourceSection => ({
  id: 'x', resource_id: 'k', user_id: 'u', start_page: 1, end_page: 20, heading: null, category_codes: ['1A'], tagged_by: 'ai', model: null, created_at: '', ...o,
})
const book = (id: string, title: string, kind: BookResource['kind'] = 'textbook'): BookResource => ({ id, title, kind, folder_path: null, subject: null })

const base: ScheduleOptions = {
  start: '2026-12-14', // a Monday
  days: 7,
  restDays: [0],
  minutesPerDay: 120,
  pagesPerHour: 20,
  codes: ['1A'],
  order: 'mixed',
  publisher: 'any',
  cars: false,
  flashcards: false,
}

describe('content review schedule', () => {
  it('orders areas in AAMC order, mixed or one section at a time', () => {
    expect(orderAreas(['6A', '4A', '1B', '1A', '5A'], 'mixed')).toEqual(['1A', '4A', '6A', '1B', '5A'])
    expect(orderAreas(['6A', '4A', '1B', '1A'], 'section')).toEqual(['1A', '1B', '4A', '6A'])
  })

  it('reads real page ranges from one book, splits long chapters to fit the day, then practises', () => {
    const books = [book('k', 'Kaplan Biochemistry'), book('p', 'Princeton Biochem'), book('q', 'UWorld 题目', 'question_bank')]
    const sections = [
      sec({ resource_id: 'k', start_page: 1, end_page: 50, heading: 'Amino acids' }),
      sec({ resource_id: 'p', start_page: 5, end_page: 10 }),
      sec({ resource_id: 'q', start_page: 1, end_page: 400 }),
    ]
    const s = buildSchedule(base, sections, books, [])
    // 50 pages at 20/hour = 150 min; 120 a day → 40 pages on day 1, 10 pages + practice on day 2.
    expect(s.tasks.map((t) => [t.task.scheduled_date, t.task.title, t.task.resource_note])).toEqual([
      ['2026-12-14', 'Read 1A: Structure and function of proteins and their constituent am…', 'Kaplan Biochemistry pp. 1–40 (Amino acids)'],
      ['2026-12-15', 'Read 1A: Structure and function of proteins and their constituent am…', 'Kaplan Biochemistry pp. 41–50 (Amino acids)'],
      ['2026-12-15', '10 practice questions on 1A', 'Practice Sets → 1A'],
    ])
    expect(s.tasks[0].task.estimated_minutes).toBe(120)
    expect(s.tasks.every((t) => t.task.notes?.includes(SCHEDULE_NOTE))).toBe(true)
    expect(s.overflowDays).toBe(0)
  })

  it('prefers the chosen publisher, falls back honestly, skips rest days and adds daily blocks', () => {
    const books = [book('k', 'Kaplan Biology'), book('e', 'Examkrackers Biology')]
    const sections = [sec({ resource_id: 'k', category_codes: ['1A'], end_page: 10 }), sec({ resource_id: 'e', category_codes: ['1A', '2A'], end_page: 30 })]
    const s = buildSchedule({ ...base, codes: ['1A', '2A', '4A'], publisher: 'kaplan', start: '2026-12-19', cars: true, flashcards: true, minutesPerDay: 90 }, sections, books, [])
    expect(s.fallback).toEqual(['2A'])
    expect(s.noReading).toEqual(['4A'])
    const notes = s.tasks.filter((t) => t.task.task_type === 'content_review').map((t) => t.task.resource_note)
    expect(notes[0]).toBe('Kaplan Biology pp. 1–10')
    expect(notes.some((n) => n?.startsWith('No chapter in your library is tagged 4A'))).toBe(true)
    // Examkrackers pp. 1–30 is tagged 1A and 2A: read once, for 2A.
    const ek = s.tasks.filter((t) => t.task.resource_note?.startsWith('Examkrackers'))
    expect(ek.length).toBeGreaterThan(0)
    expect(ek.every((t) => t.key.startsWith('2A:'))).toBe(true)
    expect(s.usedDays).not.toContain('2026-12-20') // Sunday
    for (const d of s.usedDays) {
      const day = s.tasks.filter((t) => t.task.scheduled_date === d)
      expect(day.map((t) => t.task.task_type)).toEqual(expect.arrayContaining(['flashcards', 'cars_passages']))
      expect(day.reduce((a, t) => a + (t.task.estimated_minutes ?? 0), 0)).toBeLessThanOrEqual(90)
    }
  })

  it('recaps pages already read for an earlier area instead of saying there is nothing', () => {
    const s = buildSchedule({ ...base, codes: ['1A', '1D'] }, [sec({ category_codes: ['1A', '1D'], end_page: 10 })], [book('k', 'Kaplan Biochemistry')], [])
    expect(s.noReading).toEqual([])
    const recap = s.tasks.find((t) => t.task.title.startsWith('Recap 1D'))!
    expect(recap.task.resource_note).toBe('Already read for an earlier area: Kaplan Biochemistry pp. 1–10. Skim it again with 1D in mind.')
  })

  it('reports days past the window and days too short for content', () => {
    const sections = [sec({ end_page: 200 })]
    const s = buildSchedule({ ...base, days: 3, restDays: [] }, sections, [book('k', 'Kaplan')], [])
    expect(s.overflowDays).toBe(3) // 200 pages = 600 min + 25 practice → 6 days of 120
    expect(s.windowEnd).toBe('2026-12-16')
    const short = buildSchedule({ ...base, minutesPerDay: 60, cars: true, flashcards: true }, sections, [book('k', 'Kaplan')], [])
    expect(short.tasks).toEqual([])
    expect(short.dailyContentMinutes).toBeLessThan(15)
  })

  it('knows learned areas and the publishers in the library', () => {
    const topics = [
      { id: 't1', subject: null, category_codes: ['1A'], learned_at: '2026-12-01' },
      { id: 't2', subject: null, category_codes: ['1B'], learned_at: null },
      { id: 't3', subject: null, category_codes: ['1B'], learned_at: '2026-12-01' },
    ]
    expect([...learnedCodes(topics)]).toEqual(['1A'])
    const pubs = publishersInLibrary([sec({ resource_id: 'k', category_codes: ['1A', '1B'] }), sec({ resource_id: 'x', category_codes: ['1A'] })], [book('k', 'Kaplan Biology'), book('x', 'My notes')])
    expect(pubs).toEqual([{ id: 'kaplan', name: 'Kaplan', areas: 2 }, { id: 'other', name: 'Other books', areas: 1 }])
  })
})

function renderPage(repo: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={['/planner/review-schedule']}>
            <Routes>
              <Route path="/planner/review-schedule" element={<ReviewSchedulePage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Content review schedule page', () => {
  it('previews a schedule from your books and adds it to the planner, replacing an earlier one on request', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'Kaplan Biochemistry', kind: 'textbook', url: 'https://example.com/k' })
    await repo.saveSections(r.id, [{ start_page: 3, end_page: 12, heading: 'Amino acids', category_codes: ['1A'] }])
    await repo.createTask({ title: 'Old schedule task', scheduled_date: '2099-01-01', notes: SCHEDULE_NOTE })

    renderPage(repo)
    fireEvent.click(await screen.findByRole('button', { name: 'None' }))
    expect(screen.getByText('Tick at least one area to build a schedule.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: /^1A Structure and function of proteins/ }))
    expect(await screen.findByText('Kaplan Biochemistry pp. 3–12 (Amino acids)')).toBeInTheDocument()
    expect(screen.getByText('10 practice questions on 1A')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('checkbox', { name: /Remove those 1 first/ }))
    const add = screen.getByRole('button', { name: /Add \d+ tasks to my plan/ })
    const count = Number(add.textContent!.match(/Add (\d+)/)![1])
    fireEvent.click(add)
    expect(await screen.findByText(new RegExp(`Added ${count} tasks to your planner`))).toBeInTheDocument()
    await waitFor(async () => {
      const titles = (await repo.listTasks()).map((t) => t.title)
      expect(titles).not.toContain('Old schedule task')
      expect(titles).toContain('10 practice questions on 1A')
      expect(titles).toHaveLength(count)
    })
  })
})
