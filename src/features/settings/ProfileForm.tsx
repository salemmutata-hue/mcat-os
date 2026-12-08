import { useState, type FormEvent } from 'react'
import { Alert, Button, Field, Input } from '@/components/ui'
import { MCAT_SCORE_MAX, MCAT_SCORE_MIN } from '@/data/catalog'
import type { Profile, ProfileUpdate } from '@/data/types'
import { validateProfile } from '@/data/validation'
import { daysUntil } from '@/lib/dates'

export function ProfileForm({ profile, onSave, pending, serverError }: { profile: Profile; onSave(u: ProfileUpdate): Promise<boolean>; pending: boolean; serverError: string | null }) {
  const [name, setName] = useState(profile.display_name ?? '')
  const [examDate, setExamDate] = useState(profile.exam_date ?? '')
  const [target, setTarget] = useState(profile.target_score?.toString() ?? '')
  const [weekly, setWeekly] = useState(profile.weekly_hours_goal?.toString() ?? '')
  const [timezone, setTimezone] = useState(profile.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaved(false)
    const update: ProfileUpdate = {
      display_name: name.trim() || null,
      exam_date: examDate || null,
      target_score: target ? Number(target) : null,
      weekly_hours_goal: weekly ? Number(weekly) : null,
      timezone: timezone || null,
    }
    const err = validateProfile(update)
    setError(err)
    if (err) return
    setSaved(await onSave(update))
  }

  const days = examDate ? daysUntil(examDate) : null

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" hint="Used in your dashboard greeting.">
          {(id) => <Input id={id} value={name} maxLength={80} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Field label="Time zone">{(id) => <Input id={id} value={timezone} onChange={(e) => setTimezone(e.target.value)} />}</Field>
        <Field label="MCAT exam date" hint={days != null ? (days >= 0 ? `${days} days from today.` : 'This date is in the past.') : 'Leave blank if not booked yet.'}>
          {(id) => <Input id={id} type="date" value={examDate} onChange={(e) => setExamDate(e.target.value)} />}
        </Field>
        <Field label="Target score" hint={`Total score, ${MCAT_SCORE_MIN}–${MCAT_SCORE_MAX}.`}>
          {(id) => (
            <Input id={id} type="number" inputMode="numeric" min={MCAT_SCORE_MIN} max={MCAT_SCORE_MAX} placeholder="e.g. 515" value={target} onChange={(e) => setTarget(e.target.value)} />
          )}
        </Field>
        <Field label="Weekly study hours goal" hint="Optional. Shown against hours you actually log.">
          {(id) => <Input id={id} type="number" min={0} max={100} value={weekly} onChange={(e) => setWeekly(e.target.value)} />}
        </Field>
      </div>
      {(error || serverError) && <Alert tone="error">{error || serverError}</Alert>}
      {saved && <Alert tone="success">Saved.</Alert>}
      <div className="flex justify-end">
        <Button type="submit" loading={pending}>Save profile</Button>
      </div>
    </form>
  )
}
