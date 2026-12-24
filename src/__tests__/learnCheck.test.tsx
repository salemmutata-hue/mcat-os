import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { askedOf, buildCheck, checkDue, checkPassed, finishCheck, missedLessons, optionOrder, setRun, startRun, subsOf } from '@/features/learn/check'
import { findLesson, SUBTOPICS } from '@/features/learn/content'
import { answerQuestion, cleanLearn, EMPTY_LEARN, finishLesson, resetRecord, skipSubtopic, type LearnRecord } from '@/features/learn/progress'
import { ThemeProvider } from '@/theme/ThemeProvider'

const all = (concept: number) => subsOf(concept, SUBTOPICS)
const skipAll = (concept: number) => all(concept).reduce<LearnRecord>((r, s) => skipSubtopic(r, s.code), EMPTY_LEARN)
const fill = (ids: string[], concept: number, wrong: number[] = []) => {
  const asked = askedOf(ids, all(concept))
  return { asked, run: { ...startRun(ids), picks: asked.map((a, i): number | null => (wrong.includes(i) ? (a.q.answer + 1) % 4 : a.q.answer)) } }
}

describe('learn: checkpoint', () => {
  it('mixes two whole passages with single questions from other subtopics, for all ten foundations', () => {
    for (let c = 1; c <= 10; c++) {
      const asked = askedOf(buildCheck(EMPTY_LEARN, all(c)), all(c))
      expect(new Set(asked.map((a) => a.q.id)).size).toBe(asked.length)
      const passages = asked.filter((a) => a.passage)
      expect(new Set(passages.map((a) => a.q.passage)).size).toBe(2)
      expect(passages.length).toBeGreaterThanOrEqual(6)
      expect(asked.length - passages.length).toBe(8)
      expect(new Set(asked.map((a) => a.sub.code)).size).toBe(Math.min(all(c).length, 10))
      for (const a of asked) expect(a.sub.lessons.some((l) => l.id === a.q.lesson), a.q.id).toBe(true)
    }
  })

  it('asks new questions before ones you have met, and other subtopics than last time', () => {
    const subs = all(4)
    const first = buildCheck(EMPTY_LEARN, subs)
    const { asked, run } = fill(first, 4)
    const r = finishCheck(EMPTY_LEARN, 4, run, asked)
    const second = buildCheck(r, subs, first)
    expect(second.filter((id) => first.includes(id))).toEqual([])
    const codes = new Set(asked.map((a) => a.sub.code))
    expect(askedOf(second, subs).filter((a) => codes.has(a.sub.code))).toEqual([])
  })

  it('sends you back only to missed lessons, and a lesson done again leaves the list', () => {
    const { asked, run } = fill(buildCheck(EMPTY_LEARN, all(8)), 8, [0, 9])
    let r = finishCheck(setRun(EMPTY_LEARN, 8, run), 8, run, asked)
    const back = missedLessons(asked, run.picks)
    expect(new Set(back)).toEqual(new Set([asked[0].q.lesson, asked[9].q.lesson]))
    expect(r.checks![8]).toMatchObject({ back, results: [{ right: asked.length - 2, total: asked.length }] })
    expect(r.checks![8].run).toBeUndefined()
    expect(checkPassed(r.checks![8])).toBe(true)
    expect(checkDue(r, SUBTOPICS)).toMatchObject({ concept: 8, kind: 'back' })
    for (const id of back) r = finishLesson(r, id, [1, 1])
    expect(r.checks![8].back).toEqual([])
    expect(cleanLearn(JSON.parse(JSON.stringify(r)))).toEqual(r)
  })

  it('a slip does not take back a level answer, and open questions are not recorded as answers', () => {
    const { asked, run } = fill(buildCheck(EMPTY_LEARN, all(9)), 9, [0])
    run.picks[1] = null
    const r = finishCheck(answerQuestion(EMPTY_LEARN, asked[0].q.id, true), 9, run, asked)
    expect(r.answers[asked[0].q.id]).toMatchObject({ first: true, last: true, tries: 2 })
    expect(r.answers[asked[1].q.id]).toBeUndefined()
    expect(r.checks![9].results[0].right).toBe(asked.length - 2)
  })

  it('is offered once a foundation is finished, and starting over clears it', () => {
    expect(checkDue(EMPTY_LEARN, SUBTOPICS)).toBeNull()
    const r = skipAll(10)
    expect(checkDue(r, SUBTOPICS)).toMatchObject({ concept: 10, kind: 'ready' })
    const { asked, run } = fill(buildCheck(r, all(10)), 10, [0])
    expect(resetRecord(finishCheck(r, 10, run, asked), { subs: all(10) })).toEqual(EMPTY_LEARN)
    expect(resetRecord(setRun(r, 10, run), { subs: all(10) }).checks).toBeUndefined()
  })

  it('drops a damaged run and keeps option order steady', () => {
    expect(cleanLearn({ checks: { 4: { results: 'x', back: ['4E.1-1', 5], run: { at: 'x', ids: ['a', 'b'], picks: [1] } } } }).checks).toEqual({ 4: { results: [], back: ['4E.1-1'] } })
    expect(optionOrder('abc', 4)).toEqual(optionOrder('abc', 4))
    const firsts = Array.from({ length: 400 }, (_, i) => optionOrder(`s${i}`, 4)).map((o) => o[0])
    for (let k = 0; k < 4; k++) expect(firsts.filter((f) => f === k).length).toBeGreaterThan(60)
  })
})

