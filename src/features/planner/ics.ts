import type { StudyTask } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/** Escapes text for an iCalendar value (RFC 5545 §3.3.11). */
export function icsText(s: string): string {
  return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')
}

/** Folds lines longer than 75 octets (RFC 5545 §3.1). */
export function fold(line: string): string {
  const bytes = new TextEncoder().encode(line)
  if (bytes.length <= 75) return line
  const out: string[] = []
  let cur = ''
  let len = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    if (len + n > (out.length ? 74 : 75)) {
      out.push(cur)
      cur = ''
      len = 0
    }
    cur += ch
    len += n
  }
  out.push(cur)
  return out.join('\r\n ')
}

const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const dateValue = (key: string) => key.replace(/-/g, '')

/**
 * An .ics calendar of planner tasks as all-day events (tasks have a day,
 * not a time). Stable UIDs, so importing again updates instead of
 * duplicating in apps that honour UIDs.
 */
export function tasksToIcs(tasks: Pick<StudyTask, 'id' | 'title' | 'scheduled_date' | 'estimated_minutes' | 'resource_note' | 'notes' | 'status'>[], now: Date = new Date()): string {
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MCAT OS//Study Planner//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:MCAT study plan']
  for (const t of tasks) {
    if (!t.scheduled_date) continue
    const desc = [t.estimated_minutes ? `About ${t.estimated_minutes} min.` : '', t.resource_note ?? '', t.notes ?? ''].filter(Boolean).join('\n')
    lines.push(
      'BEGIN:VEVENT',
      `UID:${t.id}@mcat-os`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART;VALUE=DATE:${dateValue(t.scheduled_date)}`,
      `DTEND;VALUE=DATE:${dateValue(toDateKey(addDays(parseDateKey(t.scheduled_date), 1)))}`,
      `SUMMARY:${icsText(`${t.status === 'done' ? '✓ ' : ''}${t.title}`)}`,
      ...(desc ? [`DESCRIPTION:${icsText(desc)}`] : []),
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    )
  }
  lines.push('END:VCALENDAR')
  return lines.map(fold).join('\r\n') + '\r\n'
}

/**
 * A weekly repeating calendar reminder (e.g. "Plan your MCAT week", Sundays
 * at 19:00) with an alert at the start. Times are floating local time, so it
 * fires at that clock time wherever the calendar is.
 */
export function weeklyReminderIcs(opts: { weekday: number; time: string; firstDay: string; title: string; description: string; url: string }, now: Date = new Date()): string {
  const BYDAY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][opts.weekday]
  const t = opts.time.replace(':', '') + '00'
  const end = new Date(2000, 0, 1, Number(opts.time.slice(0, 2)), Number(opts.time.slice(3)) + 20)
  const tEnd = `${String(end.getHours()).padStart(2, '0')}${String(end.getMinutes()).padStart(2, '0')}00`
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MCAT OS//Weekly reminder//EN', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:weekly-plan-reminder@mcat-os',
    `DTSTAMP:${stamp(now)}`,
    `DTSTART:${dateValue(opts.firstDay)}T${t}`,
    `DTEND:${dateValue(opts.firstDay)}T${tEnd}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${BYDAY}`,
    `SUMMARY:${icsText(opts.title)}`,
    `DESCRIPTION:${icsText(opts.description)}`,
    `URL:${opts.url}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsText(opts.title)}`, 'TRIGGER:PT0M', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ]
  return lines.map(fold).join('\r\n') + '\r\n'
}

/** The next date (YYYY-MM-DD) on `weekday` (0 = Sunday), today included. */
export function nextWeekday(today: string, weekday: number): string {
  const d = parseDateKey(today)
  return toDateKey(addDays(d, (weekday - d.getDay() + 7) % 7))
}
