import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BankQuestionSummary, NewPracticeQuestion, PracticeQuestion, Resource, StudyTask, Topic } from '@/data/types'
import type { BrainInput } from '@/features/brain/brain'
import { brainFocus, focusForCodes, taskCodes, type BrainFocus } from '@/features/brain/focus'
import { studyNext, topicForFocus } from '@/features/content-map/contentMap'
import { StudyNextCard } from '@/features/content-map/StudyNextCard'
import { loopFor, type LoopInput } from '@/features/loop/loop'
import { buildMix, seeded } from '@/features/mixed/mixed'
import { BRAIN_BOOST, importance, planCatchUp } from '@/features/planner/catchup'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const q = (o: Partial<PracticeQuestion>): PracticeQuestion => {
  n++
  return {
    id: `q${n}`, user_id: 'u', set_id: `s${n}`, position: 1, question_type: 'discrete', passage_title: null, passage: null, stem: `Stem ${n}`, options: ['a', 'b', 'c', 'd'], answer: 0,
    explanation: '', skill: 2, category_codes: ['1A.5'], resource_id: null, cited_pages: [], selected: 0, confidence: 'mostly', is_correct: true, time_seconds: 60, attempt_id: null,
    answered_at: `2026-12-10T10:${String(n % 60).padStart(2, '0')}:00Z`, created_at: '2026-12-10T10:00:00Z', ...o,
  }
}
const empty: BrainInput = { answered: [], attempts: [], topics: [], cards: [], reviews: [], explains: [] }
/** 12 recall questions all right, 12 application questions 3 right: a clear gap on 1A.5. */
const gap = (code = '1A.5') => [...Array.from({ length: 12 }, () => q({ skill: 1, category_codes: [code] })), ...Array.from({ length: 12 }, (_, i) => q({ skill: 2, category_codes: [code], is_correct: i % 4 === 0 }))]
const focusOf = (code = '1A.5') => brainFocus({ ...empty, answered: gap(code) })

const topic = (o: Partial<Topic>) => ({ id: 'tp', outline_code: null, category_codes: [], study_status: 'not_started', updated_at: '2026-12-01T00:00:00Z', ...o }) as Topic

describe('brain focus', () => {
  it('turns a clear gap into one focus with its numbers, and nothing without evidence', () => {
    expect(brainFocus(empty)).toEqual([])
    const [f] = focusOf()
    expect(f).toMatchObject({ code: '1A.5', category: '1A', weak: 'application', strength: 'clear', short: '1A.5 · Application' })
    expect(f.why).toBe('Recall 100% (12) vs application 25% (12).')
  })

  it('reads the codes a task is about from its topic and its title', () => {
    const topics = [topic({ id: 'x', outline_code: '5E.1', category_codes: ['5E'] })]
    expect(taskCodes({ title: 'Brain model: 10 practice questions on 1A.5 Enzymes', topic: null, topic_id: null }, topics)).toEqual(['1A.5'])
    expect(taskCodes({ title: 'Read chapter', topic: null, topic_id: 'x' }, topics).sort()).toEqual(['5E', '5E.1'])
    expect(taskCodes({ title: 'Do 9Z and 1Q', topic: null, topic_id: null }, topics)).toEqual([])
    const [f] = focusOf()
    expect(focusForCodes(['1A'], [f])).toBe(f)
    expect(focusForCodes(['1A.2'], [f])).toBeNull() // another subtopic of the same category
    expect(focusForCodes(['1A.2'], [{ ...f, code: '1A' }])).not.toBeNull()
  })
})

