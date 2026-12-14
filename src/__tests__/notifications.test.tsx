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
  buddyNote(msgs: { from_name: string | null; body: string }[]): Note | null
  eveningNote(d: { checkedIn: boolean; studiedToday: boolean; streak: number }): Note | null
  b64urlToBytes(s: string): Uint8Array
  bytesToB64url(b: Uint8Array): string
  vapidHeader(endpoint: string, publicKey: string, privateKey: string, subject: string, now?: number): Promise<string>
  encryptPayload(p256dh: string, auth: string, payload: Uint8Array, salt?: Uint8Array): Promise<Uint8Array>
  sendPush(sub: { endpoint: string; p256dh: string; auth: string }, payload: string, vapid: { publicKey: string; privateKey: string; subject: string }, fetcher?: typeof fetch): Promise<{ status: number; detail?: string }>
  pkcs8FromRaw(d: Uint8Array, pub: Uint8Array): Uint8Array
  cleanSecret(v: string | undefined): string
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

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, n: number) {
  const k = await crypto.subtle.importKey('raw', ikm as BufferSource, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: salt as BufferSource, info: info as BufferSource }, k, n * 8))
}
const te = new TextEncoder()
const cat = (...a: Uint8Array[]) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length } return o }

describe('Web Push without libraries', () => {
  it('encrypts a payload that the browser can decrypt (RFC 8291)', async () => {
    // Play the browser: a subscription key pair and auth secret.
    const ua = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])) as CryptoKeyPair
    const uaPublic = new Uint8Array(await crypto.subtle.exportKey('raw', ua.publicKey))
    const auth = crypto.getRandomValues(new Uint8Array(16))
    const body = await fn.encryptPayload(fn.bytesToB64url(uaPublic), fn.bytesToB64url(auth), te.encode('{"title":"hi"}'))

    const salt = body.slice(0, 16)
    expect(new DataView(body.buffer, body.byteOffset).getUint32(16)).toBe(4096)
    const idlen = body[20]
    const asPublic = body.slice(21, 21 + idlen)
    const asKey = await crypto.subtle.importKey('raw', asPublic, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
    const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: asKey }, ua.privateKey, 256))
    const ikm = await hkdf(auth, shared, cat(te.encode('WebPush: info\0'), uaPublic, asPublic), 32)
    const cek = await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16)
    const nonce = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12)
    const aes = await crypto.subtle.importKey('raw', cek as BufferSource, 'AES-GCM', false, ['decrypt'])
    const plain = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce as BufferSource }, aes, body.slice(21 + idlen)))
    expect(plain[plain.length - 1]).toBe(2)
    expect(new TextDecoder().decode(plain.slice(0, -1))).toBe('{"title":"hi"}')
  })

  it('signs a VAPID token the push service can verify (RFC 8292)', async () => {
    const kp = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair
    const pub = fn.bytesToB64url(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey)))
    const d = ((await crypto.subtle.exportKey('jwk', kp.privateKey)) as JsonWebKey).d!
    const header = await fn.vapidHeader('https://web.push.apple.com/abc', pub, d, 'https://mcat-os.vercel.app', Date.UTC(2026, 11, 10))
    const m = /^vapid t=([^.]+)\.([^.]+)\.([^,]+), k=(.+)$/.exec(header)!
    expect(m[4]).toBe(pub)
    const claims = JSON.parse(new TextDecoder().decode(fn.b64urlToBytes(m[2])))
    expect(claims).toMatchObject({ aud: 'https://web.push.apple.com', sub: 'https://mcat-os.vercel.app', exp: Date.UTC(2026, 11, 10) / 1000 + 12 * 3600 })
    const ok = await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, kp.publicKey, fn.b64urlToBytes(m[3]) as BufferSource, te.encode(`${m[1]}.${m[2]}`))
    expect(ok).toBe(true)
  })

  it('posts the encrypted message with the right headers and returns the status', async () => {
    const kp = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign'])) as CryptoKeyPair
    const ua = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])) as CryptoKeyPair
    const vapid = { publicKey: fn.bytesToB64url(new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey))), privateKey: ((await crypto.subtle.exportKey('jwk', kp.privateKey)) as JsonWebKey).d!, subject: 'https://mcat-os.vercel.app' }
    const sub = { endpoint: 'https://fcm.googleapis.com/fcm/send/x', p256dh: fn.bytesToB64url(new Uint8Array(await crypto.subtle.exportKey('raw', ua.publicKey))), auth: fn.bytesToB64url(new Uint8Array(16).fill(7)) }
    let seen: RequestInit | undefined
    const out = await fn.sendPush(sub, 'hello', vapid, (async (_u: RequestInfo | URL, init?: RequestInit) => { seen = init; return new Response('{"reason":"Unregistered"}', { status: 410 }) }) as typeof fetch)
    expect(out).toEqual({ status: 410, detail: '{"reason":"Unregistered"}' })
    const h = seen!.headers as Record<string, string>
    expect(h['Content-Encoding']).toBe('aes128gcm')
    expect(h.Authorization).toMatch(/^vapid t=.+, k=/)
    expect(h.TTL).toBe('21600')
  })
})

