/** Backup reminder settings, kept in this browser. */
const LAST = 'mcat-os:last-export'
const EVERY = 'mcat-os:backup-every-days'
export const BACKUP_CHOICES = [0, 7, 14, 30] as const
export const DEFAULT_EVERY = 14

export function lastExport(storage: Storage = localStorage): string | null {
  return storage.getItem(LAST)
}

export function markExported(at: Date = new Date(), storage: Storage = localStorage) {
  storage.setItem(LAST, at.toISOString())
}

/** Days between reminders; 0 = off. */
export function backupEvery(storage: Storage = localStorage): number {
  const v = Number(storage.getItem(EVERY) ?? DEFAULT_EVERY)
  return Number.isFinite(v) && v >= 0 ? v : DEFAULT_EVERY
}

export function setBackupEvery(days: number, storage: Storage = localStorage) {
  storage.setItem(EVERY, String(days))
}

/**
 * Days since the last export when a reminder is due, else null. With no
 * export yet, `since` (e.g. the account's start) is used, so a brand-new
 * user is not nagged on day one.
 */
export function backupDue(now: Date, last: string | null, every: number, since: string | null): number | null {
  if (every <= 0) return null
  const from = last ?? since
  if (!from) return null
  const days = Math.floor((now.getTime() - new Date(from).getTime()) / 86400000)
  return days >= every ? days : null
}

/** Downloads everything as JSON and remembers when. */
export function downloadJson(data: unknown, name: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}
