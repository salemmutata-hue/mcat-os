import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { OUTLINE_TOPICS } from '@/data/aamcOutline'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import type { QuestionAttempt, Topic } from '@/data/types'
import { validateTopic } from '@/data/validation'
import { ContentMapPage } from '@/features/content-map/ContentMapPage'
import { ContentTopicPage } from '@/features/content-map/ContentTopicPage'
import { StudyNextCard } from '@/features/content-map/StudyNextCard'
import { ensureTopic } from '@/features/content-map/actions'
import {
  coverageOf,
  entryByCode,
  filterEntries,
  freeMinutesToday,
  linkCandidates,
  MAP_ENTRIES,
  practiceOf,
  reviewedUpdate,
  statusChange,
  statusOf,
  studyNext,
} from '@/features/content-map/contentMap'
import { ThemeProvider } from '@/theme/ThemeProvider'
import { todayKey } from '@/lib/dates'
import { COURSE } from '@/features/learn/content/library'

const TODAY = '2026-12-14'
const topic = (over: Partial<Topic>): Topic => ({
  id: over.id ?? 't1',
  user_id: 'u',
  parent_id: null,
  kind: 'topic',
  name: 'x',
  subject: null,
  summary: null,
  objectives: null,
  sort: 0,
  category_codes: [],
  created_at: '2026-12-01T00:00:00Z',
  updated_at: '2026-12-01T00:00:00Z',
  ...over,
})
const attempt = (topicId: string, ok: boolean, day = TODAY): QuestionAttempt =>
  ({ id: Math.random().toString(), topic_id: topicId, is_correct: ok, attempted_at: `${day}T10:00:00Z` }) as QuestionAttempt

describe('AAMC outline data', () => {
  it('has subtopics for every content category, with ids in outline order', () => {
    for (const c of CONTENT_CATEGORIES) {
      const list = OUTLINE_TOPICS[c.code]
      expect(list?.length, c.code).toBeGreaterThan(0)
      list.forEach((t, i) => expect(t.code).toBe(`${c.code}.${i + 1}`))
    }
    expect(MAP_ENTRIES).toHaveLength(150)
    expect(entryByCode('1A.1')?.name).toBe('Amino Acids')
    expect(entryByCode('1A.5')?.name).toBe('Control of Enzyme Activity')
    expect(entryByCode('5C.1')?.items).toContain('Chromatography: basic principles involved in separation process')
    // No AAMC intro or page text leaked into topic names.
    for (const e of MAP_ENTRIES) expect(e.name).not.toMatch(/content in this category|©|^\d+$/i)
  })
})

