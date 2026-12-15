import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { DebriefItem, Mistake, PracticeQuestion, QuestionAttempt, TrainingEntry } from '@/data/types'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { RecoveryPage } from '@/features/recovery/RecoveryPage'
import {
  answerChanges, causeRows, confirmedMisses, guessing, overview, readChange, recommendations, repeatSpots, sessionQuestions, timingLosses,
} from '@/features/recovery/recovery'
import { ThemeProvider } from '@/theme/ThemeProvider'
import { question } from './trainingFixtures'

beforeEach(() => localStorage.clear())

function renderAt(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider><AuthProvider><DataProvider repository={repo}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/practice/:setId" element={<PracticeSetPage />} />
          <Route path="/recovery" element={<RecoveryPage />} />
        </Routes>
      </MemoryRouter>
    </DataProvider></AuthProvider></ThemeProvider>,
  )
}

const NOW = Date.parse('2026-12-15T12:00:00Z')
const daysAgo = (n: number) => new Date(NOW - n * 86_400_000).toISOString()

const attempt = (id: string, over: Partial<QuestionAttempt> = {}) => ({ id, is_correct: false, confidence: 'mostly', changed_answer: false, attempted_at: daysAgo(2), category_code: '1A', ...over }) as QuestionAttempt
const mistake = (id: string, type: Mistake['mistake_type'], attemptId: string | null, created = daysAgo(2)) => ({ id, mistake_type: type, attempt_id: attemptId, created_at: created }) as Mistake
const debrief = (id: string, kind: DebriefItem['kind'], pick: DebriefItem['pick_reason'] = null) => ({ id, kind, pick_reason: pick, created_at: daysAgo(40) }) as DebriefItem
const train = (kind: TrainingEntry['kind'], data: Record<string, unknown>, over: Partial<TrainingEntry> = {}) => ({ id: Math.random().toString(), kind, data, attempt_id: null, question_ref: null, created_at: daysAgo(1), ...over }) as TrainingEntry

describe('point recovery logic', () => {
  const attempts = [
    attempt('a1'), attempt('a2'), attempt('a3'), attempt('a4'),
    attempt('a5', { is_correct: true, confidence: 'guessed' }),
    attempt('a6', { is_correct: true, confidence: 'guessed' }),
    attempt('a7', { is_correct: false, confidence: 'guessed' }),
    attempt('a8', { is_correct: true, changed_answer: true }),
    attempt('a9', { is_correct: false, changed_answer: true }),
  ]
  const mistakes = [mistake('m1', 'timing', 'a1'), mistake('m2', 'timing', 'a2'), mistake('m3', 'knowledge_gap', 'a3', daysAgo(45)), mistake('m4', 'lucky_guess', 'a5')]
  const deb = [debrief('d1', 'timing'), debrief('d2', 'content', 'changed_answer'), debrief('d3', 'reasoning', 'rushed')]
  const training = [
    train('answer_change', { first: 0, final: 2, answer: 0 }, { attempt_id: 'a9' }),
    train('answer_change', { first: 1, final: 0, answer: 0 }),
    train('answer_change', { first: 1, final: 2, answer: 0 }),
    train('blind_review', { original: 1, revised: 0, answer: 0, revisedConfidence: 'mostly' }),
    train('predict', { prediction: 'x', matched: 0, selected: 1, answer: 0 }),
    train('distractor', { mode: 'fell', choice: 1, answer: 0, trap: 'opposite' }),
  ]
  const input = { attempts, mistakes, debrief: deb, training, answered: [] as PracticeQuestion[], now: NOW }

  it('counts confirmed causes, avoidable misses and recurring spots', () => {
    const misses = confirmedMisses(input)
    expect(misses).toHaveLength(6) // lucky guess is not a miss
    const rows = causeRows(misses, NOW)
    expect(rows[0]).toMatchObject({ cause: 'timing', total: 3, last30: 2, prev30: 1, fromDebrief: 1 })
    // The miss is dated by its attempt (2 days ago), the debrief item by when it was sorted (40 days ago).
    expect(rows.find((r) => r.cause === 'knowledge_gap')).toMatchObject({ total: 2, last30: 1, prev30: 1 })
    expect(overview(misses, input)).toEqual({ missed: 6 + 3, confirmed: 6, unconfirmed: 3, avoidable: 3 })
    expect(repeatSpots(misses)).toEqual([{ cause: 'timing', code: '1A', count: 2 }])
  })

  it('splits answer changes by source without double counting', () => {
    expect(readChange(train('answer_change', { first: 0, final: 'x', answer: 0 }))).toBeNull()
    expect(answerChanges(input)).toEqual({
      rightToWrong: 1, wrongToRight: 1, wrongToWrong: 1,
      // a9 has an exact record, so only a8 counts as a hand-logged change.
      manualEndedRight: 1, manualEndedWrong: 0,
      blindBroke: 0, blindFixed: 1, predictMisled: 1, debriefChanged: 1,
    })
  })

  it('counts timing losses and right guesses', () => {
    expect(timingLosses(confirmedMisses(input), input)).toEqual({ tagged: 2, debrief: 2, blindFixed: 1, total: 5 })
    const g = guessing(input)
    expect(g).toMatchObject({ guessedRight: 2, halfSureRight: 0, logged: 1 })
    expect(g.guesses).toMatchObject({ n: 3, k: 2 })
  })

  it('recommends exercises for the most frequent findings, with the numbers', () => {
    const recs = recommendations(causeRows(confirmedMisses(input), NOW), [{ trap: 'opposite', count: 3, recent: 3 }], answerChanges(input), guessing(input), '2026-12-15')
    expect(recs.map((r) => r.key)).toEqual(['trap:opposite', 'timing', 'knowledge_gap'])
    expect(recs[1].evidence).toMatch(/3 misses confirmed as “Timing pressure” \(2 in the last 30 days\)/)
    expect(recs[1].task).toMatchObject({ scheduled_date: '2026-12-15', priority: 'high', task_type: 'practice_questions' })
    // A single trap or one changed answer is not a pattern.
    expect(recommendations([], [{ trap: 'opposite', count: 1, recent: 1 }], answerChanges({ attempts: [], training: [], debrief: [] }), guessing({ attempts: [], mistakes: [] }), '2026-12-15')).toEqual([])
  })

  it('picks session questions behind the top causes and skips ones since answered right with confidence', () => {
    const pq = (id: string, attemptId: string, stem: string, over: Partial<PracticeQuestion> = {}) => ({ ...question({ stem }), id, set_id: 's', position: 1, user_id: 'u', selected: 1, confidence: 'mostly', is_correct: false, time_seconds: 60, attempt_id: attemptId, answered_at: daysAgo(2), created_at: daysAgo(2), ...over }) as PracticeQuestion
    const answered = [
      pq('q1', 'a1', 'Timing one'),
      pq('q2', 'a2', 'Timing two'),
      pq('q2b', 'x', 'Timing two', { is_correct: true, confidence: 'certain', answered_at: daysAgo(1) }),
      pq('q5', 'a5', 'Guessed one', { is_correct: true, confidence: 'guessed' }),
    ]
    const picks = sessionQuestions({ ...input, answered }, causeRows(confirmedMisses(input), NOW))
    expect(picks.map((p) => [p.item.latest.stem, p.why])).toEqual([['Timing one', 'Timing pressure'], ['Guessed one', 'Right by guessing']])
  })
})

