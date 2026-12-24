import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { ALL_NAV_ITEMS, EXTRA_PAGES, groupOf, HUBS, menuPathOf, misplacedPages, NAV_GROUPS, navItemFor, SEARCHABLE_PAGES } from '@/components/layout/nav'
import { searchPages } from '@/components/layout/search'
import { DataProvider } from '@/data/DataProvider'
import { DEFAULT_PINS, pushRecent, resetPins, withMoved, withPinned } from '@/lib/pins'
import { resetVisibility, withShown } from '@/lib/visibility'
import { ThemeProvider } from '@/theme/ThemeProvider'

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

beforeEach(() => {
  localStorage.clear()
  resetPins()
  resetVisibility()
})

describe('menu groups', () => {
  it('puts every page in exactly one of four groups, and keeps every path', () => {
    expect(misplacedPages()).toEqual([])
    expect(NAV_GROUPS.map((g) => g.label)).toEqual(['Plan', 'Learn', 'Practice & review', 'Progress'])
    const paths = ALL_NAV_ITEMS.map((i) => i.path)
    expect(new Set(paths).size).toBe(paths.length)
    for (const p of ['/', '/planner', '/flashcards', '/cars/traps', '/brain', '/wrapped', '/settings', '/sandbox', '/spot', '/mental-math']) expect(paths).toContain(p)
    for (const p of DEFAULT_PINS) expect(paths).toContain(p)
  })

  it('finds the group and menu page for sub-pages', () => {
    expect(groupOf('/practice/abc')?.id).toBe('practice')
    expect(groupOf('/cars/author')?.id).toBe('practice')
    expect(groupOf('/content-map/1A.4')?.id).toBe('learn')
    expect(groupOf('/')).toBeUndefined()
    expect(navItemFor('/cars/author')?.label).toBe("Author's chair")
    expect(navItemFor('/lab/titration')?.path).toBe('/lab')
    expect(navItemFor('/')?.label).toBe('Home')
  })
})

describe('combined pages', () => {
  const nav = () => screen.findByRole('complementary', { name: 'Main navigation' })

  it('has one menu entry each, and every tab is still found by its old name and address', () => {
    const menu = ALL_NAV_ITEMS.map((i) => i.path)
    for (const hub of HUBS) {
      const [main, ...tabs] = hub.tabs.map((t) => t.path)
      expect(menu).toContain(main)
      for (const t of tabs) {
        expect(menu).not.toContain(t)
        expect(menuPathOf(t)).toBe(main)
        expect(navItemFor(t)?.path).toBe(t)
        expect(SEARCHABLE_PAGES.filter((p) => p.path === t)).toHaveLength(1)
      }
    }
    expect(groupOf('/recovery')?.id).toBe('practice')
    expect(groupOf('/subjects/abc')?.id).toBe('learn')
    expect(searchPages('exam review', SEARCHABLE_PAGES)[0].path).toBe('/exam-review')
    expect(searchPages('coach', SEARCHABLE_PAGES)[0].path).toBe('/coach')
  })

  it('shows My misses with three tabs, on the old addresses too', async () => {
    const user = userEvent.setup()
    renderApp('/mistakes')
    expect(await screen.findByRole('heading', { level: 1, name: 'My misses' })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: /Add mistake/ })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const tabs = screen.getByRole('navigation', { name: 'My misses tabs' })
    expect(within(tabs).getByRole('link', { name: 'Mistake Notebook' })).toHaveAttribute('aria-current', 'page')
    await user.click(within(tabs).getByRole('link', { name: 'Point Recovery' }))
    expect(await screen.findByRole('heading', { name: 'Point Recovery Center' })).toBeInTheDocument()
    expect(within(await nav()).getAllByRole('link', { name: 'My misses' }).length).toBeGreaterThan(0)
  })

  it('keeps the coach one tap from Home, under one title', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await user.click(within(await screen.findByRole('navigation', { name: 'Home tabs' })).getByRole('link', { name: 'AI Study Coach' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'AI Study Coach' })).toBeInTheDocument()
    expect(await screen.findByText('Today’s focus')).toBeInTheDocument()
  })

  it('has no tabs on a page inside one of them', async () => {
    renderApp('/content-map/4E.1')
    await nav()
    expect(screen.queryByRole('navigation', { name: /tabs$/ })).toBeNull()
  })
})

