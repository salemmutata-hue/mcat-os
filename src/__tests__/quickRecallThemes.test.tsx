import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { FACTS, factsOf } from '@/features/quick-recall/facts'
import { QuickRecallPage } from '@/features/quick-recall/QuickRecallPage'
import { ask, cleanRecall, EMPTY_RECALL, recordAnswer, tallyFacts } from '@/features/quick-recall/recall'
import { Content } from '@/features/quick-recall/themes/Drawings'
import { isDrawn } from '@/features/quick-recall/themes/drawn'
import { describeImage, imageOf } from '@/features/quick-recall/themes/optics'
import { parseSmiles } from '@/features/quick-recall/themes/smiles'
import { THEME_FACTS, themeById, THEMES } from '@/features/quick-recall/themes/themes'
import themesSource from '@/features/quick-recall/themes/themes.ts?raw'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const PART = /^(?:(\d) )?~!?(.+)$/
const sides = [...new Set(THEME_FACTS.flatMap((f) => [f.front, f.back]))]
const smilesOf = (s: string) => s.replace(/ \{.+\}$/, '').split(' + ').flatMap((p) => { const m = PART.exec(p); return m ? [{ n: Number(m[1] ?? 1), smiles: m[2] }] : [] })
const molecules = [...new Set(sides.flatMap((s) => smilesOf(s).map((m) => m.smiles)))]

/** Molecular formula, counting the hydrogens a skeletal drawing hides. */
function formula(smiles: string) {
  const { atoms, bonds } = parseSmiles(smiles)
  const n: Record<string, number> = {}
  atoms.forEach((a, i) => {
    const el = a.label || 'C'
    n[el] = (n[el] ?? 0) + 1
    n.H = (n.H ?? 0) + a.h + (a.label ? 0 : 4 - bonds.reduce((s, b) => s + (b.a === i || b.b === i ? b.order : 0), 0))
  })
  return Object.keys(n).sort().map((k) => k + n[k]).join(' ')
}

