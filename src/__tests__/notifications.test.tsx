import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { beforeAll, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPushDevice, PushDevice, PushDeviceUpdate } from '@/data/types'
import { NotificationsCard } from '@/features/settings/NotificationsCard'
import { deviceName, isIos, urlBase64ToBytes } from '@/lib/push'

interface Note { title: string; body: string; url: string; tag: string }
interface Mod {
  localParts(now: Date, tz: string | null | undefined): { date: string; hour: number }
  redosDue(answered: { bank_question_id: string | null; stem: string; options: string[]; is_correct: boolean | null; answered_at: string | null }[], today: string, tz: string | null): number
  streakDays(days: Set<string>, today: string): number
  morningNote(d: { tasks: number; minutes: number; cardsDue: number; redos: number }): Note | null
  eveningNote(d: { checkedIn: boolean; studiedToday: boolean; streak: number }): Note | null
}
const PATH = '../../supabase/functions/notify/index.ts'
let fn: Mod

beforeAll(async () => {
  ;(globalThis as unknown as { Deno: unknown }).Deno = { env: { get: () => undefined } }
  fn = (await import(/* @vite-ignore */ PATH)) as Mod
})

describe('notify function helpers', () => {
  it('finds the local date and hour in a time zone, falling back to UTC', () => {
    const at = new Date('2026-12-10T03:30:00Z')
    expect(fn.localParts(at, 'America/New_York')).toEqual({ date: '2026-12-09', hour: 22 })
    expect(fn.localParts(at, 'Not/AZone')).toEqual({ date: '2026-12-10', hour: 3 })
    expect(fn.localParts(at, null)).toEqual({ date: '2026-12-10', hour: 3 })
  })

  it('counts redos due with the 3-day then 7-day rule', () => {
    const q = (id: string, ok: boolean, at: string) => ({ bank_question_id: id, stem: 's', options: ['a'], is_correct: ok, answered_at: at })
    const answered = [
      q('a', false, '2026-12-06T15:00:00Z'), // missed 4 days ago → due
      q('b', false, '2026-12-09T15:00:00Z'), // missed yesterday → not yet
      q('c', false, '2026-12-01T15:00:00Z'), q('c', true, '2026-12-04T15:00:00Z'), // first redo right → 7 days after the miss → due
      q('d', false, '2026-11-20T15:00:00Z'), q('d', true, '2026-11-23T15:00:00Z'), q('d', true, '2026-11-30T15:00:00Z'), // locked in
      q('e', true, '2026-12-01T15:00:00Z'), // never missed
    ]
    expect(fn.redosDue(answered, '2026-12-10', 'UTC')).toBe(2)
  })

  it('counts a study streak ending today or yesterday', () => {
    expect(fn.streakDays(new Set(['2026-12-10', '2026-12-09', '2026-12-07']), '2026-12-10')).toBe(2)
    expect(fn.streakDays(new Set(['2026-12-09', '2026-12-08']), '2026-12-10')).toBe(2)
    expect(fn.streakDays(new Set(['2026-12-07']), '2026-12-10')).toBe(0)
  })

  it('writes the morning plan only from real numbers', () => {
    expect(fn.morningNote({ tasks: 0, minutes: 0, cardsDue: 0, redos: 0 })).toBeNull()
    const n = fn.morningNote({ tasks: 3, minutes: 150, cardsDue: 1, redos: 2 })!
    expect(n.body).toBe('3 tasks planned (about 2.5 h) · 1 flashcard due · 2 missed questions to redo.')
    expect(n.url).toBe('/')
  })

  it('nudges in the evening only when there is something to do', () => {
    expect(fn.eveningNote({ checkedIn: true, studiedToday: true, streak: 4 })).toBeNull()
    expect(fn.eveningNote({ checkedIn: false, studiedToday: true, streak: 4 })!.url).toBe('/coach')
    const save = fn.eveningNote({ checkedIn: false, studiedToday: false, streak: 5 })!
    expect(save.title).toContain('5 days streak')
    expect(save.body).toContain('check-in')
    expect(fn.eveningNote({ checkedIn: true, studiedToday: false, streak: 0 })).toBeNull()
  })
})

