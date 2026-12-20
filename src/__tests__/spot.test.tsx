import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { plainStory, STORIES, storyParts } from '@/features/flashcards/psychSocStories'
import { cardFromTerm, PSYCH_SOC_CODES, PSYCH_SOC_TERMS } from '@/features/flashcards/psychSocTerms'
import { SpotStoriesCard } from '@/features/spot/SpotStoriesCard'
import { SpotPage } from '@/features/spot/SpotPage'
import { areaStats, buildRound, cleanSpot, distractors, EMPTY_SPOT, missedItems, recordAnswer, spotItems } from '@/features/spot/spot'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const allTerms = PSYCH_SOC_CODES.flatMap((code) => PSYCH_SOC_TERMS[code].map((t) => ({ code, t })))

describe('Psych/Soc stories', () => {
  it('gives every starter term one story with a marked giveaway', () => {
    const ids = new Set(allTerms.map((x) => x.t.id))
    expect(Object.keys(STORIES).filter((k) => !ids.has(k))).toEqual([])
    for (const { t } of allTerms) {
      expect(t.story, t.id).toBeTruthy()
      const parts = storyParts(t.story!)
      expect(parts.some((p) => p.giveaway), t.id).toBe(true)
      expect(parts.map((p) => p.text).join(''), t.id).toBe(plainStory(t.story!))
      expect(plainStory(t.story!), t.id).not.toMatch(/[{}]/)
      // The story describes the concept without naming it.
      expect(plainStory(t.story!).toLowerCase(), t.id).not.toContain(t.term.toLowerCase())
    }
  })

  it('puts the story on the back of term cards', () => {
    const t = PSYCH_SOC_TERMS['6A'].find((x) => x.id === 'sensory-adaptation')!
    const card = cardFromTerm('6A', t)
    expect(card.back).toContain('Everyday story: Jae moves into an apartment')
    expect(card.back).not.toMatch(/[{}]/)
  })
})

describe('Spot the Concept rounds', () => {
  it('builds rounds of four different choices, wrong ones from the same area first', () => {
    const round = buildRound({ codes: ['7B'], rng: () => 0.42 })
    expect(round).toHaveLength(10)
    for (const q of round) {
      const ids = q.choices.map((c) => c.term.id)
      expect(new Set(ids).size).toBe(4)
      expect(ids).toContain(q.item.term.id)
      expect(q.choices.every((c) => c.code === '7B')).toBe(true)
    }
    const item = spotItems(['8A'])[0]
    expect(distractors(item).every((d) => d.code === '8A' && d.term.id !== item.term.id)).toBe(true)
  })

  it('tracks misses per term and can redo only those', () => {
    const [a, b] = spotItems(['7C'])
    let rec = recordAnswer(EMPTY_SPOT, a, false, '2026-12-20T10:00:00Z')
    rec = recordAnswer(rec, b, true, '2026-12-20T10:01:00Z')
    expect(missedItems(rec).map((x) => x.term.id)).toEqual([a.term.id])
    expect(buildRound({ mode: 'missed', rec }).map((q) => q.item.term.id)).toEqual([a.term.id])
    // Mixed rounds put misses first.
    expect(buildRound({ codes: ['7C'], rec, size: 1 })[0].item.term.id).toBe(a.term.id)
    rec = recordAnswer(rec, a, true)
    expect(missedItems(rec)).toEqual([])
    const s = areaStats(rec).find((x) => x.code === '7C')!
    expect(s).toMatchObject({ seen: 2, answers: 3, right: 2, missed: 0, terms: PSYCH_SOC_TERMS['7C'].length })
    expect(areaStats(rec).find((x) => x.code === '6A')).toMatchObject({ seen: 0, answers: 0 })
  })

  it('cleans saved records', () => {
    expect(cleanSpot(null)).toEqual(EMPTY_SPOT)
    expect(
      cleanSpot({ rounds: 2.7, terms: { 'psychsoc:7C:shaping': { right: 1, wrong: -3, last: 'wrong', at: 'x' }, junk: { right: 1 }, 'psychsoc:7C:empty': { right: 0, wrong: 0 } } }),
    ).toEqual({ rounds: 2, terms: { 'psychsoc:7C:shaping': { right: 1, wrong: 0, last: 'wrong', at: 'x' } } })
  })
})

function wrap(repo: LocalRepository, ui: React.ReactNode, path = '/spot') {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>{ui}</MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

/** The term a story on screen belongs to. */
function termForStoryOnScreen(code: string) {
  return PSYCH_SOC_TERMS[code].find((t) => screen.queryByText((_, el) => el?.tagName === 'P' && el.textContent === plainStory(t.story!)))!
}

describe('Spot the Concept page', () => {
  it('plays a round, highlights the giveaway and saves the answer', async () => {
    const repo = new LocalRepository()
    wrap(repo, <SpotPage />, '/spot?area=9B')
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Start a round/ }, { timeout: 5000 }))
    expect(screen.getByText(/Story 1 of 10/)).toBeInTheDocument()
    const term = termForStoryOnScreen('9B')
    await user.click(screen.getByRole('button', { name: term.term }))
    expect(screen.getByText('✅ Spotted it!')).toBeInTheDocument()
    // Some stories mark more than one giveaway phrase.
    expect(screen.getAllByTitle('The giveaway').length).toBeGreaterThan(0)
    await waitFor(async () => {
      const prefs = (await repo.getProfile())?.preferences as Record<string, unknown>
      expect(cleanSpot(prefs?.spotConcept).terms[`psychsoc:9B:${term.id}`]).toMatchObject({ right: 1, wrong: 0, last: 'right' })
    }, { timeout: 5000 })
    await user.click(screen.getByRole('button', { name: /Next story/ }))
    expect(screen.getByText(/Story 2 of 10/)).toBeInTheDocument()
  })

  it('shows a story with tap-to-reveal on Psych/Soc topic pages only', async () => {
    const repo = new LocalRepository()
    const { unmount } = wrap(repo, <SpotStoriesCard codes={['1A']} />)
    expect(screen.queryByText('🧍 Everyday examples')).toBeNull()
    unmount()
    wrap(repo, <SpotStoriesCard codes={['6C']} />)
    expect(screen.getByText('🧍 Everyday examples')).toBeInTheDocument()
    const first = PSYCH_SOC_TERMS['6C'][0]
    expect(screen.queryByText(first.definition, { exact: false })).toBeNull()
    await userEvent.setup().click(screen.getByRole('button', { name: /Show the concept/ }))
    expect(screen.getByText(first.term)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Spot the Concept round/ })).toHaveAttribute('href', '/spot?area=6C')
  })
})
