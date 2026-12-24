import { act, fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { UpdateWatcher } from '@/features/update/UpdateWatcher'
import { buildOf, countedFetch, isQuiet } from '@/lib/appVersion'

const page = (v: string) => `<head><script type="module" crossorigin src="/assets/index-${v}.js"></script><link rel="stylesheet" crossorigin href="/assets/index-${v}.css"></head>`
let live = 'old'
const reload = vi.fn()
const wait = (ms: number) => act(async () => { await vi.advanceTimersByTimeAsync(ms) })
const start = () => render(<MemoryRouter initialEntries={['/learn']}><Link to="/sheets">Sheets</Link><input aria-label="Note" /><UpdateWatcher reload={reload} /></MemoryRouter>)

describe('new versions', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.head.innerHTML = page('old')
    sessionStorage.clear()
    live = 'old'
    reload.mockClear()
    vi.stubGlobal('fetch', vi.fn(async () => new Response(page(live))))
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    document.head.innerHTML = ''
  })

  it('reads the version from the page and ignores anything else', () => {
    expect(buildOf(page('a'))).toBe('/assets/index-a.js')
    expect(buildOf('<link rel="modulepreload" href="/assets/x-1.js">' + page('a'))).toBe('/assets/index-a.js')
    expect(buildOf('<script type="module" src="/src/main.tsx"></script>')).toBeNull()
  })

  it('does nothing on the newest version, and updates by itself once there is a newer one', async () => {
    start()
    await wait(5000)
    expect(reload).not.toHaveBeenCalled()
    live = 'new'
    await wait(10 * 60_000)
    await wait(1000)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('checks when you come back to the tab', async () => {
    start()
    await wait(61_000)
    live = 'new'
    fireEvent(document, new Event('visibilitychange'))
    await wait(100)
    await wait(1000)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('never reloads a page you have used: it offers, and updates on the next page', async () => {
    live = 'new'
    start()
    fireEvent.input(screen.getByLabelText('Note'), { target: { value: 'half a thought' } })
    await wait(5000)
    expect(reload).not.toHaveBeenCalled()
    expect(screen.getByText(/new version of MCAT OS is ready/)).toBeInTheDocument()
    fireEvent.click(screen.getByText('Sheets'))
    await wait(1000)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('leaves music and videos alone, but the button works', async () => {
    live = 'new'
    start()
    const frame = document.body.appendChild(document.createElement('iframe'))
    await wait(5000)
    expect(reload).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Update now' }))
    await wait(1000)
    expect(reload).toHaveBeenCalledTimes(1)
    frame.remove()
  })

  it('tries a version only once by itself', async () => {
    live = 'new'
    sessionStorage.setItem('mcat-os:updated-to', buildOf(page('new'))!)
    start()
    await wait(5000)
    expect(reload).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Update now' })).toBeInTheDocument()
  })

  it('waits for saves', async () => {
    let done!: () => void
    vi.stubGlobal('fetch', vi.fn(() => new Promise((r) => { done = () => r(new Response('{}')) })))
    const saving = countedFetch('/x')
    await wait(5000)
    expect(isQuiet()).toBe(false)
    done()
    await saving
    expect(isQuiet()).toBe(false)
    await wait(1600)
    expect(isQuiet()).toBe(true)
  })
})
