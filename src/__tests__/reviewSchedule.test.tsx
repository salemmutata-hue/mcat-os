import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { ResourceSection, StudyTask } from '@/data/types'
import { ReviewSchedulePage } from '@/features/planner/ReviewSchedulePage'
import { areaOfTask, buildSchedule, learnedCodes, orderAreas, planUpdate, progressFrom, publishersInLibrary, SCHEDULE_NOTE, subtopicOfTask, type BookResource, type ScheduleOptions } from '@/features/planner/schedule'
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

describe('updating a plan', () => {
  const task = (o: Partial<StudyTask>): StudyTask => ({
    id: Math.random().toString(36), user_id: 'u', title: 'T', subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
    scheduled_date: '2026-12-14', estimated_minutes: 60, actual_minutes: null, resource_note: null, notes: SCHEDULE_NOTE, completed_at: null, created_at: '', updated_at: '', ...o,
  })

  it('reads what finished schedule tasks covered', () => {
    const p = progressFrom([
      task({ title: 'Read 1A: Proteins', resource_note: 'Kaplan Biochemistry pp. 1–10 (Amino acids)', status: 'done' }),
      task({ title: 'Read 1A: Proteins', resource_note: 'Kaplan Biochemistry pp. 11–20', status: 'todo' }),
      task({ title: '10 practice questions on 4A', status: 'done' }),
      task({ title: 'Read 2A: Cells', resource_note: 'Other pp. 1–5', status: 'done', notes: null }),
    ])
    expect([...p.pagesRead.get('Kaplan Biochemistry')!]).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
    expect(p.pagesRead.has('Other')).toBe(false)
    expect([...p.practiced]).toEqual(['4A'])
    expect(areaOfTask('Read 1A: Proteins')).toBe('1A')
    expect(areaOfTask('10 practice questions on 4A')).toBe('4A')
    expect(areaOfTask('Flashcards: due reviews and new cards')).toBeNull()
  })

  it('skips read pages and done practice, and leaves time your own tasks take', () => {
    const books = [book('k', 'Kaplan Biochemistry')]
    const sections = [sec({ resource_id: 'k', category_codes: ['1A'], start_page: 1, end_page: 20 }), sec({ resource_id: 'k', category_codes: ['4A'], start_page: 30, end_page: 34 })]
    const progress = progressFrom([
      task({ title: 'Read 1A: x', resource_note: 'Kaplan Biochemistry pp. 1–10', status: 'done' }),
      task({ title: 'Read 4A: x', resource_note: 'Kaplan Biochemistry pp. 30–34', status: 'done' }),
      task({ title: '10 practice questions on 4A', status: 'done' }),
    ])
    const s = buildSchedule({ ...base, codes: ['1A', '4A'], progress, busy: { '2026-12-14': 60 } }, sections, books, [])
    const notes = s.tasks.map((t) => t.task.resource_note)
    expect(notes.filter((n) => n?.startsWith('Kaplan'))).toEqual(['Kaplan Biochemistry pp. 11–20'])
    expect(s.tasks.map((t) => t.task.title)).not.toContain('10 practice questions on 4A')
    expect(s.tasks.map((t) => t.task.title)).toContain('10 practice questions on 1A')
    const firstDay = s.tasks.filter((t) => t.task.scheduled_date === s.usedDays[0]).reduce((a, t) => a + (t.task.estimated_minutes ?? 0), 0)
    expect(firstDay).toBeLessThanOrEqual(base.minutesPerDay - 60 + 5)
  })

  it('moves matching unfinished tasks, adds new ones and removes dropped ones', () => {
    const keep = task({ id: 'keep', title: '10 practice questions on 1A', scheduled_date: '2026-12-20', estimated_minutes: 25 })
    const same = task({ id: 'same', title: 'Read 1A: x', resource_note: 'K pp. 1–5', scheduled_date: '2026-12-14', estimated_minutes: 15 })
    const gone = task({ id: 'gone', title: 'Read 9Z: old', scheduled_date: '2026-12-01' })
    const done = task({ id: 'done', title: 'Read 1A: x', resource_note: 'K pp. 1–5', status: 'done' })
    const mine = task({ id: 'mine', title: '10 practice questions on 1A', notes: null })
    const next = [
      { key: 'a', task: { title: 'Read 1A: x', resource_note: 'K pp. 1–5', scheduled_date: '2026-12-14', estimated_minutes: 15 } },
      { key: 'b', task: { title: '10 practice questions on 1A', scheduled_date: '2026-12-15', estimated_minutes: 25 } },
      { key: 'c', task: { title: 'Read 4A: y', resource_note: 'K pp. 6–9', scheduled_date: '2026-12-16', estimated_minutes: 15 } },
    ]
    const u = planUpdate([keep, same, gone, done, mine], next)
    expect(u.unchanged).toBe(1)
    expect(u.moves).toEqual([{ id: 'keep', scheduled_date: '2026-12-15', estimated_minutes: 25 }])
    expect(u.adds.map((t) => t.title)).toEqual(['Read 4A: y'])
    expect(u.removes.map((t) => t.id)).toEqual(['gone'])
  })
})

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

