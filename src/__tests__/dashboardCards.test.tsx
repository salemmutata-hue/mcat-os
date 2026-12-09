import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Milestone, Resource, StudyTask } from '@/data/types'
import { QuickLinksCard } from '@/features/dashboard/DashboardCards'
import { quickLinks, weekStrip } from '@/features/dashboard/quickLinks'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const res = (o: Partial<Resource>) => ({ id: 'r', title: 'R', favorite: false, last_opened_at: null, ...o }) as Resource
const task = (o: Partial<StudyTask>) => ({ id: 't', title: 'T', status: 'todo', scheduled_date: '2026-12-09', estimated_minutes: 30, ...o }) as StudyTask

describe('dashboard cards', () => {
  it('lists favourites first, then recently opened', () => {
    const list = quickLinks([
      res({ id: 'a', title: 'Never opened' }),
      res({ id: 'b', last_opened_at: '2026-12-08T00:00:00Z' }),
      res({ id: 'c', favorite: true }),
      res({ id: 'd', last_opened_at: '2026-12-09T00:00:00Z' }),
      res({ id: 'e', favorite: true, last_opened_at: '2026-12-01T00:00:00Z' }),
    ])
    expect(list.map((r) => r.id)).toEqual(['e', 'c', 'd', 'b'])
  })

  it('sums each of the next 7 days with goals', () => {
    const goal = { id: 'g', title: 'FL1', kind: 'full_length', due_date: '2026-12-11', done_at: null } as Milestone
    const days = weekStrip([task({}), task({ id: 'x', status: 'done', estimated_minutes: 60 }), task({ id: 'y', status: 'skipped' }), task({ id: 'z', scheduled_date: '2026-12-20' })], [goal], '2026-12-09')
    expect(days).toHaveLength(7)
    expect(days[0]).toMatchObject({ date: '2026-12-09', planned: 90, open: 1, done: 1 })
    expect(days[2].goals.map((g) => g.title)).toEqual(['FL1'])
    expect(days[6].date).toBe('2026-12-15')
  })

  it('shows an honest empty state, then your links', async () => {
    const repo = new LocalRepository()
    const view = () =>
      render(
        <ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><QuickLinksCard /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
      )
    const first = view()
    expect(await screen.findByText(/Star resources or open them/)).toBeInTheDocument()
    first.unmount()
    const r = await repo.createResource({ title: 'Kaplan Biology', kind: 'textbook', url: 'https://example.com/k' })
    await repo.updateResource(r.id, { favorite: true })
    view()
    expect(await screen.findByRole('link', { name: /Kaplan Biology/ })).toHaveAttribute('href', 'https://example.com/k')
  })
})
