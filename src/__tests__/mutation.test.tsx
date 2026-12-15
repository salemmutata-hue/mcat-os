import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { MutateRequest, MutateResult } from '@/data/types'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { isMutationSet, makeVariations, MUTATION_PREFIX, referencePages } from '@/features/training/mutate'
import { ThemeProvider } from '@/theme/ThemeProvider'
import { question } from './trainingFixtures'

interface Mod {
  cleanMutateInput(raw: Record<string, unknown>): unknown
  mutatePrompt(m: unknown): string
  sharesRun(text: string, source: string, n?: number): boolean
  cleanMutations(parsed: unknown, m: unknown): { principle: string; questions: Record<string, unknown>[]; copied: number; invalid: number }
  cleanSolved(parsed: unknown, n: number): (number | null)[]
  FUNCTION_VERSION: string
}
let fn: Mod
beforeAll(async () => {
  ;(globalThis as unknown as { Deno: unknown }).Deno = { serve: () => {}, env: { get: () => undefined } }
  const path = '../../supabase/functions/ai/index.ts'
  fn = (await import(/* @vite-ignore */ path)) as Mod
})
beforeEach(() => localStorage.clear())

const original = { passage: '', stem: 'A competitive inhibitor is added to an enzyme assay. What happens to Km and Vmax?', options: ['Km up, Vmax same', 'Km same, Vmax down', 'Both down', 'Both up'], answer: 0, explanation: 'Competitive inhibitors raise apparent Km; Vmax is unchanged.' }
const variation = (over: Record<string, unknown> = {}) => ({ kind: 'reverse', passage: '', stem: 'An enzyme shows a higher apparent Km but the same maximal rate after a drug is added. Which drug action fits?', options: ['Binds the active site', 'Binds only ES', 'Denatures enzyme', 'Binds substrate'], answer: 0, explanation: 'Same Vmax with higher Km means competition at the active site.', pages: [12, 99], code: '1A', skill: 2, ...over })

describe('ai function: mutation helpers', () => {
  it('validates the request and writes a prompt with the rules', () => {
    expect(fn.cleanMutateInput({ question: { stem: '' } })).toMatch(/complete question/)
    expect(fn.cleanMutateInput({ question: original, kinds: ['nope'] })).toMatch(/at least one kind/)
    const m = fn.cleanMutateInput({ question: original, kinds: ['reverse', 'numbers', 'bad'], count: 99, codes: ['1A', 'ZZ'], sources: [{ page: 12, title: 'Kaplan', text: 'Competitive inhibition…' }, { page: 'x', text: 'y' }] }) as { kinds: string[]; count: number; codes: string[]; sources: unknown[] }
    expect(m).toMatchObject({ kinds: ['reverse', 'numbers'], count: 5, codes: ['1A'] })
    expect(m.sources).toHaveLength(1)
    const p = fn.mutatePrompt(m)
    expect(p).toMatch(/Original wording only/)
    expect(p).toMatch(/never reproduce it/)
    expect(p).toMatch(/<page number="12" source="Kaplan">/)
    expect(p).toMatch(/- reverse: Reverse reasoning/)
  })

  it('throws away copies and malformed variations, keeps real pages only, reads the re-solve', () => {
    const m = fn.cleanMutateInput({ question: original, kinds: ['reverse'], count: 3, codes: ['1A'], sources: [{ page: 12, title: 'K', text: 't' }] })
    expect(fn.sharesRun('so a competitive inhibitor is added to an enzyme assay today', original.stem)).toBe(true)
    expect(fn.sharesRun('a different sentence entirely about enzymes and drugs here', original.stem)).toBe(false)
    const r = fn.cleanMutations({ principle: 'Competitive inhibition raises Km only', variations: [
      variation(),
      variation({ stem: original.stem }),
      variation({ stem: 'Copy: a competitive inhibitor is added to an enzyme assay. What now?' }),
      variation({ options: ['a', 'a', 'b', 'c'] }),
      variation({ answer: 7 }),
    ] }, m)
    expect(r).toMatchObject({ principle: 'Competitive inhibition raises Km only', copied: 2, invalid: 2 })
    expect(r.questions).toHaveLength(1)
    expect(r.questions[0]).toMatchObject({ kind: 'reverse', question_type: 'discrete', passage: null, cited_pages: [12], category_codes: ['1A'], skill: 2 })
    expect(fn.cleanSolved({ answers: [{ index: 1, answer: 2 }, { index: 0, answer: -1 }, { index: 9, answer: 1 }] }, 2)).toEqual([null, 2])
  })
})

