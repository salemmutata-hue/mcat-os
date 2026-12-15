/**
 * Sandbox mode switch. While it is on, the app runs on a SandboxRepository:
 * your books, question files and notes are read as usual, but every answer,
 * session, task, score and review is kept in a separate store in this
 * browser, so real study statistics are never touched.
 */
const ON_KEY = 'mcat-os:sandbox:on'
const EVENT = 'mcat-os:sandbox-changed'

/** The browser key of the sandbox's own database, per signed-in user. */
export function sandboxDbKey(userId: string | null) {
  return `mcat-os:sandbox-db:v1:${userId ?? 'local'}`
}

export function isSandboxOn(storage: Storage = localStorage): boolean {
  try {
    return storage.getItem(ON_KEY) === '1'
  } catch {
    return false
  }
}

export function setSandboxOn(on: boolean, storage: Storage = localStorage) {
  if (on) storage.setItem(ON_KEY, '1')
  else storage.removeItem(ON_KEY)
  window.dispatchEvent(new Event(EVENT))
}

export function onSandboxChange(fn: () => void): () => void {
  window.addEventListener(EVENT, fn)
  const onStorage = (e: StorageEvent) => e.key === ON_KEY && fn()
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(EVENT, fn)
    window.removeEventListener('storage', onStorage)
  }
}

/**
 * Erases everything done in the sandbox (answers, sessions, copied settings,
 * edits, timed-test drafts of sandbox sets). Real data is not touched.
 */
export function wipeSandbox(userId: string | null, storage: Storage = localStorage) {
  const base = sandboxDbKey(userId)
  let setIds: string[] = []
  try {
    const db = JSON.parse(storage.getItem(base) ?? 'null') as { practiceSets?: { id: string }[]; exams?: { id: string }[] } | null
    setIds = [...(db?.practiceSets ?? []), ...(db?.exams ?? [])].map((x) => x.id)
  } catch {
    // An unreadable sandbox is erased below anyway.
  }
  for (let i = storage.length - 1; i >= 0; i--) {
    const k = storage.key(i)
    if (!k) continue
    if (k === base || k.startsWith(`${base}:`)) storage.removeItem(k)
    else if ((k.startsWith('mcat-os:test:') || k.startsWith('mcat-os:exam-')) && setIds.some((id) => k.includes(id))) storage.removeItem(k)
  }
  window.dispatchEvent(new Event(EVENT))
}
