import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { PipelineRequest, PipelineResult } from '@/data/types'
import { brainProfiles, type Finding } from '@/features/brain/brain'
import { PipelinePage } from '@/features/pipeline/PipelinePage'
import {
  addBatch, chooseTargets, coverage, failedBatch, isPipelineSet, leastCovered, perTarget, PIPELINE_PREFIX, pipelineTotals, readPipeline, runBatch, triedToday,
} from '@/features/pipeline/pipeline'
import { proportion } from '@/lib/stats'
import { ThemeProvider } from '@/theme/ThemeProvider'

interface Mod {
  cleanPipelineInput(raw: Record<string, unknown>): unknown
  pipelinePrompt(p: unknown): string
  cleanPipeline(parsed: unknown, p: unknown): { questions: Record<string, unknown>[]; invalid: number; duplicate: number; cited: number }
  reviewPrompt(qs: Record<string, unknown>[]): string
  judgeReviews(parsed: unknown, keys: number[]): { pass: boolean[]; disagreed: number; flawed: number; issues: string[] }
  pipelineCategory(code: string): string | null
}
let fn: Mod
beforeAll(async () => {
  ;(globalThis as unknown as { Deno: unknown }).Deno = { serve: () => {}, env: { get: () => undefined } }
  const path = '../../supabase/functions/ai/index.ts'
  fn = (await import(/* @vite-ignore */ path)) as Mod
})
beforeEach(() => localStorage.clear())

const passage = Array.from({ length: 140 }, (_, i) => `word${i}`).join(' ')
const q = (over: Record<string, unknown> = {}) => ({ stem: 'Which change raises the apparent Km of an enzyme?', options: ['Competitive inhibitor', 'Noncompetitive inhibitor', 'More enzyme', 'Cooling'], answer: 0, explanation: 'Competitive inhibitors raise apparent Km; the others do not.', skill: 2, pages: [12, 99], ...over })

describe('ai function: question pipeline helpers', () => {
  it('validates targets and writes a prompt with the no-fake-sources rule', () => {
    expect(fn.cleanPipelineInput({ targets: [{ code: 'ZZ', name: 'x' }] })).toMatch(/at least one AAMC topic/)
    expect(fn.pipelineCategory('1A.4')).toBe('1A')
    expect(fn.pipelineCategory('1Z.4')).toBeNull()
    const p = fn.cleanPipelineInput({
      targets: [{ code: '1A.4', name: 'Enzyme kinetics', format: 'passage', skill: 3, items: ['Km', 'Vmax'] }, { code: '7A', name: 'Sensation', skill: 9 }, { code: 'bad', name: 'no' }],
      per_target: 99, sources: [{ page: 12, title: 'Kaplan', text: 'Km is…' }], avoid: ['Old stem'],
    }) as { targets: { code: string; skill: number | null; format: string }[]; perTarget: number }
    expect(p.targets.map((t) => t.code)).toEqual(['1A.4', '7A'])
    expect(p.targets[1]).toMatchObject({ skill: null, format: 'discrete' })
    expect(p.perTarget).toBe(5)
    const prompt = fn.pipelinePrompt(p)
    expect(prompt).toMatch(/Never present one as a real published study/)
    expect(prompt).toMatch(/Old stem/)
    expect(prompt).toMatch(/<page number="12"/)
  })

  it('drops malformed, repeated and cited questions and tags category + subtopic', () => {
    const p = fn.cleanPipelineInput({ targets: [{ code: '1A.4', name: 'Enzymes', format: 'passage' }, { code: '7A', name: 'Sensation' }], per_target: 3, sources: [{ page: 12, text: 't' }], avoid: ['Which change raises the apparent Km of an enzyme in this assay?'] })
    const out = fn.cleanPipeline({
      groups: [
        { target: 0, passage_title: 'Assay', passage, questions: [q({ stem: 'Which result fits a competitive inhibitor in the assay?' }), q({ options: ['a', 'a', 'b', 'c'] })] },
        { target: 1, passage_title: '', passage: 'ignored', questions: [q({ stem: 'A study by Smith et al. found what?' }), q({ stem: 'Which change raises the apparent Km of an enzyme in this assay?' }), q({ stem: 'Which receptor detects light?' })] },
        { target: 5, questions: [q()] },
        { target: 0, passage: 'too short', questions: [q()] },
      ],
    }, p)
    expect(out).toMatchObject({ invalid: 3, duplicate: 1, cited: 1 })
    expect(out.questions).toHaveLength(2)
    expect(out.questions[0]).toMatchObject({ target: 0, question_type: 'passage', passage_title: 'Assay', category_codes: ['1A', '1A.4'], cited_pages: [12] })
    expect(out.questions[1]).toMatchObject({ target: 1, question_type: 'discrete', passage: null, category_codes: ['7A'] })
  })

  it('keeps only questions whose blind answer matches and the reviewer finds sound', () => {
    expect(fn.reviewPrompt([{ stem: 'S', options: ['a', 'b', 'c', 'd'] }])).toMatch(/NOT seen the answer key/)
    const j = fn.judgeReviews({ reviews: [{ index: 0, answer: 1, sound: true, issue: '' }, { index: 1, answer: 2, sound: true, issue: '' }, { index: 2, answer: 0, sound: false, issue: 'Two choices are defensible.' }] }, [1, 3, 0, 2])
    expect(j).toEqual({ pass: [true, false, false, false], disagreed: 2, flawed: 1, issues: ['Two choices are defensible.'] })
  })
})

