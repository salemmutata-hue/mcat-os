import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { entryByCode } from '@/features/content-map/contentMap'
import { ART } from '@/features/label/art'
import { boxOf, diagramById, DIAGRAMS, GROUPS, LABEL_FACTS, linesOf, plain, readName, tooBroad } from '@/features/label/diagrams'
import { LabelPage } from '@/features/label/LabelPage'
import { factsOf, FACTS } from '@/features/quick-recall/facts'
import { ask, cleanRecall, dailyMix, dueFacts, EMPTY_RECALL, nextDue, recallResults, recordAnswer } from '@/features/quick-recall/recall'
import { Round } from '@/features/quick-recall/Round'
import { THEME_FACTS } from '@/features/quick-recall/themes/themes'
import { missedIn } from '@/features/sheets/weak'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())
const part = (d: string, p: string) => diagramById(d)!.parts.find((x) => x.id === p)!

describe('the diagrams', () => {
  it('have a drawing, a real subtopic, a group and complete parts', () => {
    expect(DIAGRAMS.map((d) => d.id)).toEqual(expect.arrayContaining(['heart', 'nephron', 'glycolysis', 'neuron']))
    for (const d of DIAGRAMS) {
      expect(ART[d.id], d.id).toBeDefined()
      expect(entryByCode(d.code), d.id).toBeDefined()
      expect(GROUPS.some((g) => g.id === d.group), d.id).toBe(true)
      expect(d.extras).toHaveLength(2)
      for (const e of d.extras) expect(readName(d, e), `${d.id}: ${e}`).toBeNull()
      expect(new Set(d.parts.map((p) => p.id)).size, d.id).toBe(d.parts.length)
      for (const p of d.parts) {
        const where = `${d.id}/${p.id}`
        expect([...p.at, p.blank.x, p.blank.y].every(Number.isFinite) && 'lrm'.includes(p.blank.side), where).toBe(true)
        expect(p.at[0] >= 0 && p.at[0] <= 400 && p.at[1] >= 0 && p.at[1] <= d.height, where).toBe(true)
        expect(p.clue.length, where).toBeGreaterThan(9)
        expect(plain(p.clue).split(' ').join(' ').includes(plain(p.name)), `${where}: the clue gives the name away`).toBe(false)
        if (p.within) expect(d.parts.some((o) => o.id === p.within), where).toBe(true)
      }
    }
  })

  it('have ids that no other card uses', () => {
    const ids = [...factsOf(Object.keys(FACTS)), ...THEME_FACTS, ...LABEL_FACTS].map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('keep every label inside the drawing, off the other labels and off every spot', () => {
    const bad: string[] = []
    for (const d of DIAGRAMS) {
      const boxes = d.parts.map((p) => ({ p, b: boxOf(p.blank, linesOf(p.name)) }))
      for (const { p, b } of boxes) {
        if (b.x < 0 || b.y < 0 || b.x + b.w > 400 || b.y + b.h > d.height) bad.push(`${d.id}/${p.id} sticks out`)
        for (const o of boxes) {
          if (o.p !== p && b.x < o.b.x + o.b.w && o.b.x < b.x + b.w && b.y < o.b.y + o.b.h && o.b.y < b.y + b.h) bad.push(`${d.id}: ${p.id} over ${o.p.id}`)
          if (o.p.at[0] > b.x - 2 && o.p.at[0] < b.x + b.w + 2 && o.p.at[1] > b.y - 2 && o.p.at[1] < b.y + b.h + 2) bad.push(`${d.id}: ${p.id} hides the spot of ${o.p.id}`)
        }
      }
    }
    expect(bad).toEqual([])
  })
})

describe('typed names', () => {
  it('accept every name and synonym, for its own part only', () => {
    for (const d of DIAGRAMS) for (const p of d.parts) for (const n of [p.name, ...p.also]) expect(readName(d, n)?.id, `${d.id}: ${n}`).toBe(p.id)
  })

  it('forgive a slip but not another structure', () => {
    const n = diagramById('nephron')!
    expect(readName(n, 'bowmans capsul')?.id).toBe('capsule')
    expect(readName(n, 'The Glomerolus')?.id).toBe('glomerulus')
    expect(readName(n, 'eferent arteriole')?.id).toBe('efferent')
    expect(readName(n, 'afferent arteriole')?.id).toBe('afferent')
    expect(readName(n, 'loop')).toBeNull()
    expect(readName(diagramById('chain')!, 'complex 3')?.id).toBe('c3')
    expect(readName(diagramById('glycolysis')!, '2-phosphoglycerate')?.id).toBe('pg2')
    expect(readName(diagramById('glycolysis')!, 'phosphoglycerate')).toBeNull()
    expect(readName(diagramById('citric')!, 'alpha-ketoglutarate')?.id).toBe('akg')
  })

  it('know when a name is true but too broad', () => {
    expect(tooBroad(part('brain', 'motor'), part('brain', 'frontal'))).toBe(true)
    expect(tooBroad(part('brain', 'motor'), part('brain', 'parietal'))).toBe(false)
  })
})

describe('labels in the review schedule', () => {
  const now = new Date('2026-12-24T12:00:00')
  const tomorrow = new Date('2026-12-25T12:00:00')
  const aorta = part('heart', 'aorta').fact

  it('bring a missed label back the next day, on the same schedule as Quick Recall', () => {
    const rec = recordAnswer(EMPTY_RECALL, aorta, false, now)
    expect(dueFacts(rec, now)).toEqual([])
    expect(nextDue(rec, now)).toEqual({ inDays: 1, count: 1 })
    expect(dailyMix(rec, [], tomorrow).round).toEqual([aorta])
  })

  it('survive saving, reach the Brain Model and count as a weak spot of their sheet', () => {
    const rec = cleanRecall(JSON.parse(JSON.stringify(recordAnswer(EMPTY_RECALL, aorta, false, now))))
    expect(recallResults(rec)).toEqual([expect.objectContaining({ code: '3B.2', right: false })])
    expect(missedIn(rec, ['3B.2']).map((m) => m.fact)).toEqual([aorta])
  })

  it('ask for the name of the spot, never offering a second right answer', () => {
    for (let i = 0; i < 30; i++) {
      const q = ask(part('brain', 'motor').fact)
      expect(q.answer).toBe('Primary motor cortex')
      expect(q.choices).toHaveLength(6)
      expect(q.choices).not.toContain('Frontal lobe')
    }
  })

  it('show the drawing with one blank in a review round', async () => {
    const answers: boolean[] = []
    render(<Round questions={[ask(aorta)]} onAnswer={(_, r) => answers.push(r)} onDone={() => {}} onQuit={() => {}} onMissed={() => {}} />)
    expect(within(screen.getByTestId('prompt')).getByRole('img', { name: /Heart/ })).toHaveTextContent('?')
    await userEvent.click(screen.getByRole('button', { name: 'Aorta' }))
    expect(answers).toEqual([true])
  })
})

describe('the page', () => {
  const open = (at: string) =>
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <MemoryRouter initialEntries={[at]}><LabelPage /></MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
  const saved = async () => cleanRecall((await new LocalRepository().getProfile())?.preferences?.quickRecall)
  const answersOf = (r: Awaited<ReturnType<typeof saved>>, d: string, p: string) => { const [code, h] = part(d, p).fact.id.split(':'); return r.facts[code]?.[h] }

  it('labels the whole sarcomere by tapping, and brings back only what was missed', async () => {
    const user = userEvent.setup()
    open('/label?d=sarcomere')
    await user.click(await screen.findByRole('button', { name: /Drag the labels/ }))
    const d = diagramById('sarcomere')!
    // Blank 1 is the Z line: miss it once, then get it right.
    await user.click(screen.getByRole('button', { name: 'Blank 1' }))
    await user.click(screen.getByRole('button', { name: 'M line' }))
    expect(screen.getByText(/Blank 1 is not M line. One more try/)).toBeInTheDocument()
    for (const [i, p] of d.parts.entries()) {
      await user.click(screen.getByRole('button', { name: p.name }))
      // The missed blank is still chosen, so its name goes straight in.
      if (i > 0) await user.click(screen.getByRole('button', { name: `Blank ${i + 1}` }))
    }
    expect(screen.getByText(`${d.parts.length - 1} of ${d.parts.length} right on the first try`)).toBeInTheDocument()
    await waitFor(async () => {
      const r = await saved()
      expect([answersOf(r, 'sarcomere', 'z'), answersOf(r, 'sarcomere', 'm')]).toEqual(['0', '1'])
    })
    await user.click(screen.getByRole('button', { name: /Only the ones I missed/ }))
    expect(screen.getAllByRole('button', { name: /^Blank/ })).toHaveLength(1)
  })

  it('takes typed names, moves on by itself and fills in a name after two misses', async () => {
    const user = userEvent.setup()
    open('/label?d=nephron')
    await user.click(await screen.findByRole('button', { name: /Type them/ }))
    await user.type(screen.getByRole('textbox', { name: 'Blank 1' }), 'aferent arteriole{Enter}')
    await user.type(screen.getByRole('textbox', { name: 'Blank 2' }), 'ureter{Enter}')
    await user.clear(screen.getByRole('textbox', { name: 'Blank 2' }))
    await user.type(screen.getByRole('textbox', { name: 'Blank 2' }), 'capsule thing{Enter}')
    expect(screen.getByText(/It’s Glomerulus/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /I don’t know/ }))
    expect(screen.getByRole('textbox', { name: 'Blank 4' })).toHaveValue('')
    await user.click(screen.getByRole('button', { name: 'Stop' }))
    await waitFor(async () => {
      const r = await saved()
      expect(['afferent', 'glomerulus', 'capsule', 'efferent'].map((p) => answersOf(r, 'nephron', p))).toEqual(['1', '0', '0', undefined])
    })
  })

  it('does not count a true but broader name as a miss', async () => {
    const user = userEvent.setup()
    open('/label?d=brain')
    await user.click(await screen.findByRole('button', { name: /Drag the labels/ }))
    await user.click(screen.getByRole('button', { name: 'Blank 2' }))
    await user.click(screen.getByRole('button', { name: 'Frontal lobe' }))
    expect(screen.getByText(/has a more exact name/)).toBeInTheDocument()
    expect(screen.queryByText(/missed/)).toBeNull()
  })

  it('lists every diagram', async () => {
    open('/label')
    for (const d of DIAGRAMS) expect(await screen.findByRole('button', { name: new RegExp(d.title) })).toBeInTheDocument()
  })
})
