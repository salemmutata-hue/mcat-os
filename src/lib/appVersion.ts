/**
 * Noticing a newer version of the app. Every build gives its main script a new
 * name (/assets/index-….js), so the names in the live index.html say which
 * version is out. Nothing is stored on a server and no extra file is needed.
 */

/** Asset names in a page's HTML, or null when it isn't a built page of this app. */
export function buildOf(html: string): string | null {
  const names = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)].map((m) => m[1])
  return names.some((n) => n.endsWith('.js')) ? [...new Set(names)].sort().join(' ') : null
}

/** The version running in this tab. Null in development, where nothing is checked. */
export function runningBuild(doc: Document = document): string | null {
  return buildOf([...doc.head.querySelectorAll('script[src], link[rel="stylesheet"]')].map((e) => e.outerHTML).join(''))
}

/** The version that is live now, or null when it can't be told (offline, say). */
export async function liveBuild(): Promise<string | null> {
  try {
    const res = await fetch('/', { cache: 'no-store' })
    return res.ok ? buildOf(await res.text()) : null
  } catch {
    return null
  }
}

let open = 0
let lastDone = 0

/** fetch for the Supabase client that counts, so a reload never cuts off a save. */
export const countedFetch: typeof fetch = async (...args) => {
  open++
  try {
    return await fetch(...args)
  } finally {
    open--
    lastDone = Date.now()
  }
}

/** True when nothing is being sent and nothing was for a moment (saves often come in a row). */
export const isQuiet = (ms = 1500) => open === 0 && Date.now() - lastDone >= ms