describe('structures', () => {
  it('has the right atoms for all 20 amino acids at pH 7', () => {
    const want: Record<string, string> = {
      Glycine: 'C2 H5 N1 O2', Alanine: 'C3 H7 N1 O2', Valine: 'C5 H11 N1 O2', Leucine: 'C6 H13 N1 O2', Isoleucine: 'C6 H13 N1 O2', Methionine: 'C5 H11 N1 O2 S1', Proline: 'C5 H9 N1 O2',
      Phenylalanine: 'C9 H11 N1 O2', Tyrosine: 'C9 H11 N1 O3', Tryptophan: 'C11 H12 N2 O2', Serine: 'C3 H7 N1 O3', Threonine: 'C4 H9 N1 O3', Cysteine: 'C3 H7 N1 O2 S1', Asparagine: 'C4 H8 N2 O3', Glutamine: 'C5 H10 N2 O3',
      'Aspartate (aspartic acid)': 'C4 H6 N1 O4', 'Glutamate (glutamic acid)': 'C5 H8 N1 O4', Lysine: 'C6 H15 N2 O2', Arginine: 'C6 H15 N4 O2', Histidine: 'C6 H9 N3 O2',
    }
    const got = Object.fromEntries(themeById('amino')!.modes[0].facts.map((f) => [f.back, formula(f.front.replace(/^~!?/, ''))]))
    expect(got).toEqual(want)
  })

  it('has the right atoms for the drawn hormones', () => {
    const want: Record<string, string> = {
      Testosterone: 'C19 H28 O2', Estradiol: 'C18 H24 O2', Progesterone: 'C21 H30 O2', Cortisol: 'C21 H30 O5', Epinephrine: 'C9 H13 N1 O3', Norepinephrine: 'C8 H11 N1 O3',
      Dopamine: 'C8 H11 N1 O2', 'T₄ (thyroxine)': 'C15 H11 I4 N1 O4', 'T₃': 'C15 H12 I3 N1 O4', Melatonin: 'C13 H16 N2 O2',
    }
    const drawn = themeById('hormones')!.modes.find((m) => m.id === 'draw')!.facts
    expect(Object.fromEntries(drawn.map((f) => [f.back, formula(f.front.slice(1))]))).toEqual(want)
  })

  it('draws every molecule without atoms on top of each other', () => {
    expect(molecules.length).toBeGreaterThan(100)
    const close: string[] = []
    for (const m of molecules) {
      const { atoms, bonds } = parseSmiles(m)
      for (const b of bonds) expect(Math.hypot(atoms[b.a].x - atoms[b.b].x, atoms[b.a].y - atoms[b.b].y), m).toBeCloseTo(1, 1)
      for (let i = 0; i < atoms.length; i++) for (let j = 0; j < i; j++) if (Math.hypot(atoms[i].x - atoms[j].x, atoms[i].y - atoms[j].y) < 0.9) close.push(m)
    }
    expect(close).toEqual([])
  })

  it('keeps every carbon in the reactions', () => {
    const carbons = (s: string) => smilesOf(s).reduce((t, m) => t + m.n * parseSmiles(m.smiles).atoms.filter((a) => !a.label || a.label === 'C' || a.label.startsWith('R')).length, 0) + (s.match(/HCN|CN⁻|KCN|CO₂/g)?.length ?? 0)
    for (const id of ['groups', 'reactions'])
      for (const f of themeById(id)!.modes.find((m) => m.id === 'product')!.facts) expect(carbons(f.back), `${f.front} → ${f.back}`).toBe(carbons(f.front))
  })

  it('writes each molecule one way only, so the same product is always recognized', () => {
    // Every atom is described by its neighbours, their neighbours and so on; the same list means the same molecule.
    const signature = (smiles: string) => {
      const { atoms, bonds } = parseSmiles(smiles)
      let names = atoms.map((a) => `${a.label}${a.h}${a.charge}`)
      for (let i = 0; i < 4; i++) names = names.map((n, at) => `${n}(${bonds.flatMap((x) => (x.a === at ? [x.order + names[x.b]] : x.b === at ? [x.order + names[x.a]] : [])).sort().join()})`)
      return names.sort().join(' ')
    }
    for (const id of ['groups', 'reactions']) {
      const written: Record<string, string> = {}
      const twice: string[] = []
      for (const m of themeById(id)!.modes.filter((x) => x.id === 'product'))
        for (const { smiles } of m.facts.flatMap((f) => smilesOf(f.back))) {
          const sig = signature(smiles)
          if ((written[sig] ??= smiles) !== smiles) twice.push(`${written[sig]} = ${smiles}`)
        }
      expect(twice).toEqual([])
    }
  })

  it('refuses text it cannot read', () => {
    expect(() => parseSmiles('C?C')).toThrow(/Can't read/)
    expect(() => parseSmiles('C1CC')).toThrow(/Unfinished/)
  })
})

describe('lenses and mirrors', () => {
  it('works out the image from the lens equation', () => {
    expect(imageOf({ device: 'convex-lens', distance: 3 })).toEqual({ at: expect.closeTo(1.5), size: expect.closeTo(-0.5) })
    expect(describeImage({ device: 'concave-mirror', distance: 2 })).toBe('Real, inverted, same size')
    expect(describeImage({ device: 'concave-mirror', distance: 1.5 })).toBe('Real, inverted, larger')
    expect(describeImage({ device: 'convex-lens', distance: 1 })).toMatch(/No image/)
    expect(describeImage({ device: 'convex-lens', distance: 0.5 })).toBe('Virtual, upright, larger')
    expect(describeImage({ device: 'convex-mirror', distance: 0.5 })).toBe('Virtual, upright, smaller')
  })
})

describe('themes', () => {
  it('belong to real subtopics and have ids of their own', () => {
    const ids = [...THEME_FACTS, ...factsOf(Object.keys(FACTS))].map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const f of THEME_FACTS) expect(FACTS[f.code], `${f.code} ${f.front}`).toBeTruthy()
    // The subtopic facts are plain text and must never be taken for drawings.
    expect(factsOf(Object.keys(FACTS)).filter((f) => isDrawn(f.front) || isDrawn(f.back))).toEqual([])
  })

  it('give every card one right answer and enough wrong ones', () => {
    for (const t of THEMES)
      for (const m of t.modes) {
        expect(m.facts.length, `${t.id} ${m.id}`).toBeGreaterThanOrEqual(9)
        for (const f of m.facts) {
          const q = ask(f)
          expect(q.choices.filter((c) => c === f.back)).toHaveLength(1)
          expect(q.choices.length, `${m.title}: ${f.front}`).toBeGreaterThanOrEqual(2)
          for (const no of f.never ?? []) expect(q.choices).not.toContain(no)
        }
      }
  })

  it('offers the posterior pituitary as the trap for ADH, and no second right step after pyruvate', () => {
    const card = (theme: string, id: string, front: string) => themeById(theme)!.modes.find((m) => m.id === id)!.facts.find((f) => f.front === front)!
    for (let i = 0; i < 30; i++) {
      expect(ask(card('hormones', 'source', 'ADH (vasopressin)')).choices).toContain('Posterior pituitary')
      expect(ask(card('metabolism', 'next', 'Pyruvate')).choices).not.toContain('Oxaloacetate')
    }
  })

  it('never offers a second reaction that makes the same product', () => {
    const f = themeById('groups')!.modes.find((m) => m.id === 'reactants')!.facts.find((x) => x.front === '~[R]C(=O)O')!
    expect(f.never).toEqual(['~[R]C(=O)O[R′] {H₃O⁺, excess water}'])
  })

  it('always offers the look-alike, and only stages of the same theorist', () => {
    for (const id of ['mind', 'people', 'society'])
      for (const f of themeById('lookalikes')!.modes.find((m) => m.id === id)!.facts) {
        expect(f.lure, f.front).toBeTruthy()
        expect(f.lure).not.toBe(f.back)
        expect(f.never ?? [], f.front).not.toContain(f.lure)
        expect(ask(f).choices).toContain(f.lure)
      }
    const kohlberg = themeById('stages')!.modes.find((m) => m.id === 'level')!.facts.find((f) => f.front.startsWith('Kohlberg'))!
    expect(ask(kohlberg).choices.sort()).toEqual(['Conventional', 'Postconventional', 'Preconventional'])
  })

  it('keeps a trap on every card but the one where it would be right', () => {
    const facts = (theme: string, id: string) => themeById(theme)!.modes.find((m) => m.id === id)!.facts
    const pause = facts('lookalikes', 'schedule').find((f) => f.front.startsWith('A pause'))!
    expect(pause.never).toEqual(expect.arrayContaining(['Fixed interval']))
    expect(facts('lookalikes', 'schedule').filter((f) => f.back === 'Fixed interval').flatMap((f) => f.never ?? [])).toEqual([])
    expect(facts('disorders', 'drug').find((f) => f.front === 'Heroin')!.never).toContain('Depressant')
    expect(facts('disorders', 'drug').find((f) => f.front === 'Alcohol')!.never).toContain('Opioid')
  })

  it('names only cards that exist when it keeps two answers apart', () => {
    const psych = ['thinkers', 'stages', 'lookalikes', 'disorders', 'society'].flatMap((id) => themeById(id)!.modes)
    const src = psych.flatMap((m) => m.facts.map((f) => [f.front, f.back])).flat()
    const pairs = [...themesSource.matchAll(/clash\(.*\[(.+)\]\),/g)].flatMap((m) => [...m[1].matchAll(/'([^']+) \/ ([^']+)'/g)].flatMap((p) => [p[1], p[2]]))
    expect(pairs.length).toBeGreaterThan(20)
    expect(pairs.filter((p) => !src.includes(p))).toEqual([])
  })

  it('draws every card', () => {
    const { container } = render(<>{sides.map((s) => <Content key={s} text={s} />)}</>)
    expect(container.querySelectorAll('svg').length).toBeGreaterThan(100)
    expect(container.querySelector('.katex-error')).toBeNull()
    expect(container.innerHTML).not.toMatch(/NaN|~|@convex/)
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

describe('themed quiz page', () => {
  it('goes from a theme to a mode to a drawn question, and keeps the answer', async () => {
    const repo = new LocalRepository()
    const user = userEvent.setup()
    open(repo, '/quick-recall')
    await user.click(await screen.findByRole('button', { name: /Functional groups/ }, { timeout: 5000 }))
    await user.click(await screen.findByRole('button', { name: /^Structure → Name/ }))
    const mode = themeById('groups')!.modes[0]
    const label = screen.getByTestId('prompt').querySelector('svg')!.getAttribute('aria-label')
    const fact = mode.facts.find((f) => label === `Structure ${f.front.slice(1)}`)!
    await user.click(screen.getByRole('button', { name: fact.back }))
    await user.click(screen.getByRole('button', { name: 'End' }))
    expect(await screen.findByRole('button', { name: /^Structure → Name/ })).toHaveTextContent(`0 of ${mode.facts.length} known`)
    await waitFor(async () => {
      const r = cleanRecall((await repo.getProfile())?.preferences?.quickRecall)
      expect(tallyFacts(r, mode.facts)).toMatchObject({ seen: 1, shaky: 1 })
    }, { timeout: 5000 })
    expect(tallyFacts(recordAnswer(EMPTY_RECALL, fact, false), mode.facts).seen).toBe(1)
  })
})