describe('content review broken into Content Map subtopics', () => {
  const opts = (over: Partial<ScheduleOptions> = {}): ScheduleOptions => ({ start: '2099-03-02', days: 60, restDays: [], minutesPerDay: 240, pagesPerHour: 20, codes: ['1A', '5D'], order: 'roadmap', publisher: 'any', cars: false, flashcards: false, breakdown: true, ...over })

  it('gives each AAMC subtopic its own task, in Knowledge Map order, then the area practice set', () => {
    const s = buildSchedule(opts(), [], [], [])
    const titles = s.tasks.map((t) => t.task.title)
    // Areas follow the Knowledge Map road map; subtopics follow the outline inside each area.
    const areaOrder = [...new Set(titles.filter((t) => t.startsWith('Learn ')).map((t) => t.slice(6, 8)))]
    expect(areaOrder).toEqual(orderAreas(['1A', '5D'], 'roadmap'))
    const a = titles.filter((t) => t.startsWith('Learn 1A.'))
    expect(a).toEqual(['Learn 1A.1: Amino Acids', 'Learn 1A.2: Protein Structure', 'Learn 1A.3: Nonenzymatic Protein Function', 'Learn 1A.4: Enzyme Structure and Function', 'Learn 1A.5: Control of Enzyme Activity'])
    expect(titles.indexOf('10 practice questions on 1A')).toBeGreaterThan(titles.indexOf('Learn 1A.5: Control of Enzyme Activity'))
    expect(s.tasks.find((t) => t.task.title.startsWith('Learn 1A.4'))!.task.notes).toMatch(/AAMC 1A\.4/)
    expect(subtopicOfTask('Learn 1A.4: Enzyme Structure and Function')).toBe('1A.4')
    expect(s.noReading).toEqual(expect.arrayContaining(['1A', '5D']))
  })

  it('lists the area reading on its first subtopic and skips subtopics already practicing or ready', () => {
    const books = [{ id: 'b', title: 'Kaplan Biochemistry', kind: 'textbook', folder_path: null, subject: null }] as BookResource[]
    const sections = [{ id: 's', resource_id: 'b', user_id: 'u', start_page: 3, end_page: 40, heading: 'Amino acids', category_codes: ['1A'], tagged_by: 'user', model: null, created_at: '' }] as ResourceSection[]
    const topics = [{ id: 't', subject: null, category_codes: ['1A'], learned_at: null, outline_code: '1A.1', study_status: 'review' as const }]
    const s = buildSchedule(opts({ codes: ['1A'] }), sections, books, topics)
    const learn = s.tasks.filter((t) => t.task.title.startsWith('Learn 1A.'))
    expect(learn.map((t) => t.task.title)).not.toContain('Learn 1A.1: Amino Acids')
    expect(learn[0].task.resource_note).toMatch(/Reading for 1A: Kaplan Biochemistry pp\. 3–40/)
    expect(learn[1].task.resource_note).toMatch(/Keep going/)
    // Reading time is shared out by how much each subtopic lists (38 pages at 20/h ≈ 114 min in all).
    const total = learn.reduce((a, t) => a + (t.task.estimated_minutes ?? 0), 0)
    expect(total).toBeGreaterThanOrEqual(100)
  })
})

describe('Content review schedule page', () => {
  it('updates an existing plan instead of doubling it, and a second update changes nothing', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'Kaplan Biochemistry', kind: 'textbook', url: 'https://example.com/k' })
    await repo.saveSections(r.id, [{ start_page: 3, end_page: 12, heading: 'Amino acids', category_codes: ['1A'] }])
    await repo.createTask({ title: 'Old schedule task', scheduled_date: '2099-01-01', notes: SCHEDULE_NOTE })
    await repo.createTask({ title: 'My own task', scheduled_date: '2099-01-01' })

    const { unmount } = renderPage(repo)
    expect(await screen.findByText('You already have a plan')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /Update it/ })).toBeChecked()
    fireEvent.click(await screen.findByRole('button', { name: 'None' }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Break areas into AAMC subtopics/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /^1A Structure and function of proteins/ }))
    expect(await screen.findByText('Kaplan Biochemistry pp. 3–12 (Amino acids)')).toBeInTheDocument()
    expect(screen.getByText(/1 old unfinished task the new order no longer needs/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Update my plan/ }))
    expect(await screen.findByText(/Plan updated: 0 moved, \d+ added, 1 old unfinished removed/)).toBeInTheDocument()
    const after = (await repo.listTasks()).map((t) => t.title)
    expect(after).not.toContain('Old schedule task')
    expect(after).toContain('My own task')
    expect(after).toContain('10 practice questions on 1A')
    unmount()

    // Same choices again: everything matches, so nothing would change.
    renderPage(repo)
    fireEvent.click(await screen.findByRole('button', { name: 'None' }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Break areas into AAMC subtopics/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /^1A Structure and function of proteins/ }))
    expect(await screen.findByText(/0 new tasks/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Update my plan/ })).toBeDisabled()
    expect(await repo.listTasks()).toHaveLength(after.length)
  })

  it('can still add a separate plan next to the current one', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'Kaplan Biochemistry', kind: 'textbook', url: 'https://example.com/k' })
    await repo.saveSections(r.id, [{ start_page: 3, end_page: 12, heading: 'Amino acids', category_codes: ['1A'] }])
    await repo.createTask({ title: 'Old schedule task', scheduled_date: '2099-01-01', notes: SCHEDULE_NOTE })
    renderPage(repo)
    fireEvent.click(await screen.findByRole('radio', { name: /Add a separate plan/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'None' }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Break areas into AAMC subtopics/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /^1A Structure and function of proteins/ }))
    const add = await screen.findByRole('button', { name: /Add \d+ tasks to my plan/ })
    const count = Number(add.textContent!.match(/Add (\d+)/)![1])
    fireEvent.click(add)
    expect(await screen.findByText(new RegExp(`Added ${count} tasks to your planner`))).toBeInTheDocument()
    await waitFor(async () => expect(await repo.listTasks()).toHaveLength(count + 1))
  })
})
