import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { lazy } from 'react'
import { Link, MemoryRouter, Route, Routes, useNavigate } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { isMissingFile, PageFrame, titleFor } from '@/components/layout/PageFrame'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { shareReads } from '@/data/shareReads'
import { SupabaseRepository } from '@/data/supabaseRepository'
import { signed } from '@/features/wrapped/wrapped'
import { shouldReload } from '@/lib/reloadOnce'
import { ThemeProvider } from '@/theme/ThemeProvider'

afterEach(() => vi.restoreAllMocks())

function frame(page: React.ReactNode, at = '/broken') {
  return render(
    <MemoryRouter initialEntries={[at]}>
      <PageFrame>
        <Routes>
          <Route path="/broken" element={page} />
          <Route path="*" element={<p>Another page</p>} />
        </Routes>
      </PageFrame>
      <Link to="/planner">Leave</Link>
    </MemoryRouter>,
  )
}

describe('the frame around every page', () => {
  it('shows a message when a page breaks, and clears it on the next page', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const Broken = () => { throw new Error('boom') }
    frame(<Broken />)
    expect(screen.getByRole('alert')).toHaveTextContent('Something broke on this page')
    expect(screen.getByRole('alert')).toHaveTextContent('boom')
    fireEvent.click(screen.getByText('Leave'))
    expect(screen.getByText('Another page')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('says so when a page file cannot be downloaded', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const Gone = lazy(() => Promise.reject(new TypeError('Failed to fetch dynamically imported module: /assets/x.js')))
    frame(<Gone />)
    expect(await screen.findByText('This page could not be downloaded')).toBeInTheDocument()
    expect(isMissingFile(new Error('x is not a function'))).toBe(false)
  })

  it('names the tab after the page', () => {
    expect(titleFor('/')).toBeNull()
    expect(titleFor('/practice/abc')).toBe('Practice Sets')
    expect(titleFor('/planner/phases')).toBe('Study phases')
    expect(titleFor('/nope')).toBeNull()
  })

  it('opens a new page at the top', () => {
    const scroll = vi.fn()
    vi.stubGlobal('scrollTo', scroll)
    Object.defineProperty(window, 'scrollY', { value: 900, configurable: true })
    frame(<p>Long page</p>)
    expect(scroll).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Leave'))
    expect(scroll).toHaveBeenCalledWith({ top: 0 })
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true })
    vi.unstubAllGlobals()
  })

  it('goes back to where you were on the last page', async () => {
    let y = 0
    Object.defineProperty(window, 'scrollY', { get: () => y, configurable: true })
    vi.stubGlobal('scrollTo', ({ top }: { top: number }) => { y = top; fireEvent.scroll(window) })
    const Back = () => { const go = useNavigate(); return <button onClick={() => go(-1)}>Back</button> }
    render(<MemoryRouter initialEntries={['/a']}><PageFrame><p>Page</p></PageFrame><Link to="/b">Leave</Link><Back /></MemoryRouter>)
    y = 900
    fireEvent.scroll(window)
    fireEvent.click(screen.getByText('Leave'))
    expect(y).toBe(0)
    fireEvent.click(screen.getByText('Back'))
    await waitFor(() => expect(y).toBe(900))
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true })
    vi.unstubAllGlobals()
  })

  it('reloads for missing files once, not in a loop', () => {
    sessionStorage.clear()
    expect(shouldReload(sessionStorage, 1_000_000)).toBe(true)
    expect(shouldReload(sessionStorage, 1_001_000)).toBe(false)
    expect(shouldReload(sessionStorage, 1_000_000 + 6 * 60_000)).toBe(true)
  })
})

describe('sharing reads', () => {
  it('downloads the same thing once while it is on its way, and again after a change', async () => {
    const real = new LocalRepository()
    const list = vi.spyOn(real, 'listTasks')
    const repo = shareReads(real)
    const [a, b] = await Promise.all([repo.listTasks(), repo.listTasks()])
    expect(list).toHaveBeenCalledTimes(1)
    expect(a).not.toBe(b)
    await repo.listTasks()
    expect(list).toHaveBeenCalledTimes(2)
    const before = repo.listTasks()
    const change = repo.createTask({ title: 'New' })
    const during = repo.listTasks()
    await change
    const after = repo.listTasks()
    await Promise.all([before, during])
    expect(await after).toHaveLength(1)
    expect(list).toHaveBeenCalledTimes(5)
  })

  it('passes failures on and tries again next time', async () => {
    const real = new LocalRepository()
    const list = vi.spyOn(real, 'listTopics').mockRejectedValueOnce(new Error('offline'))
    const repo = shareReads(real)
    await expect(Promise.all([repo.listTopics(), repo.listTopics()])).rejects.toThrow('offline')
    await expect(repo.listTopics()).resolves.toEqual([])
    expect(list).toHaveBeenCalledTimes(2)
  })
})

describe('long lists', () => {
  it('reads past the 1,000 rows the API gives at a time', async () => {
    const all = Array.from({ length: 2300 }, (_, i) => ({ id: `a${i}` }))
    const q = { select: () => q, order: () => q, range: (from: number, to: number) => Promise.resolve({ data: all.slice(from, Math.min(to + 1, from + 1000)), error: null }) }
    const repo = new SupabaseRepository({ from: () => q } as never, 'me')
    expect(await repo.listAttempts()).toHaveLength(2300)
  })

  it('shows 50 logged answers at first and more on request', async () => {
    const repo = new LocalRepository()
    for (let i = 0; i < 60; i++) await repo.createAttempt({ source: `Answer ${i}`, is_correct: true, confidence: 'unsure' })
    open(repo, '/questions')
    await screen.findByRole('button', { name: 'Show 10 more (10 left)' }, { timeout: 8000 })
    expect(screen.getAllByText(/^Answer \d+$/)).toHaveLength(50)
    fireEvent.click(screen.getByRole('button', { name: 'Show 10 more (10 left)' }))
    expect(screen.getAllByText(/^Answer \d+$/)).toHaveLength(60)
  }, 15000)

  function open(repo: LocalRepository, path: string) {
    return render(<ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>)
  }

  it('opens the map on one category for a category link', async () => {
    open(new LocalRepository(), '/content-map/4E')
    await waitFor(() => expect(screen.getByRole('heading', { name: 'AAMC Content Map' })).toBeInTheDocument(), { timeout: 8000 })
    expect(await screen.findByText('Stoichiometry')).toBeInTheDocument()
    expect(screen.queryByText('DNA Replication')).toBeNull()
    await act(async () => {})
  }, 15000)
})

it('rounds the changes in MCAT Wrapped', () => {
  expect(signed(5.1 - 4.3)).toBe('+0.8')
  expect(signed(0.1 + 0.2 - 0.3)).toBe('±0')
})