describe('answer changes in a timed test feed the Point Recovery Center', () => {
  it('records first and final choices, then shows them and builds a session', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Kinetics' }, [question(), question({ stem: 'Second one?' })])
    const view = renderAt(repo, `/practice/${set.id}`)
    fireEvent.click(await screen.findByRole('button', { name: /Timed test/ }))
    fireEvent.click(screen.getAllByRole('radio')[0]) // right…
    fireEvent.click(screen.getAllByRole('radio')[2]) // …changed to wrong
    fireEvent.click(screen.getByRole('button', { name: /Next/ }))
    fireEvent.click(screen.getAllByRole('radio')[1]) // wrong…
    fireEvent.click(screen.getAllByRole('radio')[0]) // …changed to right
    fireEvent.click(screen.getByRole('button', { name: /Finish/ }))
    fireEvent.click(screen.getByRole('button', { name: 'End test' }))
    const rates = screen.getAllByRole('radiogroup', { name: 'How sure were you?' })
    fireEvent.click(within(rates[0]).getByRole('radio', { name: /^Mostly confident$/ }))
    fireEvent.click(within(rates[1]).getByRole('radio', { name: 'Guessed' }))
    fireEvent.click(screen.getByRole('button', { name: 'See results and explanations' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Skip, show the answer key' }))
    expect(await screen.findByText(/Raw score/)).toBeInTheDocument()

    const changes = await repo.listTraining('answer_change')
    expect(changes.map((e) => e.data).sort((a, b) => Number(a.first) - Number(b.first))).toEqual([
      { setTitle: 'Kinetics', first: 0, final: 2, answer: 0, code: '1A' },
      { setTitle: 'Kinetics', first: 1, final: 0, answer: 0, code: '1A' },
    ])
    expect((await repo.listAttempts()).every((a) => a.changed_answer)).toBe(true)
    view.unmount()

    renderAt(repo, '/recovery')
    expect(await screen.findByText('Right → wrong')).toBeInTheDocument()
    expect(screen.getByText('Right → wrong').nextSibling).toHaveTextContent('1')
    expect(screen.getByText('Wrong → right').nextSibling).toHaveTextContent('1')
    expect(screen.getByText(/Questions, not points/)).toBeInTheDocument()
    // The changed-to-wrong question is offered for redo.
    expect(screen.getByText('Changed a right answer')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Build my session/ }))
    expect(await screen.findByRole('link', { name: 'Start the recovery set' })).toBeInTheDocument()
    const sets = await repo.listPracticeSets()
    expect(sets.some((s) => s.title.startsWith('🎯 Recovery set'))).toBe(true)
  })

  it('shows an honest empty state with no data', async () => {
    renderAt(new LocalRepository(), '/recovery')
    expect(await screen.findByText('Nothing to analyse yet')).toBeInTheDocument()
  })
})
