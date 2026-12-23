import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import initSqlJs from 'sql.js'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Flashcard, NewPracticeQuestion } from '@/data/types'
import { htmlToText, parseAnkiText, toAnkiText } from '@/features/flashcards/anki'
import { FlashcardsPage } from '@/features/flashcards/FlashcardsPage'
import { cardFromQuestion, questionsWithoutCards } from '@/features/flashcards/fromMistakes'
import { dueQueue, formatInterval, newLeftToday, newSchedule, previewIntervals, rate } from '@/features/flashcards/schedule'
import { ThemeProvider } from '@/theme/ThemeProvider'

vi.mock('@/features/flashcards/apkg', async (orig) => ({ ...(await orig<typeof import('@/features/flashcards/apkg')>()), loadSql: () => initSqlJs() }))

beforeEach(() => localStorage.clear())

const T0 = new Date('2026-12-09T12:00:00Z')

function card(id: string, over: Partial<Flashcard> = {}): Flashcard {
  return { id, user_id: 'u', deck: 'D', front: id, back: 'b', subject: null, category_code: null, topic_id: null, source: 'manual', source_ref: null, tags: [], suspended: false, created_at: T0.toISOString(), updated_at: T0.toISOString(), ...newSchedule(T0), ...over }
}

describe('FSRS scheduling', () => {
  it('moves a new card through learning into review, and Again brings a review card back as a lapse', () => {
    let s = newSchedule(T0)
    const p = previewIntervals(s, T0)
    expect(p[1]).toBe('1m')
    expect(p[3]).toBe('10m')
    const first = rate(s, 3, T0, 4200)
    expect(first.schedule.state).toBe(1)
    expect(first.log).toMatchObject({ rating: 3, state: 0, duration_ms: 4200 })
    s = first.schedule
    const second = rate(s, 3, new Date(s.due))
    expect(second.schedule.state).toBe(2)
    expect(Date.parse(second.schedule.due)).toBeGreaterThan(Date.parse(s.due) + 86_400_000)
    const lapse = rate(second.schedule, 1, new Date(second.schedule.due))
    expect(lapse.schedule.state).toBe(3)
    expect(lapse.schedule.lapses).toBe(1)
  })

  it('formats intervals', () => {
    expect(formatInterval(30_000)).toBe('1m')
    expect(formatInterval(10 * 60_000)).toBe('10m')
    expect(formatInterval(5 * 3_600_000)).toBe('5h')
    expect(formatInterval(3 * 86_400_000)).toBe('3d')
    expect(formatInterval(90 * 86_400_000)).toBe('3mo')
    expect(formatInterval(500 * 86_400_000)).toBe('1.4y')
  })

  it('queues learning cards, then due reviews, then new cards up to the daily limit, and skips paused ones', () => {
    const past = new Date(T0.getTime() - 3_600_000).toISOString()
    const later = new Date(T0.getTime() + 5 * 86_400_000).toISOString()
    const cards = [
      card('new1'), card('new2'), card('new3'),
      card('rev', { state: 2, due: past }), card('notYet', { state: 2, due: later }),
      card('learn', { state: 1, due: past }), card('paused', { state: 2, due: past, suspended: true }),
    ]
    const q = dueQueue(cards, T0, 2)
    expect(q.queue.map((c) => c.id)).toEqual(['learn', 'rev', 'new1', 'new2'])
    expect(q).toMatchObject({ learning: 1, review: 1, fresh: 2 })
    expect(newLeftToday([{ state: 0, review: T0.toISOString() }, { state: 2, review: T0.toISOString() }], T0, 20)).toBe(19)
  })

  it('shows a learning card early when nothing else is left (learn-ahead)', () => {
    const soon = new Date(T0.getTime() + 8 * 60_000).toISOString()
    const far = new Date(T0.getTime() + 60 * 60_000).toISOString()
    expect(dueQueue([card('a', { state: 1, due: soon }), card('b', { state: 1, due: far })], T0, 0).queue.map((c) => c.id)).toEqual(['a'])
  })
})

describe('Anki text files', () => {
  it('reads Anki plain-text exports with headers, HTML, decks and tags', () => {
    const text = '#separator:tab\n#html:true\n#deck column:3\n#tags column:4\nWhat is Km?\tSubstrate conc. at <b>½ Vmax</b><br>Lower = tighter\tMCAT::Biochem\tenzymes kinetics\nNo back here\t\tMCAT::Biochem\t\n"Quoted ""front"""\tBack &amp; more\tBio\t\n'
    const { cards, skipped } = parseAnkiText(text)
    expect(skipped).toBe(1)
    expect(cards).toHaveLength(2)
    expect(cards[0]).toMatchObject({ front: 'What is Km?', back: 'Substrate conc. at ½ Vmax\nLower = tighter', deck: 'Biochem', tags: ['enzymes', 'kinetics'], source: 'anki' })
    expect(cards[1]).toMatchObject({ front: 'Quoted "front"', back: 'Back & more', deck: 'Bio' })
  })

  it('guesses the separator for plain CSV and uses the file name as the deck', () => {
    const { cards } = parseAnkiText('pKa?,pH at half-equivalence\nATP yield?,about 30-32\n', 'Gen chem')
    expect(cards.map((c) => [c.front, c.back, c.deck])).toEqual([['pKa?', 'pH at half-equivalence', 'Gen chem'], ['ATP yield?', 'about 30-32', 'Gen chem']])
  })

  it('turns cloze, pictures and entities into text', () => {
    expect(htmlToText('{{c1::Glycolysis}} happens in the <i>cytosol</i> <img src="a.png"> &#8594; &lt;ok&gt;')).toBe('[Glycolysis] happens in the cytosol [picture] → <ok>')
  })

  it('exports cards that read back the same', () => {
    const out = toAnkiText([{ front: 'Line 1\nLine "2"', back: 'A < B & C', deck: 'Bio', tags: ['high yield'] }])
    expect(out.split('\n').slice(0, 4)).toEqual(['#separator:tab', '#html:true', '#deck column:3', '#tags column:4'])
    const back = parseAnkiText(out)
    expect(back.cards[0]).toMatchObject({ front: 'Line 1\nLine "2"', back: 'A < B & C', deck: 'Bio', tags: ['high_yield'] })
  })
})

