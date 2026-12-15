import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Flashcard, FlashcardReview, PracticeQuestion, StudySession, StudyTask, Topic, Video } from '@/data/types'
import { detectBlindSpots, type BlindSpotInput } from '@/features/blindspots/blindspots'
import { BlindSpotsPage } from '@/features/blindspots/BlindSpotsPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const today = '2026-12-14'
let n = 0
const q = (o: Partial<PracticeQuestion>): PracticeQuestion => ({
  id: `q${n++}`, user_id: 'u', set_id: `s${n}`, position: 1, question_type: 'discrete', passage_title: null, passage: null, stem: `Stem ${n}`, options: ['a', 'b', 'c', 'd'], answer: 0,
  explanation: '', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [], selected: 0, confidence: 'mostly', is_correct: true, time_seconds: 60, attempt_id: null,
  answered_at: '2026-12-10T10:00:00Z', created_at: '2026-12-10T10:00:00Z', ...o,
})
const topic = (o: Partial<Topic>): Topic => ({ id: `t${n++}`, user_id: 'u', parent_id: null, kind: 'topic', name: 'Enzymes', subject: null, summary: null, objectives: null, sort: 0, category_codes: ['1A'], created_at: '', updated_at: '', ...o })
const empty: BlindSpotInput = { answered: [], sessions: [], topics: [], cards: [], reviews: [], videos: [], tasks: [], today }
const kinds = (i: Partial<BlindSpotInput>) => detectBlindSpots({ ...empty, ...i }).map((s) => s.kind)

describe('blind spot rules', () => {
  it('stays quiet with no data', () => {
    expect(detectBlindSpots(empty)).toEqual([])
  })

  it('flags reading without practice, and studied-but-untested areas', () => {
    const t = topic({ category_codes: ['5B'] })
    const sessions = [{ id: 's', topic_id: t.id, activity_type: 'reading', actual_minutes: 90, started_at: '2026-12-12T10:00:00Z' }] as StudySession[]
    const found = detectBlindSpots({ ...empty, topics: [t, topic({ category_codes: ['3A'], learned_at: '2026-12-01' })], sessions })
    expect(found.map((f) => f.key)).toEqual(['read:5B', 'thin:3A'])
    expect(found[0].evidence).toMatch(/90 min.*0 practice answers/)
    expect(found[0].task.scheduled_date).toBe(today)
  })

  it('flags strong flashcards with weak passage questions in the same area', () => {
    const cards = [{ id: 'c1', category_code: '1A', topic_id: null }] as Flashcard[]
    const reviews = Array.from({ length: 25 }, () => ({ card_id: 'c1', rating: 3, review: '2026-12-10T10:00:00Z' })) as FlashcardReview[]
    const answered = Array.from({ length: 12 }, (_, i) => q({ question_type: 'passage', is_correct: i < 3 }))
    expect(kinds({ cards, reviews, answered })).toContain('cards_vs_passages')
    // Passages fine: nothing flagged.
    expect(kinds({ cards, reviews, answered: answered.map((x) => ({ ...x, is_correct: true })) })).not.toContain('cards_vs_passages')
  })

  it('flags leaning on familiar questions only when repeats score clearly higher', () => {
    const firsts = Array.from({ length: 15 }, (_, i) => q({ stem: `R${i}`, is_correct: false, answered_at: '2026-12-01T10:00:00Z' }))
    const repeats = Array.from({ length: 15 }, (_, i) => q({ stem: `R${i}`, is_correct: true, answered_at: '2026-12-05T10:00:00Z' }))
    expect(kinds({ answered: [...firsts, ...repeats] })).toContain('familiar_questions')
  })

  it('flags videos with no follow-up, put-off topics, stale areas and timed-vs-untimed gaps', () => {
    const videos = [{ id: 'v', title: 'Enzyme kinetics', watched_at: '2026-12-01T10:00:00Z', category_codes: ['1A'], duration_s: 600 }] as Video[]
    const t = topic({ name: 'Optics', category_codes: ['4B'] })
    const tasks = [
      { id: 'a', title: 'Optics', topic_id: t.id, topic: null, status: 'skipped', scheduled_date: '2026-12-10' },
      { id: 'b', title: 'Optics', topic_id: t.id, topic: null, status: 'todo', scheduled_date: '2026-12-12' },
    ] as StudyTask[]
    const stale = Array.from({ length: 5 }, () => q({ category_codes: ['5C'], answered_at: '2026-11-01T10:00:00Z' }))
    const saved = '2026-12-10T10:00:00Z'
    const timed = Array.from({ length: 12 }, (_, i) => q({ set_id: 'timed', position: i, category_codes: ['4A'], is_correct: i < 2, answered_at: saved, time_seconds: 90 }))
    const untimed = Array.from({ length: 12 }, (_, i) => q({ category_codes: ['4A'], answered_at: `2026-12-1${i % 4}T1${i % 9}:00:00Z` }))
    const found = kinds({ videos, topics: [t], tasks, answered: [...stale, ...timed, ...untimed] })
    expect(found).toEqual(expect.arrayContaining(['videos_no_recall', 'postponed', 'not_tested_recently', 'timed_vs_untimed']))
  })
})

function renderPage(repo: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter>
            <BlindSpotsPage />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Blind Spot Detector page', () => {
  it('shows an honest empty state', async () => {
    renderPage(new LocalRepository())
    expect((await screen.findAllByText('Nothing to check yet')).length).toBeGreaterThan(0)
  })

  it('shows a finding and adds its next step to today', async () => {
    const repo = new LocalRepository()
    const t = await repo.createTopic({ name: 'Social structures', category_codes: ['9A'] })
    await repo.createSession({ activity_type: 'reading', started_at: new Date().toISOString(), actual_minutes: 75, topic_id: t.id })
    renderPage(repo)
    expect(await screen.findByText(/75 min of reading/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Add to today/ }))
    expect(await screen.findByText(/Added to today's plan/)).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listTasks()).some((x) => x.title.startsWith('Blind spot: 10 practice questions on 9A'))).toBe(true))
  })
})
