import { Component, Suspense, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { HubTitle } from '@/components/ui/hubTitle'
import { hubOf, SEARCHABLE_PAGES } from './nav'
import { PageTabs } from './PageTabs'

/** What every page sits in: a spinner while it loads, a message if it breaks, the tab title and the scroll position. */
export function PageFrame({ children }: { children: ReactNode }) {
  const { pathname } = useLocation()
  useScroll()
  useEffect(() => {
    const page = titleFor(pathname)
    document.title = page ? `${page} · MCAT OS` : 'MCAT OS'
  }, [pathname])
  const hub = hubOf(pathname)
  return (
    <>
      <PageTabs />
      <HubTitle.Provider value={hub && hub.title !== 'Home' ? hub.title : null}>
        <PageBoundary path={pathname}>
          {/* A new boundary per section of the app, so opening a page that still has to load shows the spinner at once. */}
          <Suspense key={pathname.split('/')[1]} fallback={<div className="page-wait py-12"><Spinner label="Opening the page" /></div>}>
            {children}
          </Suspense>
        </PageBoundary>
      </HubTitle.Provider>
    </>
  )
}

/** The menu name of a page, or of the page it belongs to (/practice/abc → Practice Sets). */
export function titleFor(pathname: string): string | null {
  if (pathname === '/') return null
  const best = SEARCHABLE_PAGES.filter((p) => p.path !== '/' && (pathname === p.path || pathname.startsWith(`${p.path}/`))).sort((a, b) => b.path.length - a.path.length)[0]
  return best?.label ?? null
}

/** How long to keep trying while a page is still filling in. */
const SETTLE_MS = 1500

/**
 * New pages open at the top, Back returns to where you were, and links to a
 * part of a page (/settings#data) go to that part.
 */
function useScroll() {
  const { pathname, hash, key } = useLocation()
  const how = useNavigationType()
  const spots = useRef(new Map<string, number>())
  const first = useRef(true)

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
  }, [])
  // A layout effect, so the old page's listener is gone before the shorter new page makes the browser scroll up.
  useLayoutEffect(() => {
    const map = spots.current
    const note = () => map.set(key, window.scrollY)
    window.addEventListener('scroll', note, { passive: true })
    return () => window.removeEventListener('scroll', note)
  }, [key])

  useLayoutEffect(() => {
    const opening = first.current
    first.current = false
    const back = how === 'POP' && !opening ? (spots.current.get(key) ?? 0) : 0
    if (!hash && !back) {
      if (!opening && window.scrollY > 0) window.scrollTo?.({ top: 0 })
      return
    }
    // The page may still be loading: try until it is there, and stop as soon as you scroll yourself.
    let frame = 0
    const end = Date.now() + SETTLE_MS
    const stop = () => cancelAnimationFrame(frame)
    const tick = () => {
      const target = hash ? document.getElementById(hash.slice(1)) : null
      if (hash) target?.scrollIntoView?.({ block: 'start' })
      else window.scrollTo?.({ top: back })
      const there = hash ? false : Math.abs(window.scrollY - back) < 2
      if (!there && Date.now() < end) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    const inputs = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const
    inputs.forEach((e) => window.addEventListener(e, stop, { passive: true }))
    return () => {
      stop()
      inputs.forEach((e) => window.removeEventListener(e, stop))
    }
    // Only a new address moves the page; a filter kept in the address (?tab=) does not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, hash])
}

/** A page file that is gone or unreachable, as each browser words it. */
export const isMissingFile = (e: Error) => /dynamically imported module|module script failed|Failed to fetch|error loading|Unable to preload/i.test(e.message)

/** Keeps a crash on one page from blanking the whole app. */
class PageBoundary extends Component<{ path: string; children: ReactNode }, { error: Error | null; path: string }> {
  state = { error: null as Error | null, path: this.props.path }

  static getDerivedStateFromError(e: unknown) {
    return { error: e instanceof Error ? e : new Error(String(e)) }
  }

  /** Going to another page clears the message. */
  static getDerivedStateFromProps(props: { path: string }, state: { path: string }) {
    return props.path === state.path ? null : { error: null, path: props.path }
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children
    const missing = isMissingFile(error)
    return (
      <div role="alert" className="mx-auto max-w-lg rounded-2xl border border-line bg-surface p-6 text-center">
        <p className="text-3xl" aria-hidden>{missing ? '📡' : '🩹'}</p>
        <h1 className="mt-2 font-serif text-xl font-semibold text-ink">{missing ? 'This page could not be downloaded' : 'Something broke on this page'}</h1>
        <p className="mt-1 text-sm text-muted">
          {missing ? 'Check your connection, then reload. If MCAT OS was just updated, reloading gets the new version.' : 'The rest of MCAT OS still works, and what you saved is safe. Reload to try again, or open another page.'}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button onClick={() => window.location.reload()}>Reload</Button>
          <Button variant="secondary" onClick={() => window.location.assign('/')}>Go to Home</Button>
        </div>
        {!missing && <p className="mt-4 text-xs break-words text-muted">What went wrong: {error.message}</p>}
      </div>
    )
  }
}
