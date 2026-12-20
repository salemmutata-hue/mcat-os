import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { Sidebar } from '@/components/layout/Sidebar'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { ShowHideCard } from '@/features/settings/ShowHideCard'
import { isShown, resetVisibility, withShown } from '@/lib/visibility'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => {
  localStorage.clear()
  resetVisibility()
})

describe('show or hide', () => {
  it('switches items off and back on', () => {
    const off = withShown({ v: 1, at: 0, hidden: [] }, 'scratch', false, 5)
    expect(off).toEqual({ v: 1, at: 5, hidden: ['scratch'] })
    expect(withShown(off, 'scratch', true, 6).hidden).toEqual([])
    expect(isShown('scratch')).toBe(true)
  })

  it('hides a page from the sidebar and the pop-up pencil from Settings', async () => {
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={new LocalRepository()}><MemoryRouter>
        <Sidebar collapsed={false} onToggleCollapsed={() => {}} mobileOpen={false} onCloseMobile={() => {}} />
        <ShowHideCard />
      </MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
    )
    const user = userEvent.setup()
    await user.click(screen.getByRole('button', { name: /Practice & review/ }))
    expect(screen.getByRole('link', { name: /CARS Trainer/ })).toBeInTheDocument()
    await user.click(screen.getByRole('switch', { name: /CARS Trainer/ }))
    expect(screen.queryByRole('link', { name: /CARS Trainer/ })).toBeNull()
    expect(screen.getByRole('switch', { name: /CARS Trainer/ })).toHaveAttribute('aria-checked', 'false')
    await user.click(screen.getByRole('switch', { name: /Pop-up pencil/ }))
    expect(isShown('scratch')).toBe(false)
    expect(JSON.parse(localStorage.getItem('mcat-os:visibility')!).hidden).toEqual(['/cars', 'scratch'])
  })
})

describe('daily line', () => {
  it('counts real days to the exam and picks one line per day', async () => {
    const { countdownLabel, lineFor, DAILY_LINES } = await import('@/features/fun/daily')
    expect(countdownLabel('2027-01-02', '2026-12-10')).toBe('23 days to test day')
    expect(countdownLabel('2026-12-11', '2026-12-10')).toBe('1 day to test day')
    expect(countdownLabel('2026-12-01', '2026-12-10')).toBeNull()
    expect(countdownLabel(null, '2026-12-10')).toBeNull()
    expect(lineFor('2026-12-10')).toBe(lineFor('2026-12-10'))
    expect(DAILY_LINES).toContain(lineFor('2026-12-11'))
  })
})
