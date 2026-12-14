import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Flashcard, FlashcardDeck, FlashcardReview } from '@/data/types'
import { allDeckNames, countsOf, dailyNewLimit, daysLeft, deckTree, dueReviews, studyable } from '@/features/flashcards/decks'
import { FlashcardsPage } from '@/features/flashcards/FlashcardsPage'
import { cardFromQuestion, passageLookup } from '@/features/flashcards/fromMistakes'
import { newSchedule } from '@/features/flashcards/schedule'
import { heatLevel, heatmapWeeks, longestStreak, reviewsPerDay, streak, todaySummary, trueRetention } from '@/features/flashcards/stats'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const AT = new Date(2026, 11, 9, 12, 0, 0)
const iso = (d: number, h = 12) => new Date(2026, 11, 9 + d, h, 0, 0).toISOString()

function card(id: string, over: Partial<Flashcard> = {}): Flashcard {
  return { id, user_id: 'u', deck: 'D', front: id, back: 'b', subject: null, category_code: null, topic_id: null, source: 'manual', source_ref: null, tags: [], suspended: false, created_at: iso(-30), updated_at: iso(-30), ...newSchedule(AT), ...over }
}
const deck = (name: string, over: Partial<FlashcardDeck> = {}): FlashcardDeck => ({ id: name, user_id: 'u', name, target_date: null, new_per_day: null, created_at: '', updated_at: '', ...over })
const review = (over: Partial<FlashcardReview>): FlashcardReview => ({ id: Math.random().toString(), user_id: 'u', card_id: 'x', rating: 3, state: 2, due: iso(0), stability: 1, difficulty: 5, elapsed_days: 1, last_elapsed_days: 1, scheduled_days: 5, learning_steps: 0, duration_ms: 5000, review: iso(0), created_at: iso(0), ...over })

describe('deck logic', () => {
  it('limits new cards per deck, spreading them to meet a finish-by date', () => {
    expect(daysLeft('2026-12-18', '2026-12-09')).toBe(10)
    expect(dailyNewLimit({ target_date: '2026-12-18', new_per_day: null }, 95, 5, '2026-12-09')).toBe(10)
    expect(dailyNewLimit({ target_date: '2026-12-01', new_per_day: null }, 7, 0, '2026-12-09')).toBe(7)
    expect(dailyNewLimit({ target_date: null, new_per_day: 3 }, 50, 0, '2026-12-09')).toBe(3)
    expect(dailyNewLimit(null, 50, 0, '2026-12-09')).toBe(20)

    const cards = [
      ...Array.from({ length: 30 }, (_, i) => card(`a${i}`, { deck: 'A', created_at: iso(-30 + i) })),
      ...Array.from({ length: 5 }, (_, i) => card(`b${i}`, { deck: 'B' })),
      card('rev', { deck: 'A', state: 2, due: iso(0, 1) }),
    ]
    const seen = [review({ card_id: 'b0', state: 0, review: iso(0, 9) })]
    cards[30] = { ...cards[30], state: 1 } // b0 was seen today and is now learning
    const s = studyable(cards, [deck('A', { new_per_day: 4 })], seen, AT)
    expect(s.filter((c) => c.deck === 'A' && c.state === 0).map((c) => c.id)).toEqual(['a0', 'a1', 'a2', 'a3'])
    expect(s.filter((c) => c.deck === 'B' && c.state === 0)).toHaveLength(4)
    expect(countsOf(s, AT)).toEqual({ fresh: 8, learn: 1, due: 1 })
  })

  it('builds a nested deck tree with counts that include sub-decks', () => {
    const cards = [card('1', { deck: 'MCAT::Bio' }), card('2', { deck: 'MCAT::Bio::Cells', state: 2, due: iso(0, 1) }), card('3', { deck: 'Psych' })]
    expect(allDeckNames(cards, [deck('Empty')])).toEqual(['Empty', 'MCAT', 'MCAT::Bio', 'MCAT::Bio::Cells', 'Psych'])
    const tree = deckTree(cards, cards, [deck('Empty')], AT)
    expect(tree.map((n) => n.name)).toEqual(['Empty', 'MCAT', 'Psych'])
    const mcat = tree[1]
    expect(mcat.counts).toEqual({ fresh: 1, learn: 0, due: 1 })
    expect(mcat.children[0].label).toBe('Bio')
    expect(mcat.children[0].children[0].name).toBe('MCAT::Bio::Cells')
    expect(dueReviews(mcat.cards, AT).map((c) => c.id)).toEqual(['2'])
  })
})