const open = (path: string) => render(<ThemeProvider><AuthProvider><DataProvider><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>)

/** Answers the whole checkpoint by option text, missing the numbered questions. */
async function takeIt(miss: number[]) {
  const total = within(await screen.findByRole('navigation', { name: 'Questions' })).getAllByRole('button').length
  const questions = all(10).flatMap((s) => s.questions)
  const lessons: string[] = []
  for (let i = 0; i < total; i++) {
    const text = screen.getByText(`Question ${i + 1} of ${total}`).parentElement!.textContent!
    const q = questions.find((x) => text.endsWith(x.prompt))!
    expect(q, text).toBeTruthy()
    const want = miss.includes(i) ? (q.answer + 1) % 4 : q.answer
    if (miss.includes(i)) lessons.push(q.lesson)
    fireEvent.click(screen.getAllByRole('radio').find((b) => b.textContent!.slice(1) === q.options[want])!)
    expect(screen.queryByText(q.why[q.answer])).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /💪 Sure/ }))
    fireEvent.click(screen.getByRole('button', { name: i === total - 1 ? 'Finish' : 'Next' }))
  }
  return { total, lessons: [...new Set(lessons)] }
}

describe('learn: checkpoint page', () => {
  beforeEach(() => localStorage.clear())

  it('from the foundation page to the results: answers logged, missed lessons waiting', async () => {
    open('/learn/concept/10')
    fireEvent.click(await screen.findByRole('link', { name: /Checkpoint/ }))
    fireEvent.click(await screen.findByRole('button', { name: /Start the checkpoint/ }))
    const { total, lessons } = await takeIt([2])
    expect(await screen.findByText(`${total - 1} of ${total} right`)).toBeInTheDocument()
    const title = findLesson(lessons[0])!.lesson.title
    expect(screen.getByRole('link', { name: new RegExp(title.replace(/[^\w ]/g, '.')) })).toHaveAttribute('href', `/learn/lesson/${lessons[0]}`)
    await waitFor(async () => expect(await new LocalRepository().listAttempts()).toHaveLength(total), { timeout: 5000 })
    cleanup()
    open('/learn')
    expect(await screen.findByRole('link', { name: /Go back to:/ })).toHaveAttribute('href', `/learn/lesson/${lessons[0]}`)
  }, 30000)

  it('picks up where you stopped', async () => {
    open('/learn/concept/10/check')
    fireEvent.click(await screen.findByRole('button', { name: /Start the checkpoint/ }))
    fireEvent.click((await screen.findAllByRole('radio'))[0])
    fireEvent.click(screen.getByRole('button', { name: /💪 Sure/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    const text = (await screen.findByText(/^Question 2 of/)).parentElement!.textContent
    cleanup()
    open('/learn/concept/10/check')
    fireEvent.click(await screen.findByRole('button', { name: /Go on where I stopped/ }))
    expect((await screen.findByText(/^Question 2 of/)).parentElement!.textContent).toBe(text)
  }, 20000)

  it('looking around records nothing', async () => {
    open('/learn/concept/10/check')
    fireEvent.click(await screen.findByRole('switch', { name: 'Just looking around' }))
    fireEvent.click(await screen.findByRole('button', { name: /Start the checkpoint/ }))
    await takeIt([0])
    expect(await screen.findByText(/nothing was recorded/)).toBeInTheDocument()
    const repo = new LocalRepository()
    expect(await repo.listAttempts()).toHaveLength(0)
    expect(cleanLearn((await repo.getProfile())?.preferences?.learn).checks).toBeUndefined()
  }, 30000)
})
