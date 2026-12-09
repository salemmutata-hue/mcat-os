import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert } from '@/components/ui'
import { backupDue, backupEvery, lastExport } from '@/lib/backup'

const SNOOZE = 'mcat-os:backup-snoozed'

/** "Time to back up" on the Dashboard, when the reminder in Settings is due. */
export function BackupReminder({ since }: { since: string | null }) {
  const [now] = useState(() => new Date())
  const [snoozed, setSnoozed] = useState(() => localStorage.getItem(SNOOZE) === now.toISOString().slice(0, 10))
  const last = lastExport()
  const days = backupDue(now, last, backupEvery(), since)
  if (days == null || snoozed) return null
  return (
    <Alert tone="warning" className="mb-6">
      <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span>{last ? `It's been ${days} days since your last backup.` : `You haven't backed up your data yet.`}</span>
        <Link to="/settings#data" className="font-medium text-primary hover:underline">Export now</Link>
        <button className="text-muted hover:underline" onClick={() => { localStorage.setItem(SNOOZE, now.toISOString().slice(0, 10)); setSnoozed(true) }}>Not today</button>
      </span>
    </Alert>
  )
}