describe('flashcard stats', () => {
  it('counts the streak, today, heatmap levels and true retention', () => {
    const reviews = [
      review({ review: iso(0, 9), rating: 1, scheduled_days: 3 }),
      review({ review: iso(0, 10), rating: 3, scheduled_days: 30 }),
      review({ review: iso(0, 11), state: 0, duration_ms: 2000 }),
      review({ review: iso(-1) }),
      review({ review: iso(-2) }),
      review({ review: iso(-5) }),
      review({ review: iso(-6) }),
    ]
    const perDay = reviewsPerDay(reviews)
    expect(streak(perDay, AT)).toEqual({ days: 3, today: true })
    expect(streak(reviewsPerDay(reviews.slice(3)), AT)).toEqual({ days: 2, today: false })
    expect(longestStreak(perDay)).toBe(3)
    expect(todaySummary(reviews, AT)).toEqual({ cards: 3, seconds: 12, perCard: 4 })
    const [today, , week] = trueRetention(reviews, AT)
    expect(today.young).toEqual({ passed: 0, total: 1 })
    expect(today.mature).toEqual({ passed: 1, total: 1 })
    expect(today.total).toEqual({ passed: 1, total: 2 })
    expect(week.total.total).toBe(6)
    const weeks = heatmapWeeks(4, AT)
    expect(weeks).toHaveLength(4)
    expect(weeks.flat()).toContain('2026-12-09')
    expect(heatLevel(0, 10)).toBe(0)
    expect(heatLevel(10, 10)).toBe(4)
  })
})

describe('deck repository', () => {
  it('renames nested decks, postpones and deletes a deck with its cards', async () => {
    const repo = new LocalRepository()
    const [a, b] = await repo.createFlashcards([{ front: 'a', back: 'b', deck: 'Bio' }, { front: 'c', back: 'd', deck: 'Bio::Cells' }, { front: 'e', back: 'f', deck: 'Biology' }])
    await repo.saveFlashcardDeck('Bio::Cells', { new_per_day: 5 })
    expect(await repo.renameFlashcardDeck('Bio', 'MCAT::Bio')).toBe(2)
    expect((await repo.listFlashcards()).map((c) => c.deck)).toEqual(['MCAT::Bio', 'MCAT::Bio::Cells', 'Biology'])
    expect((await repo.listFlashcardDecks()).map((d) => [d.name, d.new_per_day])).toEqual([['MCAT::Bio::Cells', 5]])

    const before = Date.parse((await repo.listFlashcards())[0].due)
    expect(await repo.postponeFlashcards([a.id], 3)).toBe(1)
    expect(Date.parse((await repo.listFlashcards())[0].due)).toBeGreaterThanOrEqual(before + 3 * 86_400_000)
    await expect(repo.postponeFlashcards([a.id], 0)).rejects.toThrow(/1 to 365/)

    await repo.reviewFlashcard(b.id, newSchedule(), { rating: 3, state: 0, due: new Date().toISOString(), stability: 0, difficulty: 0, elapsed_days: 0, last_elapsed_days: 0, scheduled_days: 0, learning_steps: 0, duration_ms: 1, review: new Date().toISOString() })
    expect(await repo.deleteFlashcardDeck('MCAT')).toBe(2)
    expect((await repo.listFlashcards()).map((c) => c.deck)).toEqual(['Biology'])
    expect(await repo.listFlashcardReviews()).toHaveLength(0)
    expect(await repo.listFlashcardDecks()).toHaveLength(0)
    await expect(repo.saveFlashcardDeck('A:: ', {})).rejects.toThrow(/nested/)
  })

  it('suspends and unsuspends a deck with its nested decks only', async () => {
    const repo = new LocalRepository()
    await repo.createFlashcards([{ front: 'a', back: 'b', deck: 'Bio' }, { front: 'c', back: 'd', deck: 'Bio::Cells' }, { front: 'e', back: 'f', deck: 'Biology' }])
    expect(await repo.setDeckSuspended('Bio', true)).toBe(2)
    expect((await repo.listFlashcards()).map((c) => c.suspended)).toEqual([true, true, false])
    expect(await repo.setDeckSuspended('Bio', true)).toBe(0)
    expect(await repo.setDeckSuspended('Bio::Cells', false)).toBe(1)
    expect((await repo.listFlashcards()).map((c) => c.suspended)).toEqual([true, false, false])
  })

  it('keeps the passage on cards from missed questions', () => {
    const q = { id: 'q1', bank_question_id: null, passage_title: 'Enzymes', passage: 'Text of the passage.', stem: 'Why?', options: ['a', 'b', 'c', 'd'], answer: 1, selected: 0, explanation: 'Because.', category_codes: ['1A'] }
    expect(cardFromQuestion(q as never).context).toBe('Enzymes\n\nText of the passage.')
    expect(passageLookup([q as never]).get('practice:q1')).toBe('Enzymes\n\nText of the passage.')
  })
})

