import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import { dailyTitle } from '@/features/cars/cars'
import { cardStep, carsStep, explainStep, lessonStep, nextOpen, questionStep, type AnswerFacts } from '@/features/day/day'
import { loadStep } from '@/features/day/load'
import { resetDay } from '@/features/day/store'
import { OUTLINES } from '@/features/learn/content/library'
import { EMPTY_LEARN, type LearnRecord } from '@/features/learn/progress'
import { learnSource } from '@/features/learn/source'
import { savePreference } from '@/lib/preferences'
import { todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

const TODAY = '2026-12-24'
const NOW = new Date(2026, 11, 24, 12).toISOString()
const BEFORE = new Date(2026, 11, 22, 12).toISOString()
const first = OUTLINES[0]
const learned = (ids: string[], at = NOW): LearnRecord => ({ ...EMPTY_LEARN, lessons: Object.fromEntries(ids.map((id) => [id, { done: at, slide: 0, best: [0, 0] as [number, number] }])) })
const answers = (o: Partial<AnswerFacts> = {}): AnswerFacts => ({ attempts: [], sets: [], carsIds: new Set(), ...o })
const attempt = (id: string, o: Partial<AnswerFacts['attempts'][number]> = {}) => ({ id, attempted_at: NOW, source: 'My file', question_ref: id, section_id: 'cp' as const, ...o })

beforeEach(() => {
  localStorage.clear()
  resetDay()
})

describe('the steps', () => {
  it('opens the next lesson, and one lesson finished today is enough', () => {
    const start = lessonStep({ rec: EMPTY_LEARN, subs: OUTLINES }, TODAY)
    expect(start).toMatchObject({ done: false, to: `/learn/lesson/${first.lessons[0].id}` })
    const id = first.lessons[0].id
    expect(lessonStep({ rec: learned([id], BEFORE), subs: OUTLINES }, TODAY)).toMatchObject({ done: false, to: `/learn/lesson/${first.lessons[1].id}` })
    expect(lessonStep({ rec: learned([id]), subs: OUTLINES }, TODAY)).toMatchObject({ done: true, status: '1 lesson done' })
  })

  it('asks you to explain the subtopic you learned last, and ticks only on a real check', () => {
    const rec = learned([first.lessons[0].id])
    const q = { kind: 'question' as const, body: '🗣️ Explain it back: Atoms\n\nIt goes', data: null, created_at: NOW }
    const a = { kind: 'answer' as const, body: '', data: { recall: { rating: 3, right: [], missing: [], wrong: [], follow_up: '' } }, created_at: new Date(2026, 11, 24, 12, 1).toISOString() }
    const open = explainStep({ rec, items: [q] }, TODAY)
    expect(open.done).toBe(false)
    expect(open.to).toMatch(/^\/tutor\?mode=recall&topic=.+/)
    expect(open.why).toContain(first.lessons[0].title)
    expect(explainStep({ rec, items: [q, a] }, TODAY).done).toBe(true)
    expect(explainStep({ rec, items: [q, a] }, '2026-12-25').done).toBe(false)
  })

  it('counts cards like the warm-up in Today’s Loop', () => {
    expect(cardStep({ dueCards: 0, dueFacts: 0, factDays: {}, reviews: [] }, TODAY).done).toBe(true)
    expect(cardStep({ dueCards: 50, dueFacts: 0, factDays: {}, reviews: [{ review: NOW }] }, TODAY)).toMatchObject({ done: false, status: '1/20 cards' })
  })

  it('keeps CARS answers out of the practice questions, tagged or not', () => {
    const nine = Array.from({ length: 9 }, (_, i) => attempt(`a${i}`))
    const f = answers({ attempts: [...nine, attempt('c1', { section_id: 'cars' }), attempt('c2', { section_id: null }), attempt('old', { attempted_at: BEFORE })], carsIds: new Set(['c2']) })
    expect(questionStep({ ...f, rec: EMPTY_LEARN, subs: OUTLINES }, TODAY)).toMatchObject({ done: false, status: '9/10 questions', to: '/mixed' })
    expect(carsStep(f, TODAY)).toMatchObject({ done: false, status: '2 answers so far' })
  })

  it('counts a course question once, whether it was logged, tried again, or both', () => {
    const [a, b] = first.questions
    const rec: LearnRecord = { ...EMPTY_LEARN, answers: { [a.id]: { first: true, last: true, tries: 1, at: NOW }, [b.id]: { first: false, last: true, tries: 2, at: NOW } } }
    const f = answers({ attempts: [attempt('x', { source: learnSource(1), question_ref: a.id })] })
    expect(questionStep({ ...f, rec, subs: OUTLINES }, TODAY).status).toBe('2/10 questions')
  })

  it('sends you to the questions of a subtopic whose lessons are done', () => {
    const rec = learned(first.lessons.map((l) => l.id), BEFORE)
    expect(questionStep({ ...answers(), rec, subs: OUTLINES }, TODAY)).toMatchObject({ to: `/learn/${first.code}/level/1`, other: { to: '/mixed' } })
  })

  it('ticks CARS on a finished passage and goes back to one you started', () => {
    const set = { id: 's1', title: dailyTitle(TODAY), status: 'in_progress' as const, completed_at: null }
    expect(carsStep(answers({ sets: [set] }), TODAY)).toMatchObject({ done: false, to: '/practice/s1' })
    expect(carsStep(answers({ sets: [{ ...set, status: 'done', completed_at: NOW }] }), TODAY).done).toBe(true)
    expect(carsStep(answers({ sets: [{ ...set, status: 'done', completed_at: BEFORE }] }), TODAY).done).toBe(false)
  })

  it('passes over done and skipped steps', () => {
    const steps = [lessonStep({ rec: learned([first.lessons[0].id]), subs: OUTLINES }, TODAY), explainStep({ rec: EMPTY_LEARN, items: [] }, TODAY), carsStep(answers(), TODAY)]
    expect(nextOpen(steps, [])?.id).toBe('explain')
    expect(nextOpen(steps, ['explain'])?.id).toBe('cars')
    expect(nextOpen(steps, ['explain', 'cars'])).toBeNull()
  })
})

describe('reading your records', () => {
  it('knows an untagged answer was CARS from its set', async () => {
    const repo = new LocalRepository()
    const question: NewPracticeQuestion = { question_type: 'passage', passage_title: null, passage: 'A passage', stem: 'Why?', options: ['a', 'b', 'c', 'd'], answer: 0, explanation: 'Because.', skill: null, category_codes: [], resource_id: null, cited_pages: [] }
    const set = await repo.createPracticeSet({ title: 'CARS · 1 passage from your files', origin: 'files' }, [question])
    const [saved] = await repo.listPracticeQuestions(set.id)
    const at = new Date().toISOString()
    const a = await repo.createAttempt({ is_correct: true, confidence: 'certain', attempted_at: at })
    await repo.answerPracticeQuestion(saved.id, { selected: 0, confidence: 'certain', is_correct: true, time_seconds: 60, attempt_id: a.id, answered_at: at })
    await repo.createAttempt({ is_correct: true, confidence: 'certain', attempted_at: at })
    expect((await loadStep(repo, 'cars', todayKey())).status).toBe('1 answer so far')
    expect((await loadStep(repo, 'questions', todayKey())).status).toBe('1/10 questions')
  })

  it('reads only the answers since a time', async () => {
    const repo = new LocalRepository()
    await repo.createAttempt({ is_correct: true, confidence: 'certain', attempted_at: BEFORE })
    await repo.createAttempt({ is_correct: true, confidence: 'certain', attempted_at: NOW })
    expect(await repo.listAttempts(new Date(2026, 11, 24).toISOString())).toHaveLength(1)
    expect(await repo.listAttempts()).toHaveLength(2)
  })

  it('says so when a step can’t be checked, and doesn’t tick it', async () => {
    const repo = new LocalRepository()
    repo.listFlashcards = () => Promise.reject(new Error('no table'))
    expect(await loadStep(repo, 'cards', todayKey())).toMatchObject({ done: false, status: 'Couldn’t check' })
  })
})

function renderApp(repo: LocalRepository, path = '/') {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Start my day', () => {
  const guide = () => screen.findByRole('region', { name: 'Start my day' })

  it('goes from Home through the steps, skipping one, and finishes', async () => {
    const user = userEvent.setup()
    const repo = new LocalRepository()
    renderApp(repo)
    await user.click(await screen.findByRole('button', { name: 'Start my day' }))
    const bar = await guide()
    expect(await within(bar).findByText(/Step 1 of 5/)).toBeInTheDocument()
    expect(await screen.findByRole('link', { name: 'Leave the lesson' })).toBeInTheDocument()

    // Skipping the lesson opens Explain it back; no cards are due, so practice comes after it.
    await user.click(await within(bar).findByRole('button', { name: 'Skip' }))
    expect(await within(bar).findByText(/Step 2 of 5/)).toBeInTheDocument()
    expect(await screen.findByRole('tab', { name: /Explain it back/ })).toHaveAttribute('aria-selected', 'true')
    await user.click(await within(bar).findByRole('button', { name: 'Skip' }))
    expect(await within(bar).findByText(/Step 4 of 5/)).toBeInTheDocument()
    await user.click(await within(bar).findByRole('button', { name: 'Skip' }))
    expect(await within(bar).findByText(/Step 5 of 5/)).toBeInTheDocument()
    await user.click(await within(bar).findByRole('button', { name: 'Skip' }))
    await user.click(await within(bar).findByRole('link', { name: 'Finish' }))
    expect(await screen.findByText(/You skipped 4 steps/)).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Start my day' })).toBeNull()
  })

  it('offers the next step once a lesson is done, with the topic filled in', async () => {
    const user = userEvent.setup()
    const repo = new LocalRepository()
    await savePreference(repo, 'learn', learned([first.lessons[0].id], new Date().toISOString()))
    localStorage.setItem('mcat-os:start-my-day', JSON.stringify({ day: todayKey(), current: 'lesson', skipped: [] }))
    renderApp(repo, '/learn')
    await user.click(await within(await guide()).findByRole('button', { name: /Next: Explain it back/ }))
    await waitFor(() => expect(screen.getByLabelText('Topic')).not.toHaveValue(''))
  })

  it('forgets yesterday’s place and can be put away', async () => {
    localStorage.setItem('mcat-os:start-my-day', JSON.stringify({ day: '2020-01-01', current: 'cars', skipped: ['lesson'] }))
    const user = userEvent.setup()
    renderApp(new LocalRepository())
    await user.click(await screen.findByRole('button', { name: 'Start my day' }))
    await user.click(within(await guide()).getByRole('button', { name: 'Hide the guide' }))
    expect(screen.queryByRole('region', { name: 'Start my day' })).toBeNull()
  })
})
