import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { ExperimentResult, PaperAbstract } from '@/data/types'
import { ExperimentsPage } from '@/features/experiments/ExperimentsPage'
import { passageBlocks } from '@/features/experiments/passageBlocks'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

interface Mod {
  cleanAbstracts(json: unknown): PaperAbstract[]
  abstractQuery(topic: string, now?: Date): string
  inventedNumbers(text: string, abstract: string): string[]
  stripMarkup(v: unknown, max: number): string
  experimentPrompt(a: PaperAbstract, codes: string[]): string
  cleanExperiment(parsed: unknown, a: PaperAbstract, allowed: string[]): { questions: Record<string, unknown>[]; invented: string[] }
}
const PATH = '../../supabase/functions/ai/index.ts'
let fn: Mod
beforeAll(async () => {
  ;(globalThis as unknown as { Deno: unknown }).Deno = { serve: () => {}, env: { get: () => undefined } }
  fn = (await import(/* @vite-ignore */ PATH)) as Mod
})

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i % 7 === 0 ? '' : 'x'}`).join(' ')
const ABSTRACT = `Mice lacking the transporter showed a 42.5% drop in glucose uptake (n = 24, p < 0.01) compared with controls. ${words(90)}`
const paper: PaperAbstract = { id: '39999999', source: 'MED', title: 'A transporter controls glucose uptake', journal: 'J Test Biol', year: '2026', doi: '10.1000/test.1', pmid: '39999999', authors: 'A B', abstract: ABSTRACT, url: 'https://doi.org/10.1000/test.1' }

describe('experiment passages: ai function helpers', () => {
  it('reads Europe PMC results and drops papers without a real abstract', () => {
    const list = fn.cleanAbstracts({ resultList: { result: [
      { id: '123', source: 'MED', pmid: '123', doi: '10.1/x', title: 'A <i>title</i>', journalInfo: { journal: { title: 'Cell' } }, pubYear: '2026', authorString: 'X Y', abstractText: `<h4>Background</h4>${words(100)} &amp; more` },
      { id: '456', source: 'MED', title: 'Short', abstractText: 'Too short.' },
      { id: 'bad id', source: 'MED', title: 'Bad', abstractText: words(100) },
    ] } })
    expect(list).toHaveLength(1)
    expect(list[0]).toMatchObject({ id: '123', title: 'A title', journal: 'Cell', year: '2026', url: 'https://doi.org/10.1/x' })
    expect(list[0].abstract).not.toMatch(/<h4>/)
    expect(list[0].abstract).toMatch(/& more$/)
    expect(fn.cleanAbstracts(null)).toEqual([])
  })

  it('searches only recent papers with abstracts and keeps the topic plain', () => {
    const q = fn.abstractQuery('enzyme) OR (x"', new Date('2026-12-14T00:00:00Z'))
    expect(q).toMatch(/^\(enzyme OR x\) AND HAS_ABSTRACT:y/)
    expect(q).toMatch(/FIRST_PDATE:\[2024-01-01 TO 2026-12-14\]/)
  })

  it('flags any number that is not in the abstract, but allows small counts', () => {
    expect(fn.inventedNumbers('Uptake fell 42.5% in 24 mice across two groups (Experiment 2).', ABSTRACT)).toEqual([])
    expect(fn.inventedNumbers('Uptake fell 37% (n = 1,200).', ABSTRACT)).toEqual(['37', '1200'])
  })

  it('puts the real abstract in the prompt with the honesty rules', () => {
    const p = fn.experimentPrompt(paper, ['1D'])
    expect(p).toContain(ABSTRACT)
    expect(p).toMatch(/NEVER invent data/)
    expect(p).toMatch(/1D: /)
  })

  it('keeps a clean passage with its table and source, and throws away one with invented numbers', () => {
    const q = (stem: string) => ({ stem, options: ['a', 'b', 'c', 'd'], answer: 1, explanation: 'Because the passage says so.', code: '1D', skill: 3 })
    const good = { passage_title: 'Glucose transport', passage: words(220), table: { caption: 'Glucose uptake', headers: ['Group', 'Change'], rows: [['Knockout', '−42.5%'], ['Control', 'baseline']] }, questions: [q('Q1?'), q('Q2?'), q('Q3?')] }
    const r = fn.cleanExperiment(good, paper, ['1D'])
    expect(r.invented).toEqual([])
    expect(r.questions).toHaveLength(3)
    const passage = String(r.questions[0].passage)
    expect(passage).toMatch(/\| Group \| Change \|/)
    expect(passage).toMatch(/Source: "A transporter controls glucose uptake", J Test Biol \(2026\)\. doi:10\.1000\/test\.1/)
    const bad = fn.cleanExperiment({ ...good, table: { caption: 'x', headers: ['Group', 'Change'], rows: [['Knockout', '55%']] } }, paper, ['1D'])
    expect(bad.questions).toEqual([])
    expect(bad.invented).toEqual(['55'])
    const noTable = fn.cleanExperiment({ ...good, table: { caption: '', headers: [], rows: [] } }, paper, ['1D'])
    expect(String(noTable.questions[0].passage)).not.toMatch(/\|/)
  })
})

describe('passage tables', () => {
  it('splits prose and a pipe table with its caption', () => {
    const b = passageBlocks('Intro text.\n\nTable 1. Uptake\n| Group | Change |\n| --- | --- |\n| KO | 42% |\n\nSource: x')
    expect(b.map((x) => x.kind)).toEqual(['text', 'table', 'text'])
    expect(b[1]).toMatchObject({ caption: 'Table 1. Uptake', headers: ['Group', 'Change'], rows: [['KO', '42%']] })
    expect(passageBlocks('No table | here.')).toEqual([{ kind: 'text', text: 'No table | here.' }])
  })
})

class PaperRepo extends LocalRepository {
  asked: { id: string; source: string; codes: string[] } | null = null
  override async findAbstracts(): Promise<PaperAbstract[]> {
    return [paper]
  }
  override async generateExperiment(req: { id: string; source: string; codes: string[] }): Promise<ExperimentResult> {
    this.asked = req
    const passage = `${words(220)}\n\nSource: "${paper.title}"`
    return {
      model: 'test', paper,
      questions: [1, 2, 3].map((i) => ({ question_type: 'passage' as const, passage_title: 'Glucose transport', passage, stem: `Design question ${i}?`, options: ['a', 'b', 'c', 'd'], answer: 0, explanation: 'e', skill: 3, category_codes: ['1D'], cited_pages: [] })),
    }
  }
}

function renderPage(repo: LocalRepository) {
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={['/experiments']}>
            <Routes>
              <Route path="/experiments" element={<ExperimentsPage />} />
              <Route path="/practice/:setId" element={<p>Passage opened</p>} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Experiment Passages page', () => {
  it('finds a paper, shows its abstract and writes a passage set from it', async () => {
    const repo = new PaperRepo()
    renderPage(repo)
    fireEvent.click(await screen.findByRole('button', { name: 'enzyme inhibition' }))
    expect(await screen.findByText('A transporter controls glucose uptake')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Read the abstract' }))
    expect(screen.getByText(/42\.5% drop/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open paper/ })).toHaveAttribute('href', 'https://doi.org/10.1000/test.1')
    fireEvent.click(screen.getByRole('button', { name: /Write the passage/ }))
    expect(await screen.findByText('Passage opened')).toBeInTheDocument()
    expect(repo.asked).toMatchObject({ id: '39999999', source: 'MED' })
    expect(repo.asked!.codes.every((c) => /^[1-3]/.test(c))).toBe(true)
    await waitFor(async () => expect((await repo.listPracticeSets())[0].title).toMatch(/^Experiment passage · A transporter/))
  })

  it('says plainly when searching needs the synced app', async () => {
    renderPage(new LocalRepository())
    fireEvent.change(await screen.findByLabelText('Topic'), { target: { value: 'kidney' } })
    fireEvent.click(screen.getByRole('button', { name: /Search/ }))
    expect(await screen.findByText(/needs the synced version/)).toBeInTheDocument()
  })
})