function renderPage(repo: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={['/flashcards']}>
            <Routes>
              <Route path="/flashcards" element={<FlashcardsPage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('deck list', () => {
  it('shows nested decks with counts, studies a deck with its passage, and deletes a deck', async () => {
    const repo = new LocalRepository()
    await repo.createFlashcards([
      { front: 'Which enzyme?', back: 'Hexokinase', deck: 'MCAT::Biochem', context: 'A long passage about glycolysis.' },
      { front: 'Second?', back: 'Yes', deck: 'MCAT::Biochem' },
      { front: 'Psych card', back: 'x', deck: 'Psych' },
    ])
    renderPage(repo)
    const mcat = await screen.findByRole('button', { name: 'MCAT' })
    expect(mcat.closest('div')).toHaveTextContent('MCAT200')
    fireEvent.click(screen.getByRole('button', { name: 'Show decks in MCAT' }))
    expect(screen.getByRole('button', { name: 'Biochem' })).toHaveAttribute('title', 'Study MCAT::Biochem')

    fireEvent.click(mcat)
    expect(await screen.findByText('A long passage about glycolysis.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('group', { name: /Card front/ }))
    fireEvent.click(screen.getByRole('button', { name: /Easy/ }))
    // The next card shows at once, before the save finishes.
    expect(within(screen.getByRole('group', { name: /Card front/ })).getAllByText('Second?').length).toBeGreaterThan(0)
    await waitFor(async () => expect(await repo.listFlashcardReviews()).toHaveLength(1))
    fireEvent.click(screen.getByRole('button', { name: /Delete card/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete card and its history' }))
    expect(await screen.findByText('All done for now!')).toBeInTheDocument()
    expect(await repo.listFlashcards()).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: /Back to decks/ }))

    fireEvent.click(await screen.findByRole('button', { name: 'Options for Psych' }))
    fireEvent.click(screen.getByRole('button', { name: /Delete deck/ }))
    fireEvent.click(screen.getByRole('button', { name: /Delete 1 card for good/ }))
    await waitFor(async () => expect((await repo.listFlashcards()).map((c) => c.front)).toEqual(['Which enzyme?']))
  })

  it('suspends a deck so nothing comes up, then unsuspends it', async () => {
    const repo = new LocalRepository()
    await repo.createFlashcards([{ front: 'p1', back: 'x', deck: 'Psych' }, { front: 'p2', back: 'x', deck: 'Psych' }, { front: 'o1', back: 'x', deck: 'Orgo' }])
    renderPage(repo)
    fireEvent.click(await screen.findByRole('button', { name: 'Options for Psych' }))
    fireEvent.click(screen.getByRole('button', { name: /Suspend deck/ }))
    expect(await screen.findByText('Suspended 2 cards.')).toBeInTheDocument()
    expect(await screen.findByText('Suspended')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Psych' })).toBeDisabled()
    expect((await repo.listFlashcards()).map((c) => c.suspended)).toEqual([true, true, false])
    fireEvent.click(screen.getByRole('button', { name: /Unsuspend deck/ }))
    expect(await screen.findByText('Unsuspended 2 cards.')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Suspended')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Psych' })).toBeEnabled()
  })

  it('creates a deck and saves a finish-by date', async () => {
    const repo = new LocalRepository()
    renderPage(repo)
    fireEvent.click(await screen.findByRole('button', { name: /Create deck/ }))
    fireEvent.change(screen.getByLabelText('New deck name'), { target: { value: 'CARS' } })
    fireEvent.click(screen.getByRole('button', { name: 'Create' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Options for CARS' }))
    fireEvent.change(screen.getByLabelText('Finish new cards by'), { target: { value: '2030-01-01' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(async () => expect((await repo.listFlashcardDecks())[0]).toMatchObject({ name: 'CARS', target_date: '2030-01-01' }))
  })
})

describe('hard cards and AI help', () => {
  it('groups cards you keep missing and plans a review', async () => {
    const { hardGroups, planForGroup, extraWithHelp } = await import('@/features/flashcards/trends')
    const cards = [
      card('a', { category_code: '1A', lapses: 4, front: 'Which amino acid is basic?\n\n[image:storage:x]' }),
      card('b', { category_code: '1A', lapses: 0 }),
      card('c', { deck: 'Psych::Memory', lapses: 1 }),
      card('d', { lapses: 5, category_code: '1A' }),
    ]
    const reviews = [review({ card_id: 'c', rating: 1, review: iso(-2) }), review({ card_id: 'c', rating: 1, review: iso(-1) }), review({ card_id: 'b', rating: 1, review: iso(-40) }), review({ card_id: 'b', rating: 1, review: iso(-3) })]
    const groups = hardGroups(cards, reviews, AT)
    expect(groups.map((g) => [g.key, g.cards.map((c) => c.id), g.lapses])).toEqual([['cat:1A', ['a', 'd'], 9], ['deck:Psych::Memory', ['c'], 1]])
    expect(groups[1]).toMatchObject({ label: 'Psych › Memory', againsRecent: 2 })
    const [review1, drill] = planForGroup(groups[0], AT)
    expect(review1).toMatchObject({ task_type: 'content_review', priority: 'high', scheduled_date: '2026-12-09' })
    expect(review1.title).toMatch(/^Review 1A · /)
    expect(review1.notes).toContain('• Which amino acid is basic?')
    expect(drill).toMatchObject({ task_type: 'flashcards', scheduled_date: '2026-12-10' })
    expect(extraWithHelp('Old note', 'mnemonic', 'HAL')).toBe('Old note\n\n💡 AI mnemonic (AI-written, general knowledge):\nHAL')
    expect(extraWithHelp(null, 'explain', 'Because')).toBe('🤖 AI explanation (AI-written, general knowledge):\nBecause')
  })

  it('asks AI for a mnemonic while studying and adds it to the card', async () => {
    const repo = new LocalRepository()
    await repo.createFlashcards([{ front: 'Basic amino acids?', back: 'His, Arg, Lys', deck: 'Bio' }])
    repo.cardHelp = async () => ({ model: 'test', text: 'HAL is basic' })
    renderPage(repo)
    fireEvent.click(await screen.findByRole('button', { name: /Study all/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Show answer' }))
    fireEvent.click(screen.getByText(/Still fuzzy\?/))
    fireEvent.click(screen.getByRole('button', { name: /Make a mnemonic/ }))
    expect(await screen.findByText('HAL is basic')).toBeInTheDocument()
    expect(screen.getByText(/written by AI from general knowledge/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Add to card/ }))
    await waitFor(async () => expect((await repo.listFlashcards())[0].extra).toContain('💡 AI mnemonic (AI-written, general knowledge):\nHAL is basic'))
    expect(await screen.findByText(/Added to the card's Extra note/)).toBeInTheDocument()
  })
})