describe('Web Push key handling', () => {
  it('wraps a raw private key as PKCS#8 that Web Crypto accepts', async () => {
    const kp = (await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify'])) as CryptoKeyPair
    const pub = new Uint8Array(await crypto.subtle.exportKey('raw', kp.publicKey))
    const d = fn.b64urlToBytes(((await crypto.subtle.exportKey('jwk', kp.privateKey)) as JsonWebKey).d!)
    const key = await crypto.subtle.importKey('pkcs8', fn.pkcs8FromRaw(d, pub) as BufferSource, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
    const sig = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, te.encode('x'))
    expect(await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, kp.publicKey, sig, te.encode('x'))).toBe(true)
  })

  it('cleans pasted secrets and says which step failed', async () => {
    expect(fn.cleanSecret(' "abc"\n')).toBe('abc')
    const sub = { endpoint: 'https://web.push.apple.com/x', p256dh: 'not-a-key', auth: 'AAAAAAAAAAAAAAAAAAAAAA' }
    await expect(fn.sendPush(sub, 'hi', { publicKey: 'x', privateKey: 'y', subject: 's' })).rejects.toThrow(/^encrypting the message:/)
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

describe('notify error messages', () => {
  it('tells apart not deployed, Verify JWT on, and unreachable', async () => {
    const { notifyErrorMessage } = await import('@/data/supabaseRepository')
    expect(notifyErrorMessage('Requested function was not found', 404)).toMatch(/not deployed/)
    expect(notifyErrorMessage('Missing authorization header', 401)).toMatch(/Verify JWT/)
    expect(notifyErrorMessage('Failed to send a request to the Edge Function')).toMatch(/Couldn't reach.*functions\/v1\/notify/)
    expect(notifyErrorMessage('Please sign in again.', 401)).toBe('Please sign in again.')
  })
})

describe('test notification summary', () => {
  it('explains per device why a push was not delivered', async () => {
    const { testSummary } = await import('@/features/settings/NotificationsCard')
    expect(testSummary({ sent: 0, devices: 0 })).toMatch(/No devices are saved/)
    expect(testSummary({ sent: 1, devices: 1, results: [{ device: 'iPhone', status: 201 }] })).toMatch(/Sent to 1 of 1/)
    const mixed = testSummary({ sent: 1, devices: 2, results: [{ device: 'iPhone', status: 201 }, { device: 'Windows computer', status: 403 }] })
    expect(mixed).toMatch(/Windows computer: the push service rejected the app's keys \(403\)/)
    expect(testSummary({ sent: 0, devices: 1, results: [{ device: 'iPhone', status: 410 }] })).toMatch(/expired/)
    expect(testSummary({ sent: 0, devices: 1, results: [{ device: 'iPhone', status: 0, detail: 'signing with the VAPID keys: bad key' }] })).toBe('Nothing was delivered. iPhone: the message could not be sent (signing with the VAPID keys: bad key).')
  })
})

describe('notify: buddy nudges', () => {
  it('turns new nudges into one notification', async () => {
    expect(fn.buddyNote([])).toBeNull()
    expect(fn.buddyNote([{ from_name: 'Sam', body: '  Go   study!  ' }])).toMatchObject({ title: '💬 Nudge from Sam', body: 'Go study!', url: '/settings#buddy', tag: 'buddy' })
    const two = fn.buddyNote([{ from_name: null, body: 'Hi' }, { from_name: 'Jo', body: 'x' }])!
    expect(two.title).toBe('💬 2 nudges from your study buddies')
    expect(two.body).toBe('your study buddy: Hi')
  })
})
