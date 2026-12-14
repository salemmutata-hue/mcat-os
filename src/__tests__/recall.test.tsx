import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { entryByCode } from '@/features/content-map/contentMap'
import { RecallPage } from '@/features/recall/RecallPage'
import { pastAttempts, recallBody, recallTitle, scoreOf } from '@/features/recall/recall'
import { ThemeProvider } from '@/theme/ThemeProvider'

describe('blank-page recall helpers', () => {
  it('scores with half credit, keeps the score in the title and reads history back', () => {
    expect(scoreOf(['got', 'partly', undefined], 3)).toEqual({ got: 1.5, total: 3, share: 0.5 })
    expect(scoreOf([], 0).share).toBe(0)
    const e = entryByCode('1A.3')!
    const t = recallTitle(e, '2026-12-14', { got: 2, total: 3 })
    expect(t).toBe('Blank-page recall · 1A.3 Nonenzymatic Protein Function · 2026-12-14 · 2/3')
    const notes = [
      { id: 'a', title: t, created_at: '' },
      { id: 'b', title: recallTitle(e, '2026-12-15', null), created_at: '' },
      { id: 'c', title: 'Blank-page recall · 1A.31 Other · 2026-12-16', created_at: '' },
      { id: 'd', title: 'My own note', created_at: '' },
    ]
    expect(pastAttempts(notes, '1A.3')).toEqual([
      { id: 'b', day: '2026-12-15', got: null, total: null },
      { id: 'a', day: '2026-12-14', got: 2, total: 3 },
    ])
    const body = recallBody(e, 'binding stuff', ['got', 'partly'], false)
    expect(body).toContain('✅ Binding (BC)')
    expect(body).toContain('🟡 Immune system')
    expect(body).toContain('❌ Motors')
    expect(body).toContain('Missed: Motors')
  })
})

describe('Blank-page recall page', () => {
  beforeEach(() => localStorage.clear())
  it('hides notes, reveals the source beside the attempt, and saves marks, coverage and misses', async () => {
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ subject: 'biochem', name: 'Proteins', outline_code: '1A.3' })
    await repo.createNote({ topic_id: topic.id, title: 'My secret note', body: 'Hemoglobin binds O2' })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/recall/1A.3']}>
              <Routes>
                <Route path="/recall/:code" element={<RecallPage />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    const box = await screen.findByLabelText('What you remember')
    expect(screen.queryByText('My secret note')).not.toBeInTheDocument()
    const reveal = screen.getByRole('button', { name: /Reveal the source/ })
    expect(reveal).toBeDisabled()
    fireEvent.change(box, { target: { value: 'Antibodies bind antigens; myosin is a motor' } })
    fireEvent.click(reveal)
    expect(await screen.findByText('My secret note')).toBeInTheDocument()
    expect(screen.getByText('Antibodies bind antigens; myosin is a motor')).toBeInTheDocument()
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'Immune system' })).getByRole('radio', { name: /Got it/ }))
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'Motors' })).getByRole('radio', { name: /Partly/ }))
    fireEvent.click(screen.getByRole('button', { name: /send misses to Mistake to mastery/ }))
    expect(await screen.findByText(/1 missed point added to Mistake to mastery/)).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listTopics())[0].covered_items).toEqual([1]))
    const notes = await repo.listNotes({ topicId: topic.id })
    expect(notes.some((n) => /^Blank-page recall · 1A\.3 .* · 1\.5\/3$/.test(n.title))).toBe(true)
    const mistakes = await repo.listMistakes()
    expect(mistakes).toHaveLength(1)
    expect(mistakes[0]).toMatchObject({ topic_id: topic.id, mistake_type: 'knowledge_gap' })
    expect(mistakes[0].description).toContain('Binding (BC)')
  })
})
