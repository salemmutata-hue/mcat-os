import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import { DataProvider, useRepoQuery } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { validateFlashcard } from '@/data/validation'
import { PsychSocTerms } from '@/features/flashcards/PsychSocTerms'
import { cardFromTerm, missingTermCards, PSYCH_SOC_CODES, PSYCH_SOC_TERMS, TERM_NOTE, termCoverage, termRef } from '@/features/flashcards/psychSocTerms'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('Psych/Soc term list', () => {
  it('covers every Psych/Soc AAMC area with unique, valid cards', () => {
    const psych = CONTENT_CATEGORIES.filter((c) => c.concept >= 6).map((c) => c.code)
    expect(PSYCH_SOC_CODES.sort()).toEqual([...psych].sort())
    const refs = new Set<string>()
    for (const code of PSYCH_SOC_CODES) {
      expect(PSYCH_SOC_TERMS[code].length).toBeGreaterThanOrEqual(8)
      for (const t of PSYCH_SOC_TERMS[code]) {
        const card = cardFromTerm(code, t)
        expect(validateFlashcard(card)).toBeNull()
        expect(card.extra).toBe(TERM_NOTE)
        expect(card.deck).toMatch(new RegExp(`^Psych/Soc terms::${code} `))
        refs.add(card.source_ref!)
      }
    }
    expect(refs.size).toBe(PSYCH_SOC_CODES.reduce((n, c) => n + PSYCH_SOC_TERMS[c].length, 0))
  })

  it('skips terms you already have', () => {
    const first = PSYCH_SOC_TERMS['7C'][0]
    const have = [{ source_ref: termRef('7C', first.id) }]
    const cards = missingTermCards(['7C'], have)
    expect(cards).toHaveLength(PSYCH_SOC_TERMS['7C'].length - 1)
    expect(cards.some((c) => c.front === first.term)).toBe(false)
    expect(termCoverage(have).find((a) => a.code === '7C')).toEqual({ code: '7C', total: PSYCH_SOC_TERMS['7C'].length, have: 1 })
  })
})

describe('Psych/Soc term card', () => {
  it('adds the picked areas once', async () => {
    const repo = new LocalRepository()
    const view = () => (
      <ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><Wrapper /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>
    )
    render(view())
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: 'Pick none' }))
    await user.click(screen.getByRole('button', { name: /^Add 8A / }))
    await user.click(screen.getByRole('button', { name: `Add ${PSYCH_SOC_TERMS['8A'].length} cards` }))
    expect(await screen.findByText(/Added \d+ cards under "Psych\/Soc terms"/)).toBeInTheDocument()
    const cards = await repo.listFlashcards()
    expect(cards).toHaveLength(PSYCH_SOC_TERMS['8A'].length)
    expect(cards.every((c) => c.category_code === '8A' && c.subject === 'psych_soc')).toBe(true)
    await waitFor(() => expect(screen.getByRole('button', { name: /^All added 8A / })).toBeDisabled())
  })
})

function Wrapper() {
  const q = useRepoQuery('flashcards', (r) => r.listFlashcards())
  return q.data ? <PsychSocTerms cards={q.data} /> : null
}
