import { ALL_NAV_ITEMS } from '@/components/layout/nav'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { ThemeProvider } from '@/theme/ThemeProvider'

// These tests run without Supabase keys, i.e. in local mode.
function renderApp(path = '/') {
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

describe('app shell', () => {
  it('shows the local-mode banner and honest empty dashboard', async () => {
    renderApp('/')
    expect(await screen.findByText(/Local mode:/)).toBeInTheDocument()
    expect(await screen.findByText('Set your exam date')).toBeInTheDocument()
    expect(await screen.findByText('Add a goal in the Study Planner')).toBeInTheDocument()
    expect(screen.getByText('No tasks planned for today')).toBeInTheDocument()
    expect(screen.queryByText(/%/)).not.toBeInTheDocument()
  })

  it('navigates via the sidebar, and no sidebar item is a placeholder any more', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const nav = await screen.findByRole('complementary', { name: 'Main navigation' })
    // Groups start closed on Home; open Learn first.
    expect(within(nav).queryByRole('link', { name: /Knowledge Map/ })).not.toBeInTheDocument()
    await user.click(within(nav).getByRole('button', { name: /Learn/ }))
    await user.click(within(nav).getByRole('link', { name: /Knowledge Map/ }))
    expect(await screen.findByRole('heading', { name: 'Knowledge Map' })).toBeInTheDocument()
    expect(screen.queryByText('Not built yet')).not.toBeInTheDocument()
    expect(ALL_NAV_ITEMS.filter((i) => i.status !== 'ready').map((i) => i.label)).toEqual([])
  })

  it('shows not found for unknown routes', async () => {
    renderApp('/nope')
    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })
})

describe('settings', () => {
  it('saves exam date and target score, and rejects invalid scores', async () => {
    const user = userEvent.setup()
    renderApp('/settings')
    const score = await screen.findByLabelText('Target score')
    await user.clear(score)
    await user.type(score, '600')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(await screen.findByText(/must be a whole number from 472 to 528/)).toBeInTheDocument()

    await user.clear(score)
    await user.type(score, '515')
    await user.type(screen.getByLabelText('MCAT exam date'), '2027-04-10')
    await user.type(screen.getByLabelText('Name'), 'Salem Test')
    await user.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(await screen.findByText('Saved.')).toBeInTheDocument()
    const stored = JSON.parse(localStorage.getItem('mcat-os:local-db:v1')!)
    expect(stored.profile).toMatchObject({ target_score: 515, exam_date: '2027-04-10', display_name: 'Salem Test' })
  })

  it('shows Supabase as not configured in local mode', async () => {
    renderApp('/settings')
    const item = (await screen.findByText('Accounts, database and private file storage.')).closest('li')!
    expect(within(item).getByText('Not configured')).toBeInTheDocument()
    expect(screen.queryByText('Connected')).not.toBeInTheDocument()
  })
})

describe('planner', () => {
  it('adds a task for today and checks it off', async () => {
    const user = userEvent.setup()
    renderApp('/planner')
    await user.click(await screen.findByRole('button', { name: /New task/ }))
    await user.type(screen.getByLabelText('Task'), 'Review buffers')
    await user.click(screen.getByRole('button', { name: 'Add task' }))
    const box = await screen.findByRole('checkbox', { name: /Review buffers/ })
    expect(box).toHaveAttribute('aria-checked', 'false')
    await user.click(box)
    expect(await screen.findByRole('checkbox', { name: /Review buffers/ })).toHaveAttribute('aria-checked', 'true')
  })

  it('refuses a task without a title', async () => {
    const user = userEvent.setup()
    renderApp('/planner')
    await user.click(await screen.findByRole('button', { name: /New task/ }))
    await user.click(screen.getByRole('button', { name: 'Add task' }))
    expect(await screen.findByText('Give the task a title.')).toBeInTheDocument()
  })
})

describe('study log', () => {
  it('logs a session that then appears on the dashboard', async () => {
    const user = userEvent.setup()
    const { unmount } = renderApp('/study-log')
    expect(await screen.findByText('No study sessions logged yet')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Log manually/ }))
    await user.type(screen.getByLabelText('Questions done'), '20')
    await user.type(screen.getByLabelText('Correct'), '15')
    await user.click(screen.getByRole('button', { name: 'Save session' }))
    expect(await screen.findByText(/20 questions \(75% correct\)/)).toBeInTheDocument()
    unmount()

    renderApp('/')
    expect(await screen.findByText('75%')).toBeInTheDocument()
    expect(screen.getByText(/Based on only 20 questions/)).toBeInTheDocument()
  })

  it('opens the real Goals & Milestones and Calendar pages, not placeholders', async () => {
    const goals = renderApp('/goals')
    expect(await screen.findByRole('button', { name: /Add a goal/ })).toBeInTheDocument()
    expect(screen.queryByText('Not built yet')).not.toBeInTheDocument()
    goals.unmount()
    renderApp('/calendar')
    expect(await screen.findByText('Sync with Google Calendar')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next month' })).toBeInTheDocument()
    expect(screen.queryByText('Not built yet')).not.toBeInTheDocument()
  })
})
