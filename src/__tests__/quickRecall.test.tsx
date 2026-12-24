import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { brainProfiles, observations } from '@/features/brain/brain'
import { loadBrainInput } from '@/features/brain/load'
import { COURSE } from '@/features/learn/content'
import { EMPTY_LEARN } from '@/features/learn/progress'
import { FlashcardsPage } from '@/features/flashcards/FlashcardsPage'
import { FACTS, factsOf, parseFacts } from '@/features/quick-recall/facts'
import { QuickRecallPage } from '@/features/quick-recall/QuickRecallPage'
import { ask, cleanRecall, CHOICES, dailyMix, dayNumber, dueDay, dueFacts, EMPTY_RECALL, NEW_IN_MIX, nextDue, pickRound, recordAnswer, requeue, RETRY_GAP, strengthOf, tallyOf } from '@/features/quick-recall/recall'
import { savePreference } from '@/lib/preferences'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('Quick Recall facts', () => {
  it('has a deck for every AAMC subtopic and no others', () => {
    expect(Object.keys(FACTS).sort()).toEqual(COURSE.map((e) => e.code).sort())
    for (const code of Object.keys(FACTS)) expect(factsOf([code]).length, code).toBeGreaterThanOrEqual(8)
  })

  it('never has two right answers among the choices', () => {
    const ids = factsOf(Object.keys(FACTS)).map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
    const problems: string[] = []
    for (const [code, sets] of Object.entries(FACTS))
      for (const s of sets) {
        const fronts = new Set(s.facts.map((f) => f.front))
        const backs = new Set(s.facts.map((f) => f.back))
        const where = `${code} ${s.title}`
        if (s.facts.length < 3 || backs.size < 2) problems.push(`${where}: too small`)
        if (fronts.size < s.facts.length) problems.push(`${where}: same left side twice`)
        // A repeated right side is only fine when sorting into groups.
        if (!s.oneWay && backs.size < s.facts.length) problems.push(`${where}: same right side twice`)
        // A chain like A → B, B → C reads wrong backwards.
        if (!s.oneWay && s.facts.some((f) => backs.has(f.front))) problems.push(`${where}: a step chain must be one-way`)
        for (const f of s.facts) if (Math.max(f.front.length, f.back.length) > 60) problems.push(`${where}: too long for a tile: ${f.front}`)
      }
    expect(problems).toEqual([])
  })

  it('refuses lines it cannot read', () => {
    expect(() => parseFacts('## X\n@ Set\nno separator')).toThrow(/Can't read/)
  })
})

describe('Quick Recall schedule', () => {
  const [a, b] = factsOf(['4E.1'])
  const day = (n: number, hour = 12) => new Date(2026, 11, 1 + n, hour)

  it('brings a fact back later and later while you know it, and the next day after a miss', () => {
    let r = recordAnswer(EMPTY_RECALL, a, true, day(0))
    r = recordAnswer(r, b, false, day(0))
    expect(dueFacts(r, day(0))).toEqual([])
    expect(dueFacts(r, day(1, 1))).toEqual([b])
    expect(nextDue(r, day(0))).toEqual({ inDays: 1, count: 1 })
    expect(dueFacts(r, day(2)).map((f) => f.id).sort()).toEqual([a.id, b.id].sort())
    r = recordAnswer(r, a, true, day(2))
    expect(dueDay(r, a)! - dayNumber(day(2))).toBeGreaterThan(5)
    // A right answer again on the same day proves nothing new; a miss does.
    const before = dueDay(r, a)
    expect(dueDay(recordAnswer(r, a, true, day(2, 20)), a)).toBe(before)
    expect(dueDay(recordAnswer(r, a, false, day(2, 20)), a)! - dayNumber(day(2))).toBeLessThan(4)
  })

  it('schedules answers from before the schedule existed, and survives saving', () => {
    const [code, h] = a.id.split(':')
    const old = cleanRecall({ v: 1, facts: { [code]: { [h]: '0' } }, at: { [code]: day(0).toISOString() }, last: [] })
    expect(dueFacts(old, day(1))).toEqual([a])
    const r = recordAnswer(old, a, true, day(1))
    expect(cleanRecall(JSON.parse(JSON.stringify(r)))).toEqual(r)
    expect(r.days).toEqual({ '2026-12-02': 1 })
    expect(cleanRecall({ ...r, mem: { [code]: { [h]: 'x' } }, days: { nope: 1 } })).toMatchObject({ mem: {}, days: {} })
  })

  it('mixes due facts with a few new ones from finished subtopics', () => {
    const r = recordAnswer(EMPTY_RECALL, a, false, day(0))
    expect(dailyMix(r, [], day(0)).round).toEqual([])
    const m = dailyMix(r, ['5A.1', '6A.1'], day(1))
    expect(m.due).toEqual([a])
    expect(m.fresh).toHaveLength(NEW_IN_MIX)
    expect(new Set(m.fresh.map((f) => f.code))).toEqual(new Set(['5A.1', '6A.1']))
    // New facts you already began today use up the day's share.
    const one = recordAnswer(r, m.fresh[0], true, day(1))
    expect(dailyMix(one, ['5A.1', '6A.1'], day(1)).fresh).toHaveLength(NEW_IN_MIX - 1)
  })
})

describe('Quick Recall rounds', () => {
  const pool = factsOf(['4E.1'])

  it('asks with the answer and look-alikes from the same set', () => {
    for (const f of factsOf(Object.keys(FACTS))) {
      const q = ask(f)
      expect(q.choices).toContain(q.answer)
      expect(q.choices.length).toBeLessThanOrEqual(CHOICES)
      expect(new Set(q.choices).size).toBe(q.choices.length)
      if (f.set.oneWay) expect(q.prompt).toBe(f.front)
    }
  })

  it('knows a fact after two right in a row and puts shaky ones first', () => {
    const [a, b] = pool
    let r = recordAnswer(EMPTY_RECALL, a, true)
    expect(strengthOf(r, a)).toBe('shaky')
    r = recordAnswer(recordAnswer(r, a, true), b, false)
    expect(strengthOf(r, a)).toBe('known')
    expect(tallyOf(r, ['4E.1'])).toEqual({ total: pool.length, seen: 2, known: 1, shaky: 1 })
    expect(pickRound(r, pool, 1)[0].fact.id).toBe(b.id)
    expect(pickRound(r, pool, pool.length - 1).map((q) => q.fact.id)).not.toContain(a.id)
    for (let i = 0; i < 9; i++) r = recordAnswer(r, a, true)
    expect(Object.values(r.facts['4E.1']).every((h) => h.length <= 5)).toBe(true)
    expect(cleanRecall(JSON.parse(JSON.stringify(r)))).toEqual(r)
  })

  it('brings a miss back a few cards later', () => {
    const q = pickRound(EMPTY_RECALL, pool, 10)
    const next = requeue(q, 0)
    expect(next).toHaveLength(11)
    expect(next[1 + RETRY_GAP].fact.id).toBe(q[0].fact.id)
    expect(requeue(q, 9)[10].fact.id).toBe(q[9].fact.id)
  })

  it('counts as recall in the Brain Model, once per fact', async () => {
    const repo = new LocalRepository()
    let r = EMPTY_RECALL
    for (const f of pool.slice(0, 6)) r = recordAnswer(recordAnswer(r, f, false), f, true)
    r = recordAnswer(r, pool[6], false)
    await savePreference(repo, 'quickRecall', r)
    const obs = observations(await loadBrainInput(repo))
    expect(obs).toHaveLength(7)
    expect(obs.every((o) => o.dim === 'recall' && o.source === 'game')).toBe(true)
    const cat = brainProfiles(obs).find((c) => c.code === '4E')!
    expect(cat.subtopics.find((s) => s.code === '4E.1')!.dims.recall).toMatchObject({ k: 6, n: 7 })
    expect(cat.sources.game).toBe(7)
  })

  it('drops malformed saved data', () => {
    expect(cleanRecall('x')).toEqual(EMPTY_RECALL)
    expect(cleanRecall({ facts: { '4E.1': { nope: '1', x: 3 }, ZZ: {} }, last: ['4E.1', 'ZZ', 4] })).toEqual({ v: 1, facts: {}, at: {}, mem: {}, days: {}, last: ['4E.1'] })
  })
})

function open(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}><QuickRecallPage /></MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}
const saved = async (repo: LocalRepository) => cleanRecall((await repo.getProfile())?.preferences?.quickRecall)