describe('push helpers', () => {
  it('decodes the VAPID key and names devices', () => {
    expect(Array.from(urlBase64ToBytes('AQID_-8'))).toEqual([1, 2, 3, 255, 239])
    expect(deviceName('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)')).toBe('iPhone')
    expect(deviceName('Mozilla/5.0 (Linux; Android 16)')).toBe('Android phone')
    expect(isIos('Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X)')).toBe(true)
  })
})

class PushRepo extends LocalRepository {
  devices: PushDevice[] = []
  tests = 0
  async listPushDevices() { return this.devices }
  async savePushDevice(d: NewPushDevice) {
    const row: PushDevice = { id: 'p1', user_id: 'u', device: d.device ?? null, endpoint: d.endpoint, p256dh: d.p256dh, auth: d.auth, morning: true, morning_hour: 8, evening: true, evening_hour: 21, last_morning_on: null, last_evening_on: null, created_at: '', updated_at: '' }
    this.devices = [row]
    return row
  }
  async updatePushDevice(id: string, u: PushDeviceUpdate) {
    this.devices = this.devices.map((d) => (d.id === id ? { ...d, ...u } : d))
    return this.devices[0]
  }
  async deletePushDevice(id: string) { this.devices = this.devices.filter((d) => d.id !== id) }
  async testPush() { this.tests++; return { sent: this.devices.length, devices: this.devices.length } }
}

function renderWith(ui: ReactElement, repo: LocalRepository) {
  return render(<AuthProvider><DataProvider repository={repo}>{ui}</DataProvider></AuthProvider>)
}

describe('NotificationsCard', () => {
  it('walks iPhone users through Add to Home Screen first', () => {
    renderWith(<NotificationsCard support="ios-needs-home-screen" />, new PushRepo())
    expect(screen.getByText(/add MCAT OS to your Home Screen first/i)).toBeInTheDocument()
    expect(screen.getByText('Add to Home Screen')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /turn on notifications/i })).not.toBeInTheDocument()
  })

  it('says local mode cannot send notifications', () => {
    renderWith(<NotificationsCard local support="ok" />, new PushRepo())
    expect(screen.getByText(/need the synced version/i)).toBeInTheDocument()
  })

  it('turns on this device, changes the morning time, sends a test and turns off', async () => {
    const repo = new PushRepo()
    let subscribed = false
    renderWith(
      <NotificationsCard
        support="ok"
        endpoint={async () => (subscribed ? 'https://push.example/1' : null)}
        subscribe={async () => { subscribed = true; return { endpoint: 'https://push.example/1', p256dh: 'k', auth: 'a' } }}
        unsubscribe={async () => { subscribed = false }}
      />,
      repo,
    )
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /turn on notifications on this device/i }))
    expect(await screen.findByText(/Notifications are on/)).toBeInTheDocument()
    expect(repo.devices).toHaveLength(1)

    await user.selectOptions(screen.getByLabelText(/Morning plan time/), '7')
    await waitFor(() => expect(repo.devices[0].morning_hour).toBe(7))
    await user.click(screen.getByRole("checkbox", { name: /Evening nudge/ }))
    await waitFor(() => expect(repo.devices[0].evening).toBe(false))

    await user.click(screen.getByRole('button', { name: /send a test/i }))
    expect(await screen.findByText(/Sent to 1 of 1 device/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Turn off' }))
    await waitFor(() => expect(repo.devices).toHaveLength(0))
    expect(subscribed).toBe(false)
  })

  it('shows the real reason when permission is refused', async () => {
    renderWith(<NotificationsCard support="ok" endpoint={async () => null} subscribe={async () => { throw new Error('Notifications are blocked for this site.') }} />, new PushRepo())
    await userEvent.setup().click(await screen.findByRole('button', { name: /turn on notifications/i }))
    expect(await screen.findByText(/blocked for this site/)).toBeInTheDocument()
  })
})
