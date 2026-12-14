import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { EquationsPage } from '@/features/equations/EquationsPage'
import { buildRound, cleanMyEquations, equationQuickScan, EQUATIONS, guessSection, MY_EQ_MAX, toMyEquation, withAdded } from '@/features/equations/equations'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const SHEET = `Equation sheet
Combined gas law: P1V1/T1 = P2V2/T2
Henderson-Hasselbalch – pH = pKa + log(A/HA)
Bernoulli's equation
P + 1/2 rho v^2 + rho g h = constant
Page 2
The mean of the data is shown below`

describe('equations from an uploaded file', () => {
  it('quick-scans "name: formula", "name – formula" and name-over-formula lines', () => {
    const found = equationQuickScan(SHEET)
    expect(found.map((e) => [e.name, e.tex])).toEqual([
      ['Combined gas law', 'P1V1/T1 = P2V2/T2'],
      ['Henderson-Hasselbalch', 'pH = pKa + log(A/HA)'],
      ["Bernoulli's equation", 'P + 1/2 rho v^2 + rho g h = constant'],
    ])
    expect(found[1].section).toBe('chem')
    expect(guessSection('Standard deviation', 's = ...')).toBe('psych')
  })

  it('keeps your list clean, skips repeats and respects the size limit', () => {
    const a = toMyEquation({ name: 'Gas', tex: 'PV = nRT', vars: '', tip: '', section: 'chem', topic: '' }, 'sheet.pdf', '1')
    expect(a).toMatchObject({ id: 'my-1', topic: 'Yours', from: 'sheet.pdf' })
    expect(withAdded([a], [{ ...a, id: 'my-2', tex: 'PV=nRT' }])).toHaveLength(1)
    expect(() => withAdded([], Array.from({ length: MY_EQ_MAX + 1 }, (_, i) => ({ ...a, id: `my-${i}`, tex: `x = ${i}` })))).toThrow(/up to/)
    expect(cleanMyEquations([a, { id: 'kin-v', name: 'x', tex: 'y' }, { id: 'my-3', name: '', tex: 'y' }, null])).toEqual([a])
    expect(cleanMyEquations('nope')).toEqual([])
  })

  it('drills your equations alongside the built-in ones', () => {
    const mine = toMyEquation({ name: 'My gas law', tex: 'PV = nRT', vars: '', tip: '', section: 'chem', topic: 'Gases' }, 'f', 'g')
    const round = buildRound(['chem'], {}, 100, 7, [...EQUATIONS, mine])
    const item = round.find((r) => r.eq.id === 'my-g')!
    expect(item.choices).toHaveLength(4)
    expect(item.choices.every((c) => c.section === 'chem')).toBe(true)
  })
})

function renderPage(repo: LocalRepository) {
  render(<ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><EquationsPage /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>)
}

describe('Upload on Equation Drills', () => {
  it('quick-scans a file and adds the picked equations to the sheet and profile', async () => {
    const user = userEvent.setup()
    const repo = new LocalRepository()
    renderPage(repo)
    await user.click(await screen.findByRole('button', { name: /Upload/ }))
    await user.upload(screen.getByLabelText('Choose a file of equations'), new File([SHEET], 'sheet.txt', { type: 'text/plain' }))
    await user.click(await screen.findByRole('button', { name: /Quick scan/ }))
    expect(screen.getByText(/Found 3/)).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: "Keep Bernoulli's equation" }))
    await user.selectOptions(screen.getByLabelText('Section of equation 1'), 'chem')
    await user.click(screen.getByRole('button', { name: 'Add 2 to my drills' }))
    expect(await screen.findByText('Added 2 equations to your drills.')).toBeInTheDocument()
    const prefs = (await repo.getProfile())?.preferences as { myEquations?: { name: string; section: string }[] }
    expect(prefs.myEquations?.map((e) => [e.name, e.section])).toEqual([['Combined gas law', 'chem'], ['Henderson-Hasselbalch', 'chem']])

    // On the sheet, marked as yours, and deletable.
    const chem = screen.getByText(/Chemistry/, { selector: 'summary' }).closest('details')!
    await user.click(within(chem).getByText(/Chemistry/))
    await user.click(within(chem).getByRole('button', { name: 'Delete Combined gas law' }))
    await waitFor(async () => expect(((await repo.getProfile())?.preferences as { myEquations?: unknown[] }).myEquations).toHaveLength(1))
  })

  it('has the AI read it', async () => {
    const user = userEvent.setup()
    const repo = new LocalRepository()
    const ask = vi.spyOn(repo, 'extractEquations').mockResolvedValue({ model: 't', equations: [{ name: 'Snell', tex: 'n_1\\sin\\theta_1 = n_2\\sin\\theta_2', vars: 'n = index', tip: '', section: 'phys', topic: 'Optics' }] })
    renderPage(repo)
    await user.click(await screen.findByRole('button', { name: /Upload/ }))
    await user.upload(screen.getByLabelText('Choose a file of equations'), new File(['snell stuff'], 'optics.txt', { type: 'text/plain' }))
    await user.click(await screen.findByRole('button', { name: /Read with AI/ }))
    expect(await screen.findByText(/Found 1/)).toBeInTheDocument()
    expect(ask).toHaveBeenCalledWith({ text: 'snell stuff' })
    await user.click(screen.getByRole('button', { name: 'Add 1 to my drills' }))
    await waitFor(async () => expect(((await repo.getProfile())?.preferences as { myEquations?: { topic: string }[] }).myEquations?.[0].topic).toBe('Optics'))
  })
})
