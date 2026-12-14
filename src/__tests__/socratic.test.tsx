import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion, SocraticRequest, SocraticTurn } from '@/data/types'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

interface Input { passage: string; stem: string; options: string[]; answer: number; selected: number | null; explanation: string; why: string; history: { role: 'tutor' | 'student'; text: string }[] }
interface Mod {
  SOCRATIC_TURNS: number
  socraticPrompt(q: Input, wrapUp: boolean): string
  cleanSocraticInput(p: Record<string, unknown>): Input | string
  cleanSocratic(parsed: unknown, q: Input, wrapUp: boolean): SocraticTurn | null
}
const PATH = '../../supabase/functions/ai/index.ts'
let fn: Mod
beforeAll(async () => {
  ;(globalThis as unknown as { Deno: unknown }).Deno = { serve: () => {}, env: { get: () => undefined } }
  fn = (await import(/* @vite-ignore */ PATH)) as Mod
})

const base = { stem: 'Which enzyme is rate-limiting in glycolysis?', options: ['Hexokinase', 'Phosphofructokinase-1', 'Pyruvate kinase', 'Aldolase'], answer: 1, selected: 0, explanation: 'PFK-1 commits glucose to glycolysis.', why: 'Torn between: A and B' }

describe('Socratic tutor: ai function', () => {
  it('checks the request and keeps the conversation short', () => {
    expect(fn.cleanSocraticInput({ stem: '', options: [] })).toBe('The question is incomplete.')
    const ok = fn.cleanSocraticInput({ ...base, history: [{ role: 'tutor', text: 'Q?' }, { role: 'hacker', text: 'x' }, { role: 'student', text: ' I think A ' }] }) as Input
    expect(ok.history).toEqual([{ role: 'tutor', text: 'Q?' }, { role: 'student', text: 'I think A' }])
    expect(fn.SOCRATIC_TURNS).toBe(3)
  })

  it('asks leading questions without the answer, then wraps up', () => {
    const q = fn.cleanSocraticInput({ ...base, history: [] }) as Input
    const first = fn.socraticPrompt(q, false)
    expect(first).toMatch(/Do NOT reveal the correct letter/)
    expect(first).toMatch(/<why_student_picked_it>\nTorn between: A and B/)
    expect(fn.socraticPrompt(q, true)).toMatch(/LAST turn/)
  })

  it('refuses a question that gives the answer away before the end', () => {
    const q = fn.cleanSocraticInput({ ...base, history: [] }) as Input
    expect(fn.cleanSocratic({ message: 'Is it Phosphofructokinase-1?', found: false, done: false }, q, false)).toBeNull()
    expect(fn.cleanSocratic({ message: 'Which step commits glucose for good?', found: false, done: false }, q, false)).toEqual({ message: 'Which step commits glucose for good?', found: false, done: false })
    expect(fn.cleanSocratic({ message: 'It was B, Phosphofructokinase-1.', found: false, done: false }, q, true)).toMatchObject({ done: true })
    expect(fn.cleanSocratic({ message: '' }, q, false)).toBeNull()
  })
})

class TutorRepo extends LocalRepository {
  calls: SocraticRequest[] = []
  override async socratic(req: SocraticRequest): Promise<{ model: string; turn: SocraticTurn }> {
    this.calls.push(req)
    if (req.history.length === 0) return { model: 'test', turn: { message: 'Which step commits glucose to glycolysis for good?', found: false, done: false } }
    return { model: 'test', turn: { message: 'Yes! PFK-1 is the committed step, so B.', found: true, done: true } }
  }
}

const nq = (): NewPracticeQuestion => ({ question_type: 'discrete', passage_title: null, passage: null, stem: base.stem, options: base.options, answer: 1, explanation: 'PFK-1 commits glucose to glycolysis.', skill: 1, category_codes: ['1D'], resource_id: null, cited_pages: [] })

describe('Socratic tutor in tutor mode', () => {
  it('hides the answer on a miss, coaches you to it and saves what you found', async () => {
    const repo = new TutorRepo()
    const set = await repo.createPracticeSet({ title: 'Glycolysis' }, [nq()])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={[`/practice/${set.id}`]}>
              <Routes><Route path="/practice/:setId" element={<PracticeSetPage />} /></Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    fireEvent.click((await screen.findAllByRole('radio'))[0])
    fireEvent.click(screen.getByRole('radio', { name: /^Mostly confident$/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }))
    fireEvent.click(await screen.findByRole('button', { name: /Find my mistake/ }))
    expect(await screen.findByText(/Which step commits glucose/)).toBeInTheDocument()
    expect(screen.queryByText(/the answer is B/)).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Correct answer')).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Your reply'), { target: { value: 'The committed step is PFK-1, I mixed it up with the first step' } })
    fireEvent.click(screen.getByRole('button', { name: /Reply/ }))
    expect(await screen.findByText(/You found it yourself/)).toBeInTheDocument()
    expect(repo.calls[1].history.map((h) => h.role)).toEqual(['tutor', 'student'])
    await waitFor(async () => expect((await repo.listAttempts())[0].what_learned).toMatch(/^Found with the tutor: Yes! PFK-1/))
    fireEvent.click(screen.getByRole('button', { name: 'See the full explanation' }))
    expect(await screen.findByText('Incorrect: the answer is B')).toBeInTheDocument()
  })
})
