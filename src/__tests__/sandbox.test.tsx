import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LOCAL_USER_ID, LocalRepository } from '@/data/localRepository'
import { isSandboxOn, sandboxDbKey, setSandboxOn, wipeSandbox } from '@/data/sandbox'
import { SandboxBlockedError, SandboxRepository } from '@/data/sandboxRepository'
import type { Repository } from '@/data/repository'
import type { FlashcardSchedule, NewPracticeQuestion } from '@/data/types'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const nq = (stem: string): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [],
})

async function seedReal() {
  const real = new LocalRepository()
  await real.updateProfile({ target_score: 515, preferences: { personal: { tint: 3 }, lab: { done: 4 }, dataDrills: { x: 1 } } })
  await real.createSession({ activity_type: 'reading', started_at: new Date().toISOString(), actual_minutes: 30 })
  await real.createAttempt({ is_correct: true, confidence: 'certain' })
  const topic = await real.createTopic({ name: 'Amino acids', category_codes: ['1A'] })
  const note = await real.createNote({ title: 'Real note', body: 'b' })
  const [card] = await real.createFlashcards([{ front: 'F', back: 'B' }])
  return { real, topic, note, card }
}

const sandboxOf = (real: LocalRepository) => new SandboxRepository(real, sandboxDbKey(null))

describe('sandbox repository', () => {
  it('keeps study activity apart from the real records', async () => {
    const { real } = await seedReal()
    const box = sandboxOf(real)
    expect(await box.listSessions()).toHaveLength(0)
    expect(await box.listAttempts()).toHaveLength(0)

    await box.createSession({ activity_type: 'practice_questions', started_at: new Date().toISOString(), actual_minutes: 45 })
    await box.createAttempt({ is_correct: false, confidence: 'guessed' })
    const set = await box.createPracticeSet({ title: 'Test set' }, [nq('Q1?')])
    const [q] = await box.listPracticeQuestions(set.id)
    await box.answerPracticeQuestion(q.id, { selected: 0, confidence: 'guessed', is_correct: false, time_seconds: 20, attempt_id: null, answered_at: new Date().toISOString() })
    await box.createExam({ title: 'Sim', sections: ['cars'], set_ids: [set.id] })

    expect(await box.listSessions()).toHaveLength(1)
    expect(await box.listAnsweredPracticeQuestions()).toHaveLength(1)
    // Real data is exactly as it was.
    expect(await real.listSessions()).toHaveLength(1)
    expect((await real.listSessions())[0].actual_minutes).toBe(30)
    expect(await real.listAttempts()).toHaveLength(1)
    expect(await real.listPracticeSets()).toHaveLength(0)
    expect(await real.listExams()).toHaveLength(0)
  })

  it('copies settings once, without activity records, and never writes them back', async () => {
    const { real } = await seedReal()
    const box = sandboxOf(real)
    const p = await box.getProfile()
    expect(p.target_score).toBe(515)
    expect(p.preferences).toEqual({ personal: { tint: 3 } })
    await box.updateProfile({ target_score: 520 })
    expect((await box.getProfile()).target_score).toBe(520)
    expect((await real.getProfile()).target_score).toBe(515)
    expect((await real.getProfile()).preferences).toHaveProperty('lab')
  })

  it('edits topics, notes and flashcards on sandbox copies only', async () => {
    const { real, topic, note, card } = await seedReal()
    const box = sandboxOf(real)

    await box.updateTopic(topic.id, { learned_at: new Date().toISOString() })
    expect((await box.listTopics()).find((t) => t.id === topic.id)?.learned_at).toBeTruthy()
    expect((await real.listTopics()).find((t) => t.id === topic.id)?.learned_at).toBeNull()

    const schedule: FlashcardSchedule = { ...card, due: '2030-01-01T00:00:00.000Z', reps: 1, state: 2, last_review: new Date().toISOString() }
    await box.reviewFlashcard(card.id, schedule, { rating: 3, state: 2, due: schedule.due, stability: 1, difficulty: 5, elapsed_days: 0, last_elapsed_days: 0, scheduled_days: 1, learning_steps: 0, duration_ms: 1000, review: new Date().toISOString() })
    expect((await box.listFlashcards()).map((c) => c.due)).toEqual(['2030-01-01T00:00:00.000Z'])
    expect((await real.listFlashcards())[0].due).toBe(card.due)
    expect(await box.listFlashcardReviews()).toHaveLength(1)
    expect(await real.listFlashcardReviews()).toHaveLength(0)

    const mine = await box.createNote({ title: 'Sandbox note', body: '' })
    expect((await box.listNotes()).map((n) => n.title).sort()).toEqual(['Real note', 'Sandbox note'])
    expect((await real.listNotes()).map((n) => n.title)).toEqual(['Real note'])
    await box.deleteNote(mine.id)
    await box.updateNote(note.id, { body: 'edited in sandbox' })
    await expect(box.deleteNote(note.id)).rejects.toBeInstanceOf(SandboxBlockedError)
    expect((await real.listNotes())[0].body).toBe('b')
  })

  it('refuses to change the library and wipes cleanly', async () => {
    const { real } = await seedReal()
    const box = sandboxOf(real)
    await expect((box as Repository).createNotebook({ title: 'x' } as never)).rejects.toThrow(/Sandbox mode doesn't change your notebooks/)
    await expect(box.deleteAccount()).rejects.toBeInstanceOf(SandboxBlockedError)
    await box.createTask({ title: 'Sandbox task', task_type: 'practice_questions' })
    localStorage.setItem('mcat-os:test:real-set', '{}')
    wipeSandbox(null)
    expect(await box.listTasks()).toHaveLength(0)
    expect(await real.listSessions()).toHaveLength(1)
    expect(localStorage.getItem('mcat-os:test:real-set')).toBe('{}')
  })
})

function renderApp(path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('sandbox page', () => {
  it('turns sandbox mode on and off with a banner on every page', async () => {
    renderApp('/sandbox')
    fireEvent.click(await screen.findByRole('button', { name: /Enter sandbox/ }))
    expect(isSandboxOn()).toBe(true)
    expect(await screen.findByText(/nothing you do here counts toward your real stats/)).toBeInTheDocument()
    expect(await screen.findByText('Sandbox mode is on')).toBeInTheDocument()
    expect(await screen.findByText('Questions answered')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: /Leave sandbox/ })[0])
    expect(isSandboxOn()).toBe(false)
    expect(await screen.findByText('Sandbox mode is off')).toBeInTheDocument()
    expect(screen.queryByText(/nothing you do here counts/)).toBeNull()
  })

  it('starts over after a confirm', async () => {
    setSandboxOn(true)
    await new SandboxRepository(new LocalRepository(), sandboxDbKey(LOCAL_USER_ID)).createTask({ title: 'Sandbox task', task_type: 'practice_questions' })
    renderApp('/sandbox')
    fireEvent.click(await screen.findByRole('button', { name: /Start over/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Erase sandbox' }))
    expect(await screen.findByText(/Sandbox cleared/)).toBeInTheDocument()
    // The page re-seeds settings right away; the test activity is gone.
    expect(await new SandboxRepository(new LocalRepository(), sandboxDbKey(LOCAL_USER_ID)).listTasks()).toHaveLength(0)
  })
})