describe('Content Map logic', () => {
  it('keeps coverage and practice accuracy separate', () => {
    const e = entryByCode('1A.4')!
    const t = topic({ outline_code: '1A.4', covered_items: [0, 1, 99] })
    expect(coverageOf(e, t)).toMatchObject({ covered: 2, total: e.items.length })
    expect(practiceOf('t1', [], TODAY)).toBeNull()
    expect(practiceOf('t1', [attempt('t1', true), attempt('t1', false)], TODAY)).toMatchObject({ answered: 2, correct: 1, recentMissed: 1 })
  })

  it('treats a topic checked off as learned as Ready to Review, and spaces reviews out', () => {
    expect(statusOf(topic({ learned_at: '2026-12-01T00:00:00Z' }))).toBe('review')
    expect(statusOf(undefined)).toBe('not_started')
    const ready = statusChange(undefined, 'review', TODAY, new Date('2026-12-14T12:00:00Z'))
    expect(ready).toMatchObject({ study_status: 'review', review_due: '2026-12-17', review_step: 0 })
    expect(ready.learned_at).toBeTruthy()
    expect(statusChange(topic({ learned_at: 'x' }), 'learning', TODAY)).toMatchObject({ review_due: null, learned_at: null })
    expect(reviewedUpdate(topic({ review_step: 0 }), TODAY)).toEqual({ review_step: 1, review_due: '2026-12-21' })
    expect(validateTopic({ study_status: 'done' as never })).toMatch(/status/)
    expect(validateTopic({ outline_code: '1A' })).toMatch(/outline/)
  })

  it('recommends due reviews, then repeated misses, then started topics, then the next new topic', () => {
    const due = topic({ id: 'r', outline_code: '2A.1', study_status: 'review', review_due: '2026-12-10' })
    const missed = topic({ id: 'm', outline_code: '4A.1', study_status: 'practicing' })
    const started = topic({ id: 's', outline_code: '6A.1', study_status: 'learning', covered_items: [0] })
    const attempts = [attempt('m', false), attempt('m', false), attempt('m', true)]
    const picks = studyNext({ topics: [due, missed, started], attempts, mistakes: [], today: TODAY, free: 60 })
    expect(picks.map((p) => p.kind).slice(0, 4)).toEqual(['review', 'missed', 'continue', 'new'])
    expect(picks[0]).toMatchObject({ code: '2A.1' })
    expect(picks[0].reason).toMatch(/4 days ago/)
    expect(picks[1].reason).toMatch(/missed 2 of 3/)
    // With nothing started, the first new topic is the first stop on the road map, where Learn starts too.
    const fresh = studyNext({ topics: [], attempts: [], mistakes: [], today: TODAY, free: null })
    expect(fresh[0].kind).toBe('new')
    expect(fresh[0].code).toBe(COURSE[0].code)
    // The other sections stay one tap away.
    expect(new Set(fresh.map((p) => entryByCode(p.code)!.section))).toEqual(new Set(['bb', 'cp', 'ps']))
  })

  it('fits new topics into the free time left today', () => {
    expect(freeMinutesToday(null, [], TODAY)).toBeNull()
    const week = [0, 120, 120, 120, 120, 120, 60] // 2026-12-14 is a Monday
    const tasks = [{ scheduled_date: TODAY, status: 'todo', estimated_minutes: 100 }] as never
    expect(freeMinutesToday(week, tasks, TODAY)).toBe(20)
    const [first, pick] = studyNext({ topics: [], attempts: [], mistakes: [], today: TODAY, free: 20 })
    expect(first.reason).toMatch(/20 min free today, so split it over two days/)
    expect(pick.minutes).toBeLessThanOrEqual(20)
    expect(pick.reason).toMatch(/20 min free today/)
  })

  it('filters by section, status, due reviews and search', () => {
    const topics = [topic({ outline_code: '1A.1', study_status: 'review', review_due: TODAY })]
    const base = { section: 'all' as const, status: 'all' as const, dueOnly: false, query: '' }
    expect(filterEntries(MAP_ENTRIES, topics, { ...base, section: 'ps' }, TODAY).every((e) => e.section === 'ps')).toBe(true)
    expect(filterEntries(MAP_ENTRIES, topics, { ...base, status: 'review' }, TODAY).map((e) => e.code)).toEqual(['1A.1'])
    expect(filterEntries(MAP_ENTRIES, topics, { ...base, dueOnly: true }, TODAY).map((e) => e.code)).toEqual(['1A.1'])
    expect(filterEntries(MAP_ENTRIES, topics, { ...base, query: 'michaelis' }, TODAY).map((e) => e.code)).toEqual(['1A.5', '5E.1'])
  })

  it('suggests your existing topics in the same category for linking', () => {
    const mine = [topic({ id: 'a', name: 'Enzymes', category_codes: ['1A'] }), topic({ id: 'b', name: 'Optics', category_codes: ['4D'] })]
    expect(linkCandidates(entryByCode('1A.4')!, mine).map((t) => t.id)).toEqual(['a'])
  })
})

