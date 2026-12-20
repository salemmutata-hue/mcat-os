import type { ExportData } from '@/data/repository'
import { validateBackup } from '@/data/validation'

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

/**
 * Settings this browser keeps outside the database (theme, layout, tutor
 * style, music…). The local database, the sandbox store and the backup
 * reminder itself are left out.
 */
export function isBackedUpKey(key: string): boolean {
  return key.startsWith('mcat-os:') && !/^mcat-os:(local-db|sandbox|last-export$|backup-snoozed$)/.test(key)
}

export function snapshotLocalStorage(storage: Storage = localStorage): Record<string, string> {
  const out: Record<string, string> = {}
  for (let i = 0; i < storage.length; i++) {
    const k = storage.key(i)
    if (k && isBackedUpKey(k)) out[k] = storage.getItem(k) ?? ''
  }
  return out
}

/** Puts browser settings from a backup back. Returns how many were set. */
export function restoreLocalStorage(values: unknown, storage: Storage = localStorage): number {
  if (!values || typeof values !== 'object') return 0
  let n = 0
  for (const [k, v] of Object.entries(values)) {
    if (!isBackedUpKey(k) || typeof v !== 'string') continue
    try {
      storage.setItem(k, v)
      n++
    } catch {
      // Storage full: the rest of the restore still counts.
      break
    }
  }
  return n
}

export const BACKUP_VERSION = 2

/** What a backup file holds besides the data lists. */
export interface BackupFile {
  app: 'mcat-os'
  version: number
  exported_at: string
  local_storage?: Record<string, string>
}

/** Reads a backup file's text. Throws a plain-language error when it is not an MCAT OS backup. */
export function parseBackup(text: string): BackupFile & ExportData {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw new Error('This file is not a backup: it could not be read as JSON.')
  }
  const err = validateBackup(data)
  if (err) throw new Error(err)
  return data as BackupFile & ExportData
}