describe('Study Next with the brain model', () => {
  it('puts a brain-model gap after due reviews and before the usual picks, with its reason', () => {
    const focus = focusOf()
    const base = studyNext({ topics: [], attempts: [], mistakes: [], today: '2026-12-20', free: null })
    expect(base.some((p) => p.kind === 'brain')).toBe(false)
    const picks = studyNext({ topics: [], attempts: [], mistakes: [], today: '2026-12-20', free: null, focus })
    expect(picks[0]).toMatchObject({ code: '1A.5', kind: 'brain' })
    expect(picks[0].reason).toMatch(/You know the facts but miss when you have to use them\. Recall 100% \(12\) vs application 25% \(12\)\./)
    const due = topic({ id: 'd', outline_code: '2A.1', study_status: 'review', review_due: '2026-12-19' } as Partial<Topic>)
    expect(studyNext({ topics: [due], attempts: [], mistakes: [], today: '2026-12-20', free: null, focus }).map((p) => p.kind).slice(0, 2)).toEqual(['review', 'brain'])
  })

  it('picks a topic inside a category gap and says why', () => {
    const f = { code: '1A', category: '1A' } as BrainFocus
    const first = topicForFocus(f, [], [], '2026-12-20')!
    expect(first.entry.code).toBe('1A.1')
    expect(first.where).toMatch(/first topic you haven't started/)
    const started = topicForFocus(f, [topic({ id: 's', outline_code: '1A.3', study_status: 'learning' })], [], '2026-12-20')!
    expect(started.entry.code).toBe('1A.3')
  })
})

describe('Mixed Practice with the brain model', () => {
  const sum = (id: string, codes: string[]): BankQuestionSummary => ({ id, resource_id: 'r', position: 0, answer: 0, options: ['a', 'b', 'c', 'd'], category_codes: codes })
  const res = [{ id: 'r', title: 'My questions', subject: null, folder_path: null }] as unknown as Resource[]
  const summaries = [...Array.from({ length: 8 }, (_, i) => sum(`a${i}`, ['1A'])), sum('exact', ['1A.5']), ...Array.from({ length: 8 }, (_, i) => sum(`p${i}`, ['6B'])), ...Array.from({ length: 8 }, (_, i) => sum(`c${i}`, ['4B']))]

  it('fills the weak share from brain-model gaps first, with a why on each', () => {
    const focus = focusOf()
    const mix = buildMix({ answered: [], summaries, resources: res, used: new Set(), size: 10, today: '2026-12-20', rand: seeded('b'), focus })
    const brain = mix.filter((m) => m.reason === 'brain')
    expect(brain).toHaveLength(4)
    expect(brain.every((m) => m.bank!.category_codes.some((c) => c.startsWith('1A')) && m.why?.includes('Recall 100% (12)'))).toBe(true)
    // The exact subtopic question comes first.
    expect(brain.some((m) => m.bank!.id === 'exact')).toBe(true)
    // Without a focus, nothing is labelled as coming from the brain model.
    expect(buildMix({ answered: [], summaries, resources: res, used: new Set(), size: 10, today: '2026-12-20', rand: seeded('b') }).some((m) => m.reason === 'brain')).toBe(false)
  })
})

describe('Today\'s Loop with the brain model', () => {
  const input: LoopInput = { today: '2026-12-20', dueCards: 0, reviews: [], attempts: [], mistakes: [], sessions: [], topics: [], reflections: [] }
  it('says when the learn topic came from the brain model, and names the gaps for practice', () => {
    const steps = loopFor({ ...input, nextCode: '1A.5', nextReason: 'Your brain model: You know the facts but miss when you have to use them. Recall 100% (12) vs application 25% (12).', focus: ['1A.5 · Application'] })
    expect(steps[1].why).toMatch(/^🧠 Picked from your brain model: 1A\.5\. You know the facts/)
    expect(steps[2].why).toMatch(/brain model's gaps \(1A\.5 · Application\)/)
    const plain = loopFor({ ...input, nextCode: '1A.5' })
    expect(plain[1].why).toMatch(/^Study Next picked 1A\.5/)
    expect(plain[2].why).toMatch(/due redos and weak areas/)
  })
})

describe('Catch up with the brain model', () => {
  let k = 0
  const task = (o: Partial<StudyTask>): StudyTask => ({
    id: `t${k}`, user_id: 'u', title: `Task ${k++}`, subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
    scheduled_date: '2026-12-18', estimated_minutes: 60, actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: `2026-12-01T00:00:${String(k).padStart(2, '0')}Z`, updated_at: '', ...o,
  })

  it('puts work on a gap ahead of the same priority, never ahead of due reviews', () => {
    const t = task({})
    expect(importance(t, { [t.id]: '1A · Application' })).toEqual({ score: 1 + BRAIN_BOOST, reason: 'brain' })
    expect(importance(task({ priority: 'high' }), {}).score).toBe(3)
    const review = task({ task_type: 'exam_review' })
    expect(importance(review, { [review.id]: 'x' }).reason).toBe('review')
  })

  it('gives a brain-model task the first free room', () => {
    const plain = task({ title: 'Read optics' })
    const brain = task({ title: 'Brain model: 10 practice questions on 1A.5' })
    const opts = { today: '2026-12-21', restDays: [], mode: 'priority' as const, minutesPerDay: 60, skipRepeating: true, horizonDays: 14 }
    const without = planCatchUp([plain, brain], opts)
    expect(without.moves.find((m) => m.task.id === plain.id)!.to).toBe('2026-12-21')
    const withBrain = planCatchUp([plain, brain], { ...opts, brain: { [brain.id]: '1A.5 · Application' } })
    const moved = withBrain.moves.find((m) => m.task.id === brain.id)!
    expect(moved).toMatchObject({ to: '2026-12-21', reason: 'brain' })
  })
})

const nq = (stem: string, skill: number): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['a', 'b', 'c', 'd'], answer: 0, explanation: 'Because.', skill, category_codes: ['1A.5'], resource_id: null, cited_pages: [],
})

describe('Study Next card', () => {
  it('shows a brain-model pick with its numbers', async () => {
    const repo = new LocalRepository()
    const qs = [...Array.from({ length: 12 }, (_, i) => nq(`Know ${i}`, 1)), ...Array.from({ length: 12 }, (_, i) => nq(`Use ${i}`, 2))]
    const set = await repo.createPracticeSet({ title: 'Set' }, qs)
    for (const [i, x] of (await repo.listPracticeQuestions(set.id)).entries()) {
      await repo.answerPracticeQuestion(x.id, { selected: 0, confidence: 'mostly', is_correct: x.skill === 1 || i % 4 === 0, time_seconds: 60, attempt_id: null, answered_at: new Date(Date.now() - (30 - i) * 600000).toISOString() })
    }
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <StudyNextCard compact />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText(/🧠 Brain model/)).toBeInTheDocument()
    expect(screen.getByText(/Recall 100% \(12\) vs application 25% \(12\)/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Control of Enzyme Activity/ })).toBeInTheDocument()
  })
})