class FakeRepo extends LocalRepository {
  requests: MutateRequest[] = []
  override async getPageRange(_id: string, start: number, end: number) {
    return Array.from({ length: end - start + 1 }, (_, i) => ({ page: start + i, text: `Enzyme kinetics page ${start + i}` }))
  }
  override async mutateQuestion(request: MutateRequest): Promise<MutateResult> {
    this.requests.push(request)
    return {
      model: 'gemini-test', principle: 'Competitive inhibitors raise apparent Km only',
      questions: [{ kind: 'reverse', question_type: 'discrete', passage_title: null, passage: null, stem: 'Which drug action fits a higher Km with the same Vmax?', options: ['Active site', 'ES only', 'Denature', 'Substrate'], answer: 0, explanation: 'Competition.', skill: 2, category_codes: ['1A'], cited_pages: [request.sources[0]?.page ?? 1] }],
      dropped: { copied: 1, invalid: 0, disagreed: 1 },
    }
  }
}

describe('question mutation engine', () => {
  it('uses textbook pages as references and saves a labelled AI set', async () => {
    const repo = new FakeRepo()
    const book = await repo.createResource({ title: 'Kaplan Biochem', kind: 'textbook', url: 'https://example.org/k' })
    await repo.saveSections(book.id, [{ start_page: 40, end_page: 50, heading: 'Enzymes', category_codes: ['1A'], tagged_by: 'ai', model: 'm' }])
    const set0 = await repo.createPracticeSet({ title: 'Enzymes' }, [question()])
    const [q] = await repo.listPracticeQuestions(set0.id)
    expect((await referencePages(repo, q)).pages.map((p) => p.page)).toEqual([40, 41, 42, 43])
    const out = await makeVariations(repo, q, ['reverse'], 3)
    expect(repo.requests[0]).toMatchObject({ kinds: ['reverse'], count: 3, codes: ['1A'], question: { stem: q.stem, answer: 0 } })
    expect(repo.requests[0].sources[0]).toMatchObject({ page: 40, title: 'Kaplan Biochem' })
    expect(out).toMatchObject({ kept: 1, checkedAgainstBook: true, dropped: { disagreed: 1 } })
    expect(out.set.title.startsWith(MUTATION_PREFIX)).toBe(true)
    expect(isMutationSet(out.set)).toBe(true)
    const [v] = await repo.listPracticeQuestions(out.set.id)
    expect(v).toMatchObject({ resource_id: book.id, cited_pages: [40] })
    expect(v.explanation).toMatch(/🧬 Reverse reasoning · tests: Competitive inhibitors raise apparent Km only/)
  })

  it('offers variations after a miss and labels the new set as AI-generated', async () => {
    const repo = new FakeRepo()
    const set = await repo.createPracticeSet({ title: 'Enzymes' }, [question()])
    const view = render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}>
        <MemoryRouter initialEntries={[`/practice/${set.id}`]}>
          <Routes><Route path="/practice/:setId" element={<PracticeSetPage />} /></Routes>
        </MemoryRouter>
      </DataProvider></AuthProvider></ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    fireEvent.click((await screen.findAllByRole('radio'))[1])
    fireEvent.click(screen.getByRole('radio', { name: /^Unsure$/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Just show me the answer' }))
    fireEvent.click(await screen.findByRole('button', { name: /Make variations/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Write 3 variations' }))
    expect(await screen.findByText(/1 AI variation saved/)).toBeInTheDocument()
    expect(screen.getByText(/no read textbook covers this topic/)).toBeInTheDocument()
    expect(screen.getByText(/1 failed the re-solve, 1 too close to the original/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('link', { name: /Practice them now/ }))
    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    expect(await screen.findByText('🧬 AI-generated variation')).toBeInTheDocument()
    expect(screen.getByText(/Not official AAMC or publisher material/)).toBeInTheDocument()
    view.unmount()
  })
})
