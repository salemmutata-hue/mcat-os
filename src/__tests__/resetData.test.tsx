import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import { ResetDataCard } from '@/features/settings/DataCards'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const nq = (stem: string): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [],
})

async function seed() {
  const repo = new LocalRepository()
  await repo.createTask({ title: 'Read 1A', task_type: 'content_review', scheduled_date: '2026-12-10' })
  await repo.createSession({ activity_type: 'reading', started_at: new Date().toISOString(), actual_minutes: 30 })
  const set = await repo.createPracticeSet({ title: 'Set' }, [nq('Q1?'), nq('Q2?')])
  const [q1] = await repo.listPracticeQuestions(set.id)
  await repo.answerPracticeQuestion(q1.id, { selected: 1, confidence: 'certain', is_correct: true, time_seconds: 40, attempt_id: null, answered_at: new Date().toISOString() })
  await repo.updatePracticeSet(set.id, { status: 'done', completed_at: new Date().toISOString() })
  await repo.createExam({ title: 'FL1', sections: ['bb'], set_ids: [set.id] })
  await repo.createAttempt({ is_correct: false, confidence: 'unsure' })
  const topic = await repo.createTopic({ name: 'Amino acids', category_codes: ['1A'] })
  await repo.updateTopic(topic.id, { learned_at: new Date().toISOString() })
  await repo.createMilestone({ title: 'FL1', kind: 'full_length', due_date: '2027-01-10' })
  localStorage.setItem(`mcat-os:test:${set.id}`, '{}')
  localStorage.setItem('mcat-os:theme', 'dark')
  return { repo, set }
}

describe('Reset my test data', () => {
  it('clears only the chosen parts and keeps the questions, sets and topics', async () => {
    const { repo, set } = await seed()
    await repo.resetData(['tasks', 'answers'])
    expect(await repo.listTasks()).toHaveLength(0)
    expect(await repo.listSessions()).toHaveLength(1)
    const qs = await repo.listPracticeQuestions(set.id)
    expect(qs).toHaveLength(2)
    expect(qs.every((q) => q.selected == null && q.answered_at == null && q.is_correct == null)).toBe(true)
    expect((await repo.listPracticeSets()).find((s) => s.id === set.id)?.status).toBe('in_progress')
    expect(await repo.listExams()).toHaveLength(0)
    expect(await repo.listAttempts()).toHaveLength(1)
    expect(localStorage.getItem(`mcat-os:test:${set.id}`)).toBeNull()
    expect(localStorage.getItem('mcat-os:theme')).toBe('dark')

    await repo.resetData(['sessions', 'attempts', 'learned', 'goals'])
    expect(await repo.listSessions()).toHaveLength(0)
    expect(await repo.listAttempts()).toHaveLength(0)
    const topics = await repo.listTopics()
    expect(topics).toHaveLength(1)
    expect(topics[0].learned_at).toBeNull()
    expect(await repo.listMilestones()).toHaveLength(0)
  })

  it('asks what to clear and needs RESET typed before it runs', async () => {
    const { repo } = await seed()
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <ResetDataCard />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(screen.queryByLabelText('Type RESET to confirm')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('checkbox', { name: /Study plan/ }))
    const go = screen.getByRole('button', { name: /Clear 1 thing/ })
    expect(go).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Type RESET to confirm'), { target: { value: 'RESET' } })
    fireEvent.click(go)
    expect(await screen.findByText('Cleared: study plan.')).toBeInTheDocument()
    expect(await repo.listTasks()).toHaveLength(0)
    expect(await repo.listMilestones()).toHaveLength(1)
  })
})