describe('Content Map pages', () => {
  beforeEach(() => localStorage.clear())

  const wrap = (repo: LocalRepository, path: string) =>
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={[path]}>
              <Routes>
                <Route path="/content-map" element={<ContentMapPage />} />
                <Route path="/content-map/:code" element={<ContentTopicPage />} />
                <Route path="/" element={<StudyNextCard />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )

  it('runs the flow: link an existing topic, plan it, update progress, log practice, and the recommendation follows', async () => {
    const repo = new LocalRepository()
    const old = await repo.createTopic({ name: 'Enzymes', category_codes: ['1A'] })
    await repo.createTask({ title: 'Biochem block', scheduled_date: todayKey() })

    const view = wrap(repo, '/content-map/1A.4')
    await screen.findByRole('heading', { level: 1, name: 'Enzyme Structure and Function' })
    expect(screen.getByText('No practice yet.')).toBeInTheDocument()

    // Link the topic you already had, so progress stays on it.
    fireEvent.change(screen.getByLabelText('Your topic'), { target: { value: old.id } })
    fireEvent.click(screen.getByRole('button', { name: 'Link' }))
    await screen.findByText(/Progress is saved on your topic/)
    expect((await repo.listTopics()).find((t) => t.id === old.id)?.outline_code).toBe('1A.4')

    // Add to the plan as a new block.
    fireEvent.change(screen.getByLabelText('Study block'), { target: { value: 'new:today' } })
    fireEvent.click(screen.getByRole('button', { name: /Add to plan/ }))
    await screen.findByText(/Added a \d+-minute block today/)
    expect((await repo.listTasks()).some((t) => t.topic_id === old.id && t.task_type === 'content_review')).toBe(true)

    // Status and a covered point.
    fireEvent.click(screen.getByRole('radio', { name: /Learning/ }))
    await waitFor(async () => expect((await repo.listTopics()).find((t) => t.id === old.id)?.study_status).toBe('learning'))
    fireEvent.click(screen.getByRole('checkbox', { name: 'Reduction of activation energy' }))
    await waitFor(async () => expect((await repo.listTopics()).find((t) => t.id === old.id)?.covered_items).toEqual([2]))

    // Log 4 questions, 1 right, with a mistake.
    const [n, right] = screen.getAllByRole('spinbutton')
    fireEvent.change(n, { target: { value: '4' } })
    fireEvent.change(right, { target: { value: '1' } })
    fireEvent.change(screen.getByLabelText('The mistake'), { target: { value: 'Mixed up inhibitors' } })
    fireEvent.click(screen.getByRole('button', { name: 'Log practice' }))
    await screen.findByText(/Logged 1 of 4 right/)
    expect(await screen.findByText('25%')).toBeInTheDocument()
    expect((await repo.listAttempts()).filter((a) => a.topic_id === old.id)).toHaveLength(4)
    expect((await repo.listMistakes())[0]).toMatchObject({ topic_id: old.id, description: 'Mixed up inhibitors' })
    expect((await repo.listTopics()).find((t) => t.id === old.id)?.study_status).toBe('practicing')
    view.unmount()

    // A fresh load (like a refresh) keeps it all, and Study Next now points at the missed topic.
    wrap(repo, '/')
    const card = await screen.findByText('Enzyme Structure and Function')
    expect(within(card.closest('div')!.parentElement!).getByText(/missed 3 of 4 questions/)).toBeInTheDocument()
  })

  it('shows the map with its version, and filters by status', async () => {
    const repo = new LocalRepository()
    await repo.createTopic({ name: 'Amino Acids', category_codes: ['1A'], outline_code: '1A.1', study_status: 'learning' })
    wrap(repo, '/content-map')
    expect(await screen.findByText(/What's on the MCAT® Exam\? \(AAMC, © 2020 edition\)/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Official outline/ })).toHaveAttribute('href', expect.stringContaining('aamc.org'))
    fireEvent.click(within(screen.getByLabelText('Status filter')).getByRole('button', { name: /Learning/ }))
    await waitFor(() => expect(screen.queryByText('Protein Structure')).not.toBeInTheDocument())
    expect(screen.getAllByText('Amino Acids').length).toBeGreaterThan(0)
  })

  it('keeps working for topics made before the map (no new fields)', async () => {
    const repo = new LocalRepository()
    const t = await ensureTopic(repo, entryByCode('9A.1')!, [])
    expect(t).toMatchObject({ outline_code: '9A.1', category_codes: ['9A'], subject: 'sociology' })
    await expect(ensureTopic(repo, entryByCode('9A.1')!, [])).rejects.toThrow(/already linked/)
  })
})