describe('choosing targets', () => {
  const empty = brainProfiles([])
  it('covers untested areas, one per category, with at least one passage', () => {
    const t = chooseTargets(empty, [], new Map())
    expect(t).toHaveLength(3)
    expect(new Set(t.map((x) => x.code.split('.')[0])).size).toBe(3)
    expect(t.every((x) => x.reason === 'thin' && x.code.includes('.'))).toBe(true)
    expect(t.some((x) => x.format === 'passage')).toBe(true)
    expect(t[0].items.length).toBeGreaterThan(0)
  })

  it('puts Brain Model gaps first and picks the least-covered subtopic', () => {
    const f: Finding = { code: '5E', name: 'Thermo', strength: 'clear', weak: 'evidence', weakP: proportion(2, 10), strong: 'recall', strongP: proportion(9, 10), text: 'You know the facts but struggle with experiments and graphs about them.' }
    const cov = new Map([['5E.1', 4]])
    expect(leastCovered('5E', cov)).not.toBe('5E.1')
    const t = chooseTargets(empty, [f], cov)
    expect(t[0]).toMatchObject({ reason: 'gap', format: 'passage', skill: 3, why: f.text })
    expect(t[0].code).toBe(leastCovered('5E', cov))
  })

  it('keeps a log with totals and coverage', () => {
    let s = readPipeline({})
    expect(s).toMatchObject({ daily: 9, auto: false, log: [] })
    s = addBatch(s, { at: '2026-12-20T10:00:00Z', day: '2026-12-20', setId: 'x', written: 6, kept: 4, dropped: { invalid: 0, duplicate: 0, cited: 0, disagreed: 1, flawed: 1 }, perCode: { '1A.4': 3, '7A.1': 1 }, issues: [] })
    s = addBatch(s, failedBatch('Daily AI limit', new Date('2026-12-21T10:00:00Z'), '2026-12-21'))
    expect(pipelineTotals(s.log)).toEqual({ batches: 1, kept: 4, written: 6, passRate: 4 / 6 })
    expect(coverage(s.log).get('1A')).toBe(3)
    expect(triedToday(s.log, '2026-12-21')).toBe(true)
    expect(readPipeline({ questionPipeline: s }).log).toHaveLength(2)
    expect(perTarget(12, 3)).toBe(4)
  })
})

class FakeRepo extends LocalRepository {
  requests: PipelineRequest[] = []
  override async getPageRange(_id: string, start: number, end: number) {
    return Array.from({ length: end - start + 1 }, (_, i) => ({ page: start + i, text: `Thermo page ${start + i}` }))
  }
  override async pipelineQuestions(request: PipelineRequest): Promise<PipelineResult> {
    this.requests.push(request)
    return {
      model: 'gemini-test', checker: 'gemini-test',
      questions: [{ target: 0, question_type: 'discrete', passage_title: null, passage: null, stem: 'What sign does ΔG have for a spontaneous process?', options: ['Negative', 'Positive', 'Zero', 'Any'], answer: 0, explanation: 'Spontaneous means ΔG < 0.', skill: 1, category_codes: [request.targets[0].code.split('.')[0], request.targets[0].code], cited_pages: [request.sources[0]?.page ?? 1, 999] }],
      dropped: { invalid: 0, duplicate: 0, cited: 0, disagreed: 1, flawed: 1 },
      issues: ['Choice B is also defensible.'],
    }
  }
}

describe('question pipeline', () => {
  it('runs a batch with textbook references and saves a labelled AI set', async () => {
    const repo = new FakeRepo()
    const book = await repo.createResource({ title: 'Kaplan Gen Chem', kind: 'textbook', url: 'https://example.org/k' })
    await repo.saveSections(book.id, [{ start_page: 40, end_page: 50, heading: 'Thermo', category_codes: ['5E'], tagged_by: 'ai', model: 'm' }])
    const targets = chooseTargets(brainProfiles([]), [{ code: '5E', name: 'Thermo', strength: 'clear', weak: 'recall', weakP: proportion(2, 10), strong: null, strongP: null, text: 'Recall is low here.' }], new Map())
    const out = await runBatch(repo, targets, 9, () => {}, new Date('2026-12-20T12:00:00Z'), '2026-12-20')
    expect(repo.requests[0].per_target).toBe(3)
    expect(repo.requests[0].sources.map((s) => s.page)).toEqual([40, 41])
    expect(out.batch).toMatchObject({ written: 3, kept: 1, day: '2026-12-20', perCode: { [targets[0].code]: 1 } })
    expect(isPipelineSet(out.set!)).toBe(true)
    expect(out.set!.title.startsWith(PIPELINE_PREFIX)).toBe(true)
    const [saved] = await repo.listPracticeQuestions(out.set!.id)
    expect(saved).toMatchObject({ resource_id: book.id, cited_pages: [40] })
    expect(saved.explanation).toMatch(/AI-written by the Question Pipeline/)
  })

  it('shows targets, writes a batch and reports what the check threw away', async () => {
    const repo = new FakeRepo()
    const view = render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}>
        <MemoryRouter><PipelinePage /></MemoryRouter>
      </DataProvider></AuthProvider></ThemeProvider>,
    )
    expect(await screen.findByText('🎯 Next batch')).toBeInTheDocument()
    expect(screen.getAllByText('🧭 Not enough evidence yet')).toHaveLength(3)
    fireEvent.click(screen.getByRole('button', { name: /Write 9 questions now/ }))
    expect(await screen.findByText(/1 new question saved/)).toBeInTheDocument()
    expect(screen.getByText(/1 where the blind re-solve picked another answer, 1 the reviewer found a flaw in/)).toBeInTheDocument()
    expect(screen.getByText(/Choice B is also defensible/)).toBeInTheDocument()
    expect(await screen.findByText(/1 saved of 3/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: '12' }))
    expect(await screen.findByRole('button', { name: /Write 12 questions now/ })).toBeInTheDocument()
    view.unmount()
  })
})
