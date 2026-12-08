import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { CARS_SKILLS, CONTENT_CATEGORIES } from '@/data/curriculum'
import { LocalRepository } from '@/data/localRepository'
import { ThemeProvider } from '@/theme/ThemeProvider'
import sql from '../../supabase/migrations/20261208000300_curriculum_topics_notes.sql?raw'

function renderApp(path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('curriculum', () => {
  it('matches the database seed exactly', () => {
    const seeded = [...sql.matchAll(/\('([0-9A-Z-]+)', 'mcat', '(\w+)', (\d+|null), '((?:[^']|'')*)', \d+\)/g)].map((m) => ({
      code: m[1],
      concept: m[3] === 'null' ? null : Number(m[3]),
      title: m[4].replace(/''/g, "'"),
    }))
    const expected = [
      ...CONTENT_CATEGORIES.map((c) => ({ code: c.code, concept: c.concept, title: c.title })),
      ...CARS_SKILLS.map((s) => ({ code: s.code, concept: null, title: s.title })),
    ]
    expect(seeded).toEqual(expected)
    expect(seeded).toHaveLength(34)
  })
})

describe('LocalRepository topics and notes', () => {
  it('creates topics with several categories and unlinks on delete', async () => {
    const repo = new LocalRepository(localStorage)
    const parent = await repo.createTopic({ name: ' Acids and Bases ', subject: 'gen_chem', category_codes: ['5A', '1A', '5A'] })
    expect(parent.name).toBe('Acids and Bases')
    expect(parent.category_codes).toEqual(['5A', '1A'])
    const child = await repo.createTopic({ name: 'Buffers', parent_id: parent.id, kind: 'subtopic' })
    const note = await repo.createNote({ topic_id: parent.id, title: 'HH', body: 'pH = pKa + log(A-/HA)' })
    const task = await repo.createTask({ title: 'Review', topic_id: parent.id })
    await repo.deleteTopic(parent.id)
    expect((await repo.listTopics()).map((t) => [t.id, t.parent_id])).toEqual([[child.id, null]])
    expect((await repo.listNotes())[0]).toMatchObject({ id: note.id, topic_id: null })
    expect((await repo.listTasks())[0]).toMatchObject({ id: task.id, topic_id: null })
  })

  it('rejects invalid topics and empty notes', async () => {
    const repo = new LocalRepository(localStorage)
    await expect(repo.createTopic({ name: '  ' })).rejects.toThrow()
    await expect(repo.createTopic({ name: 'X', category_codes: ['99Z'] })).rejects.toThrow(/category/)
    await expect(repo.createNote({ title: ' ', body: ' ' })).rejects.toThrow(/empty/)
    const t = await repo.createTopic({ name: 'A' })
    await expect(repo.updateTopic(t.id, { parent_id: t.id })).rejects.toThrow(/own parent/)
  })

  it('migrates old local data without topic links', async () => {
    localStorage.setItem('mcat-os:local-db:v1', JSON.stringify({ tasks: [{ id: 'x', title: 'old', scheduled_date: null, priority: 'medium', created_at: '' }], sessions: [] }))
    const repo = new LocalRepository(localStorage)
    expect((await repo.listTasks())[0].topic_id).toBeNull()
    expect(await repo.listTopics()).toEqual([])
  })
})

describe('topics UI', () => {
  it('creates a topic in a content category, opens its workspace and adds a note', async () => {
    const user = userEvent.setup()
    renderApp('/subjects')
    await user.click(await screen.findByRole('button', { name: /5A Unique nature of water/ }))
    await user.click(screen.getByRole('button', { name: /Add a topic to 5A/ }))
    await user.type(screen.getByLabelText('Name'), 'Acids and Bases')
    expect(screen.getByRole('checkbox', { name: /5A Unique nature of water/ })).toBeChecked()
    await user.click(screen.getByRole('button', { name: 'Create topic' }))

    await user.click(await screen.findByRole('link', { name: /Acids and Bases/ }))
    expect(await screen.findByRole('heading', { name: 'Acids and Bases' })).toBeInTheDocument()
    expect(screen.getByText('No notes for this topic yet.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Add note/ }))
    await user.type(screen.getByLabelText('Title'), 'Henderson–Hasselbalch')
    await user.type(screen.getByLabelText('Note'), 'pH = pKa + log(A-/HA)')
    await user.click(screen.getByRole('button', { name: 'Add note' }))
    expect(await screen.findByText('pH = pKa + log(A-/HA)')).toBeInTheDocument()
  })

  it('shows notes on the Personal Notes page with their topic', async () => {
    const repo = new LocalRepository(localStorage)
    const t = await repo.createTopic({ name: 'Enzyme kinetics' })
    await repo.createNote({ topic_id: t.id, title: 'Km', body: 'Substrate concentration at half Vmax' })
    renderApp('/notes')
    const card = (await screen.findByText('Km')).closest('article')!
    expect(within(card).getByRole('link', { name: 'Enzyme kinetics' })).toBeInTheDocument()
  })
})

describe('planner week view and editing', () => {
  it('edits a task and links it to a topic', async () => {
    const repo = new LocalRepository(localStorage)
    await repo.createTopic({ name: 'Buffers', subject: 'gen_chem' })
    const today = new Date()
    const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    await repo.createTask({ title: 'Old title', scheduled_date: key })
    const user = userEvent.setup()
    renderApp('/planner')
    await user.click(await screen.findByRole('button', { name: 'Edit "Old title"' }))
    const title = screen.getByLabelText('Task')
    await user.clear(title)
    await user.type(title, 'Buffer problems')
    await user.selectOptions(screen.getByLabelText('Topic'), 'Buffers')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    expect(await screen.findByRole('checkbox', { name: /Buffer problems/ })).toBeInTheDocument()
    const stored = (await repo.listTasks())[0]
    expect(stored).toMatchObject({ title: 'Buffer problems', topic: 'Buffers', subject: 'gen_chem' })
    expect(stored.topic_id).not.toBeNull()

    await user.click(screen.getByRole('tab', { name: 'week' }))
    expect(screen.getByText(/0\/1 done/)).toBeInTheDocument()
  })
})