const pq: NewPracticeQuestion = { question_type: 'discrete', passage_title: null, passage: null, stem: 'Which enzyme?', options: ['Hexokinase', 'PFK-1', 'Pyruvate kinase', 'Aldolase'], answer: 1, explanation: 'PFK-1 is the committed step.', skill: 1, category_codes: ['1D'], resource_id: null, cited_pages: [] }

describe('cards from missed questions', () => {
  it('puts question and choices on the front, the answer and explanation on the back, once per question', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'S' }, [pq])
    const [q] = (await repo.listPracticeQuestions(set.id))
    const answered = await repo.answerPracticeQuestion(q.id, { selected: 0, confidence: 'certain', is_correct: false, time_seconds: 20, attempt_id: null, answered_at: T0.toISOString() })
    const c = cardFromQuestion(answered)
    expect(c.front).toBe('Which enzyme?\n\nA. Hexokinase\nB. PFK-1\nC. Pyruvate kinase\nD. Aldolase')
    expect(c.back).toBe('Answer: B. PFK-1\nYou picked A.\n\nPFK-1 is the committed step.')
    expect(c).toMatchObject({ deck: 'Missed questions', category_code: '1D', source: 'mistake', source_ref: `practice:${q.id}` })
    expect(questionsWithoutCards([answered, answered], [])).toHaveLength(1)
    expect(questionsWithoutCards([answered], [{ source_ref: `practice:${q.id}` }])).toHaveLength(0)
  })
})

function renderPage(repo: LocalRepository, path = '/flashcards') {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/flashcards" element={<FlashcardsPage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Flashcards page', () => {
  it('adds a card, studies it with flip and rating, undoes, and saves the review', async () => {
    const repo = new LocalRepository()
    renderPage(repo)
    expect(await screen.findByText('No decks yet')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Deck'), { target: { value: 'Biochem' } })
    fireEvent.change(screen.getByLabelText('Front (question)'), { target: { value: 'Km of a competitive inhibitor?' } })
    fireEvent.change(screen.getByLabelText('Back (answer)'), { target: { value: 'Goes up; Vmax unchanged' } })
    fireEvent.click(screen.getByRole('button', { name: /Add card/ }))
    expect(await screen.findByText('1 card to study today')).toBeInTheDocument()
    expect(await repo.listFlashcards()).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: /Study all/ }))
    const front = await screen.findByRole('group', { name: /Card front/ })
    expect(within(front).getAllByText('Km of a competitive inhibitor?').length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: /Good/ })).not.toBeInTheDocument()
    fireEvent.click(front)
    expect(screen.getByRole('button', { name: /Good/ })).toHaveTextContent('10m')
    fireEvent.click(screen.getByRole('button', { name: /Easy/ }))
    expect(await screen.findByText('All done for now!')).toBeInTheDocument()
    let [saved] = await repo.listFlashcards()
    expect(saved.state).toBe(2)
    expect(await repo.listFlashcardReviews()).toHaveLength(1)

    fireEvent.click(screen.getByRole('button', { name: /Undo/ }))
    await screen.findByRole('group', { name: /Card back/ })
    ;[saved] = await repo.listFlashcards()
    expect(saved.state).toBe(0)
    expect(await repo.listFlashcardReviews()).toHaveLength(0)
    // Keys are ignored until the undo has finished saving.
    await waitFor(() => expect(screen.getByRole('button', { name: /Pause card/ })).toBeEnabled())
    fireEvent.keyDown(window, { key: '3' })
    await waitFor(async () => expect((await repo.listFlashcards())[0].state).toBe(1))
  })

  it('imports an Anki text file and makes cards from missed questions', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'S' }, [pq])
    const [q] = await repo.listPracticeQuestions(set.id)
    await repo.answerPracticeQuestion(q.id, { selected: 3, confidence: 'guessed', is_correct: false, time_seconds: 30, attempt_id: null, answered_at: T0.toISOString() })
    renderPage(repo)
    fireEvent.click(await screen.findByRole('button', { name: /Make 1 card/ }))
    expect(await screen.findByText('Made 1 card.')).toBeInTheDocument()
    expect(await screen.findByText('Every missed question already has a card.')).toBeInTheDocument()

    const file = new File(['#separator:tab\n#html:false\nFront A\tBack A\nFront B\tBack B\n'], 'Physics.txt', { type: 'text/plain' })
    fireEvent.change(screen.getByLabelText('Anki file'), { target: { files: [file] } })
    fireEvent.click(await screen.findByRole('button', { name: 'Import 2 cards' }))
    expect(await screen.findByText('Imported 2 cards from Physics.txt.')).toBeInTheDocument()
    const cards = await repo.listFlashcards()
    expect(cards.map((c) => c.deck).sort()).toEqual(['Missed questions', 'Physics', 'Physics'])
  })

  it('says so when an .apkg file cannot be read', async () => {
    renderPage(new LocalRepository())
    const file = new File(['x'], 'deck.apkg')
    fireEvent.change(await screen.findByLabelText('Anki file'), { target: { files: [file] } })
    expect(await screen.findByText(/Could not read this Anki package/, { selector: '[role=alert] *, [role=alert]' })).toBeInTheDocument()
  })
})