describe('page search', () => {
  it('ranks name matches first and matches keywords and descriptions', () => {
    expect(searchPages('flash', SEARCHABLE_PAGES)[0].path).toBe('/flashcards')
    expect(searchPages('mistake', SEARCHABLE_PAGES)[0].path).toBe('/mistakes')
    expect(searchPages('dashboard', SEARCHABLE_PAGES)[0].path).toBe('/')
    const traps = searchPages('trap', SEARCHABLE_PAGES).map((p) => p.path)
    expect(traps).toContain('/cars/traps')
    expect(traps).toContain('/training/detective')
    expect(searchPages('authors chair', SEARCHABLE_PAGES)[0].path).toBe('/cars/author')
    expect(searchPages('zzqx', SEARCHABLE_PAGES)).toEqual([])
    expect(searchPages('   ', SEARCHABLE_PAGES)).toEqual([])
    expect(EXTRA_PAGES.every((p) => searchPages(p.label, SEARCHABLE_PAGES).some((r) => r.path === p.path))).toBe(true)
  })
})

describe('pins', () => {
  it('adds, removes and reorders pins, and keeps recent pages short', () => {
    const start = { v: 1 as const, at: 0, paths: ['/a', '/b'] }
    expect(withPinned(start, '/c', true, 5)).toEqual({ v: 1, at: 5, paths: ['/a', '/b', '/c'] })
    expect(withPinned(start, '/a', false, 5).paths).toEqual(['/b'])
    expect(withPinned(start, '/a', true, 5).paths).toEqual(['/b', '/a'])
    expect(withMoved(start, '/b', -1, 5).paths).toEqual(['/b', '/a'])
    expect(withMoved(start, '/a', -1, 5)).toBe(start)
    expect(pushRecent(['/a', '/b', '/c'], '/b', 3)).toEqual(['/b', '/a', '/c'])
    expect(pushRecent(['/a', '/b', '/c'], '/d', 3)).toEqual(['/d', '/a', '/b'])
  })
})

describe('home and menu', () => {
  it('shows Do this next and pinned pages on Home, with groups closed', async () => {
    renderApp('/')
    expect(await screen.findByText(/Do this next · step \d of 5/)).toBeInTheDocument()
    const pinned = screen.getByRole('region', { name: 'Pinned pages' })
    expect(within(pinned).getByRole('link', { name: 'Study Planner' })).toHaveAttribute('href', '/planner')
    const nav = screen.getByRole('complementary', { name: 'Main navigation' })
    expect(within(nav).getByRole('link', { name: 'Brain Model' })).toBeInTheDocument() // pinned by default
    expect(within(nav).getByRole('button', { name: /Progress/ })).toHaveAttribute('aria-expanded', 'false')
  })

  it('opens the group of the page you are on, and closes it on tap', async () => {
    const user = userEvent.setup()
    renderApp('/cars/traps')
    const nav = await screen.findByRole('complementary', { name: 'Main navigation' })
    const practice = within(nav).getByRole('button', { name: /Practice & review/ })
    expect(practice).toHaveAttribute('aria-expanded', 'true')
    expect(within(nav).getByRole('link', { name: 'CARS trap training' })).toBeInTheDocument()
    await user.click(practice)
    expect(within(nav).queryByRole('link', { name: 'CARS trap training' })).not.toBeInTheDocument()
  })

  it('searches pages with Ctrl+K, opens one, and pins it from the top bar', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await screen.findByText(/Do this next/)
    await user.keyboard('{Control>}k{/Control}')
    const box = await screen.findByRole('combobox', { name: 'Search pages' })
    await user.type(box, 'mental math{Enter}')
    expect(await screen.findByRole('heading', { name: 'Mental Math' })).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Search pages' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Pin Mental Math to the menu and Home' }))
    const nav = screen.getByRole('complementary', { name: 'Main navigation' })
    const pinnedLinks = within(nav).getAllByRole('link', { name: 'Mental Math' })
    expect(pinnedLinks.length).toBeGreaterThanOrEqual(1)
    expect(screen.getByRole('button', { name: 'Unpin Mental Math' })).toHaveAttribute('aria-pressed', 'true')
    expect(JSON.parse(localStorage.getItem('mcat-os:pins')!).paths).toContain('/mental-math')
  })

  it('leaves hidden pages out of the menu, but search still finds them', async () => {
    localStorage.setItem('mcat-os:visibility', JSON.stringify(withShown({ v: 1, at: 0, hidden: [] }, '/puzzles', false, 1)))
    const user = userEvent.setup()
    renderApp('/practice')
    const nav = await screen.findByRole('complementary', { name: 'Main navigation' })
    expect(within(nav).getByRole('link', { name: 'Mixed Practice' })).toBeInTheDocument()
    expect(within(nav).queryByRole('link', { name: 'Puzzles' })).not.toBeInTheDocument()
    await user.click(within(nav).getByRole('button', { name: 'Search pages' }))
    await user.type(await screen.findByRole('combobox', { name: 'Search pages' }), 'puzzle')
    const results = screen.getByRole('listbox', { name: 'Pages' })
    expect(within(results).getByText('hidden in menu')).toBeInTheDocument()
  })
})
