import { isQuiet } from './appVersion'

/**
 * After a new release, an app that was already open asks for page files that no
 * longer exist. One reload fetches the new version. If that doesn't help (no
 * connection), the page shows its own message instead of reloading again.
 */
const KEY = 'mcat-os:reloaded-for-files'
const AGAIN_MS = 5 * 60_000

export function shouldReload(storage: Storage = sessionStorage, now = Date.now()): boolean {
  try {
    if (now - Number(storage.getItem(KEY) ?? 0) < AGAIN_MS) return false
    storage.setItem(KEY, String(now))
    return true
  } catch {
    return false // Without storage we couldn't tell a second try from the first.
  }
}

export function reloadWhenFilesAreGone() {
  window.addEventListener('vite:preloadError', () => {
    if (navigator.onLine === false || !shouldReload()) return
    // Not while an answer is still being saved.
    const go = () => (isQuiet(300) ? window.location.reload() : window.setTimeout(go, 300))
    go()
  })
}