/** The fact on the card, and the choice that answers it. */
function onCard(code: string) {
  const prompt = screen.getByTestId('prompt').textContent!
  const title = screen.getByTestId('prompt').previousElementSibling!.textContent!
  const f = factsOf([code]).find((x) => title.endsWith(x.set.title) && (x.front === prompt || x.back === prompt))!
  return { fact: f, answer: f.front === prompt ? f.back : f.front }
}

describe('Quick Recall page', () => {
  it('plays a card right and a card wrong, and saves both', async () => {
    const repo = new LocalRepository()
    const user = userEvent.setup()
    open(repo, '/quick-recall?pick=4E.1')
    await user.click(await screen.findByRole('button', { name: /Start/ }, { timeout: 5000 }))
    const one = onCard('4E.1')
    const buttons = () => screen.getAllByRole('button').filter((b) => b.hasAttribute('aria-disabled'))
    await user.click(buttons().find((b) => b.textContent === one.answer)!)
    await waitFor(() => expect(onCard('4E.1').fact.id).not.toBe(one.fact.id), { timeout: 3000 })
    const two = onCard('4E.1')
    await user.click(buttons().find((b) => b.textContent !== two.answer)!)
    expect(screen.getByText(/It comes back in a moment/)).toHaveTextContent(two.fact.back)
    await user.click(screen.getByRole('button', { name: /Next/ }))
    await user.click(screen.getByRole('button', { name: 'End' }))
    await waitFor(async () => {
      const r = await saved(repo)
      expect(strengthOf(r, two.fact)).toBe('shaky')
      expect(tallyOf(r, ['4E.1'])).toMatchObject({ seen: 2 })
      expect(r.last).toEqual(['4E.1'])
    }, { timeout: 5000 })
    expect(await screen.findByRole('button', { name: /Play my shaky facts \(2\)/ })).toBeInTheDocument()
  })

  it('lets you pick a whole category', async () => {
    const user = userEvent.setup()
    open(new LocalRepository(), '/quick-recall')
    await user.click(await screen.findByRole('button', { name: 'Pick all 4E' }, { timeout: 5000 }))
    expect(screen.getByText('5 subtopics')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^4E\.1/ }))
    expect(screen.getByText('4 subtopics')).toBeInTheDocument()
  })

  it('saves nothing while Just looking around is on', async () => {
    const repo = new LocalRepository()
    await savePreference(repo, 'learn', { ...EMPTY_LEARN, look: true })
    const user = userEvent.setup()
    const { unmount } = open(repo, '/quick-recall?pick=4E.1')
    expect(await screen.findByText(/this visit isn’t saved/, {}, { timeout: 5000 })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Start/ }))
    await user.keyboard('1')
    unmount()
    await new Promise((r) => setTimeout(r, 50))
    expect(await saved(repo)).toEqual(EMPTY_RECALL)
  })
})

describe('Quick Recall in Flashcards', () => {
  it('shows due facts beside the decks and plays them', async () => {
    const repo = new LocalRepository()
    const user = userEvent.setup()
    const [fact] = factsOf(['4E.1'])
    await savePreference(repo, 'quickRecall', recordAnswer(EMPTY_RECALL, fact, false, new Date(Date.now() - 3 * 86_400_000)))
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><FlashcardsPage /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
    )
    expect(await screen.findByText('1 fact due today', undefined, { timeout: 5000 })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '⚡ Play 1 fact' }))
    const prompt = screen.getByTestId('prompt').textContent
    await user.click(screen.getByRole('button', { name: prompt === fact.front ? fact.back : fact.front }))
    expect(await screen.findByText('1 of 1 right on the first try', undefined, { timeout: 3000 })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next facts' })).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Back to flashcards' }))
    expect(await screen.findByText(/All caught up. 1 fact comes back/)).toBeInTheDocument()
  })
})
