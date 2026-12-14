// MCAT OS "notify" Edge Function (Supabase, Deno): phone reminders.
//
// Called once an hour by a pg_cron job (supabase-push-schedule.sql). For each
// device that turned on notifications, when it is that device owner's chosen
// hour in their time zone, it sends:
//   - morning: today's planned tasks, flashcards due and misses to redo;
//   - evening: a nudge to do the daily check-in and keep the study streak.
// Every number comes from the user's own data; nothing is sent when there is
// nothing real to say. A signed-in user can also ask for a test notification.
//
// Deploy: Supabase → Edge Functions → Deploy a new function → Via editor →
// name it "notify" → paste this file → Deploy. Then in its Details, turn OFF
// "Verify JWT" (this function checks the cron secret or your sign-in itself).
// Secrets: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, CRON_SECRET.
// SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase automatically.

import { createClient } from 'jsr:@supabase/supabase-js@2'

export const NOTIFY_VERSION = '2026-12-14a'
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret' }
const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

/** Local date (YYYY-MM-DD) and hour for an instant in a time zone (falls back to UTC). */
export function localParts(now: Date, tz: string | null | undefined): { date: string; hour: number } {
  let zone = tz || 'UTC'
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: zone })
  } catch {
    zone = 'UTC'
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23' }).formatToParts(now).map((p) => [p.type, p.value]),
  )
  return { date: `${parts.year}-${parts.month}-${parts.day}`, hour: Number(parts.hour) % 24 }
}

function addDays(date: string, n: number): string {
  const d = new Date(`${date}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export interface AnsweredQ {
  bank_question_id: string | null
  stem: string
  options: string[]
  is_correct: boolean | null
  answered_at: string | null
}

/**
 * Misses due for a redo today: the same rule as Exam Review (redo 3 days
 * after a miss, then 7 days after; two right in a row after the last miss
 * locks it in). Days are the user's local days.
 */
export function redosDue(answered: AnsweredQ[], today: string, tz: string | null): number {
  const history = new Map<string, AnsweredQ[]>()
  for (const q of answered) {
    if (!q.answered_at) continue
    const k = q.bank_question_id ? `b:${q.bank_question_id}` : `t:${q.stem.trim()}|${q.options.join('|')}`
    history.set(k, [...(history.get(k) ?? []), q])
  }
  const day = (iso: string) => localParts(new Date(iso), tz).date
  let due = 0
  for (const list of history.values()) {
    list.sort((a, b) => a.answered_at!.localeCompare(b.answered_at!))
    let last = -1
    list.forEach((q, i) => {
      if (q.is_correct === false) last = i
    })
    if (last < 0) continue
    const after = list.length - 1 - last
    if (after >= 2) continue
    let dueOn = addDays(day(list[last].answered_at!), after === 0 ? 3 : 7)
    if (after === 1) {
      const firstRedo = addDays(day(list[last + 1].answered_at!), 1)
      if (firstRedo > dueOn) dueOn = firstRedo
    }
    if (dueOn <= today) due++
  }
  return due
}

/** Days in a row with a logged study session, ending today (or yesterday if nothing yet today). */
export function streakDays(sessionDays: Set<string>, today: string): number {
  let cursor = sessionDays.has(today) ? today : addDays(today, -1)
  let n = 0
  while (sessionDays.has(cursor)) {
    n++
    cursor = addDays(cursor, -1)
  }
  return n
}

export interface Note {
  title: string
  body: string
  url: string
  tag: string
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** New buddy nudges for one person, as one notification. Message text is shown as plain text. */
export function buddyNote(msgs: { from_name: string | null; body: string }[]): Note | null {
  if (msgs.length === 0) return null
  const first = msgs[0]
  const who = first.from_name?.trim() || 'your study buddy'
  const text = first.body.replace(/\s+/g, ' ').trim()
  return {
    title: msgs.length === 1 ? `💬 Nudge from ${who}` : `💬 ${msgs.length} nudges from your study buddies`,
    body: (msgs.length === 1 ? text : `${who}: ${text}`).slice(0, 160),
    url: '/settings#buddy',
    tag: 'buddy',
  }
}

/** The morning plan, or null when nothing is planned or due. */
export function morningNote(d: { tasks: number; minutes: number; cardsDue: number; redos: number }): Note | null {
  const parts: string[] = []
  if (d.tasks > 0) parts.push(`${plural(d.tasks, 'task')} planned${d.minutes > 0 ? ` (about ${d.minutes >= 60 ? `${Math.round((d.minutes / 60) * 10) / 10} h` : `${d.minutes} min`})` : ''}`)
  if (d.cardsDue > 0) parts.push(`${plural(d.cardsDue, 'flashcard')} due`)
  if (d.redos > 0) parts.push(`${plural(d.redos, 'missed question')} to redo`)
  if (parts.length === 0) return null
  return { title: '☀️ Today in MCAT OS', body: `${parts.join(' · ')}.`, url: '/', tag: 'morning' }
}

/** The evening nudge, or null when today's check-in is done and there's no streak to save. */
export function eveningNote(d: { checkedIn: boolean; studiedToday: boolean; streak: number }): Note | null {
  if (!d.studiedToday && d.streak > 0) {
    return { title: `🔥 Keep your ${plural(d.streak, 'day')} streak`, body: `Nothing logged today yet. Even 15 minutes keeps it going.${d.checkedIn ? '' : ' Then do your 1-minute check-in.'}`, url: '/sessions', tag: 'evening' }
  }
  if (!d.checkedIn) return { title: '🌙 How did today go?', body: 'Your 1-minute check-in helps the coach plan tomorrow.', url: '/coach', tag: 'evening' }
  return null
}

/* ---- Web Push with the built-in Web Crypto API (RFC 8291 + RFC 8292) ----
   No npm library: Node's crypto shims are incomplete in Supabase's runtime. */

const enc = new TextEncoder()

export function b64urlToBytes(s: string): Uint8Array {
  const pad = '='.repeat((4 - (s.length % 4)) % 4)
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

export function bytesToB64url(b: Uint8Array): string {
  let s = ''
  for (const x of b) s += String.fromCharCode(x)
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function concat(...parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0))
  let i = 0
  for (const p of parts) {
    out.set(p, i)
    i += p.length
  }
  return out
}

async function hkdf(salt: Uint8Array, ikm: Uint8Array, info: Uint8Array, bytes: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey('raw', ikm as BufferSource, 'HKDF', false, ['deriveBits'])
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: salt as BufferSource, info: info as BufferSource }, key, bytes * 8))
}

/** A P-256 private key (32 bytes + its 65-byte public key) as PKCS#8 DER. */
export function pkcs8FromRaw(d: Uint8Array, pub: Uint8Array): Uint8Array {
  const head = b64urlToBytes('MIGHAgEAMBMGByqGSM49AgEGCCqGSM49AwEHBG0wawIBAQQg')
  const mid = new Uint8Array([0xa1, 0x44, 0x03, 0x42, 0x00])
  return concat(head, d, mid, pub)
}

/** Signed VAPID header for one push service (the JWT's audience is its origin). */
export async function vapidHeader(endpoint: string, publicKey: string, privateKey: string, subject: string, now = Date.now()): Promise<string> {
  const pub = b64urlToBytes(publicKey)
  if (pub.length !== 65 || pub[0] !== 4) throw new Error('VAPID_PUBLIC_KEY is not a P-256 public key.')
  const jwk = { kty: 'EC', crv: 'P-256', x: bytesToB64url(pub.slice(1, 33)), y: bytesToB64url(pub.slice(33)), d: privateKey, ext: true }
  const d = b64urlToBytes(privateKey)
  if (d.length !== 32) throw new Error(`VAPID_PRIVATE_KEY should be 32 bytes, got ${d.length}. Copy it again from the secrets file.`)
  let key: CryptoKey
  try {
    key = await crypto.subtle.importKey('jwk', jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
  } catch (e) {
    // Some runtimes only take PKCS#8 for private keys: wrap the raw key in DER.
    try {
      key = await crypto.subtle.importKey('pkcs8', pkcs8FromRaw(d, pub) as BufferSource, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign'])
    } catch {
      throw new Error(`Could not read the VAPID keys (${(e as Error).message}). Check that VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are the pair from the secrets file.`)
    }
  }
  const head = bytesToB64url(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })))
  const body = bytesToB64url(enc.encode(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(now / 1000) + 12 * 3600, sub: subject })))
  const sig = new Uint8Array(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, key, enc.encode(`${head}.${body}`)))
  return `vapid t=${head}.${body}.${bytesToB64url(sig)}, k=${publicKey}`
}

/** Encrypts a payload for one browser subscription (aes128gcm content coding). */
export async function encryptPayload(p256dh: string, auth: string, payload: Uint8Array, salt = crypto.getRandomValues(new Uint8Array(16))): Promise<Uint8Array> {
  const uaPublic = b64urlToBytes(p256dh)
  const authSecret = b64urlToBytes(auth)
  const local = (await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits'])) as CryptoKeyPair
  const asPublic = new Uint8Array(await crypto.subtle.exportKey('raw', local.publicKey))
  const uaKey = await crypto.subtle.importKey('raw', uaPublic as BufferSource, { name: 'ECDH', namedCurve: 'P-256' }, false, [])
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: uaKey }, local.privateKey, 256))
  const ikm = await hkdf(authSecret, shared, concat(enc.encode('WebPush: info\0'), uaPublic, asPublic), 32)
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16)
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12)
  const aes = await crypto.subtle.importKey('raw', cek as BufferSource, 'AES-GCM', false, ['encrypt'])
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce as BufferSource }, aes, concat(payload, new Uint8Array([2])) as BufferSource))
  const header = new Uint8Array(21)
  header.set(salt, 0)
  new DataView(header.buffer).setUint32(16, 4096)
  header[20] = asPublic.length
  return concat(header, asPublic, cipher)
}

export interface Vapid {
  publicKey: string
  privateKey: string
  subject: string
}

export interface PushOutcome {
  status: number
  /** What went wrong, in words: the push service's answer, or the step that failed. */
  detail?: string
}

async function step<T>(name: string, run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (e) {
    throw new Error(`${name}: ${(e as Error).message}`)
  }
}

/** Sends one push message; returns the push service's HTTP status (and its answer when it refused). */
export async function sendPush(sub: { endpoint: string; p256dh: string; auth: string }, payload: string, vapid: Vapid, fetcher: typeof fetch = (i, init) => fetch(i, init)): Promise<PushOutcome> {
  const body = await step('encrypting the message', () => encryptPayload(sub.p256dh, sub.auth, enc.encode(payload)))
  const authorization = await step('signing with the VAPID keys', () => vapidHeader(sub.endpoint, vapid.publicKey, vapid.privateKey, vapid.subject))
  const res = await step(`reaching ${new URL(sub.endpoint).host}`, () => fetcher(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: authorization,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: String(6 * 3600),
      Urgency: 'normal',
    },
    body: body as BodyInit,
  }))
  if (res.ok) return { status: res.status }
  const text = (await res.text().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 200)
  console.error('push service said', res.status, text)
  return { status: res.status, detail: text || res.statusText || undefined }
}

type Sub = { id: string; user_id: string; endpoint: string; p256dh: string; auth: string; morning: boolean; morning_hour: number; evening: boolean; evening_hour: number; last_morning_on: string | null; last_evening_on: string | null }
type Admin = ReturnType<typeof createClient>

async function userData(db: Admin, userId: string, today: string, tz: string | null, nowIso: string) {
  const [tasks, cards, answered, sessions, checkin] = await Promise.all([
    db.from('study_tasks').select('estimated_minutes').eq('user_id', userId).eq('scheduled_date', today).in('status', ['todo', 'in_progress']),
    db.from('flashcards').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('suspended', false).lte('due', nowIso),
    db.from('practice_questions').select('bank_question_id, stem, options, is_correct, answered_at').eq('user_id', userId).not('answered_at', 'is', null).order('answered_at', { ascending: false }).limit(5000),
    db.from('study_sessions').select('started_at').eq('user_id', userId).gte('started_at', new Date(Date.now() - 400 * 86400000).toISOString()),
    db.from('reflections').select('id').eq('user_id', userId).eq('day', today).limit(1),
  ])
  const taskRows = (tasks.data ?? []) as { estimated_minutes: number | null }[]
  const days = new Set(((sessions.data ?? []) as { started_at: string }[]).map((s) => localParts(new Date(s.started_at), tz).date))
  return {
    tasks: taskRows.length,
    minutes: taskRows.reduce((n, t) => n + (t.estimated_minutes ?? 0), 0),
    cardsDue: cards.count ?? 0,
    redos: redosDue((answered.data ?? []) as AnsweredQ[], today, tz),
    checkedIn: (checkin.data ?? []).length > 0,
    studiedToday: days.has(today),
    streak: streakDays(days, today),
  }
}

let vapid: Vapid | null = null

/** Sends one note; status 0 means it could not be sent (detail says why). */
async function sendStatus(db: Admin, sub: Sub, note: Note): Promise<PushOutcome> {
  try {
    const out = await sendPush(sub, JSON.stringify(note), vapid!)
    // The device unsubscribed or the browser was reset: forget it.
    if (out.status === 404 || out.status === 410) await db.from('push_subscriptions').delete().eq('id', sub.id)
    return out
  } catch (e) {
    console.error('push failed', (e as Error).message)
    return { status: 0, detail: (e as Error).message.slice(0, 300) }
  }
}

async function send(db: Admin, sub: Sub, note: Note): Promise<boolean> {
  const { status } = await sendStatus(db, sub, note)
  return status >= 200 && status < 300
}

/** A secret as pasted: without spaces, line breaks or quotes around it. */
export function cleanSecret(v: string | undefined): string {
  return (v ?? '').trim().replace(/^["']|["']$/g, '').trim()
}

if (typeof Deno !== 'undefined' && Deno.serve) Deno.serve(async (req) => {
  try {
    return await handle(req)
  } catch (e) {
    console.error('notify failed', e)
    return reply(500, { error: `The notify function hit an error: ${(e as Error).message}` })
  }
})

async function handle(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  // Opening the function's address in a browser shows whether it is deployed and set up.
  if (req.method === 'GET') {
    return reply(200, { ok: true, version: NOTIFY_VERSION, vapid_keys: Boolean(Deno.env.get('VAPID_PUBLIC_KEY') && Deno.env.get('VAPID_PRIVATE_KEY')), cron_secret: Boolean(Deno.env.get('CRON_SECRET')) })
  }
  if (req.method !== 'POST') return reply(405, { error: 'Use POST.' })
  const pub = cleanSecret(Deno.env.get('VAPID_PUBLIC_KEY'))
  const priv = cleanSecret(Deno.env.get('VAPID_PRIVATE_KEY'))
  if (!pub || !priv) return reply(503, { error: 'Notifications are not set up yet: add the VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY secrets.' })
  vapid = { publicKey: pub, privateKey: priv, subject: 'https://mcat-os.vercel.app' }
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const body = (await req.json().catch(() => ({}))) as { action?: string }

  // A signed-in user asks for a test notification on their own devices.
  if (body.action === 'test' || body.action === 'ping') {
    const asUser = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } })
    const { data: u } = await asUser.auth.getUser()
    if (!u?.user) return reply(401, { error: 'Please sign in again.' })
    if (body.action === 'ping') return reply(200, { ok: true, version: NOTIFY_VERSION })
    // Read your devices as you (row-level security), so the test works without
    // any extra database grants for the service role.
    const { data: subs, error: subsError } = await asUser.from('push_subscriptions').select('*')
    if (subsError) return reply(500, { error: `Could not read your devices: ${subsError.message}` })
    let sent = 0
    const results: { device: string | null; status: number; detail?: string }[] = []
    for (const s of (subs ?? []) as (Sub & { device: string | null })[]) {
      const { status, detail } = await sendStatus(asUser as Admin, s, { title: '✅ Notifications work', body: 'This is how MCAT OS reminders will look.', url: '/settings', tag: 'test' })
      results.push({ device: s.device, status, detail })
      if (status >= 200 && status < 300) sent++
    }
    return reply(200, { sent, devices: (subs ?? []).length, results })
  }

  // The hourly run from pg_cron.
  const secret = Deno.env.get('CRON_SECRET') ?? ''
  if (!secret || req.headers.get('x-cron-secret') !== secret) return reply(401, { error: 'Not allowed.' })
  const now = new Date()
  const { data: subs, error } = await db.from('push_subscriptions').select('*').or('morning.eq.true,evening.eq.true').limit(1000)
  if (error) return reply(500, { error: `${error.message} (run supabase-notify-grants.sql so the hourly reminders can read your data)` })
  const all = (subs ?? []) as Sub[]
  const users = [...new Set(all.map((s) => s.user_id))]
  const { data: profiles } = await db.from('profiles').select('id, timezone').in('id', users.length ? users : ['00000000-0000-0000-0000-000000000000'])
  const tzOf = new Map(((profiles ?? []) as { id: string; timezone: string | null }[]).map((p) => [p.id, p.timezone]))
  const cache = new Map<string, Awaited<ReturnType<typeof userData>>>()
  let sent = 0
  for (const s of all) {
    const tz = tzOf.get(s.user_id) ?? null
    const { date, hour } = localParts(now, tz)
    const wantMorning = s.morning && hour === s.morning_hour && s.last_morning_on !== date
    const wantEvening = s.evening && hour === s.evening_hour && s.last_evening_on !== date
    if (!wantMorning && !wantEvening) continue
    const key = `${s.user_id}|${date}`
    if (!cache.has(key)) cache.set(key, await userData(db, s.user_id, date, tz, now.toISOString()))
    const d = cache.get(key)!
    if (wantMorning) {
      const note = morningNote(d)
      if (note && (await send(db, s, note))) sent++
      await db.from('push_subscriptions').update({ last_morning_on: date }).eq('id', s.id)
    }
    if (wantEvening) {
      const note = eveningNote(d)
      if (note && (await send(db, s, note))) sent++
      await db.from('push_subscriptions').update({ last_evening_on: date }).eq('id', s.id)
    }
  }
  sent += await pushBuddyMessages(db)
  return reply(200, { ok: true, devices: all.length, sent })
}

/** Sends new buddy nudges (from the last 2 days) to every device of the person they're for. */
async function pushBuddyMessages(db: Admin): Promise<number> {
  const { data: msgs, error } = await db
    .from('buddy_messages')
    .select('id, user_id, from_name, body, created_at')
    .is('pushed_at', null)
    .gte('created_at', new Date(Date.now() - 2 * 86400000).toISOString())
    .order('created_at', { ascending: false })
    .limit(500)
  if (error || !msgs?.length) return 0 // no table yet (migration not run) or nothing new
  const byUser = new Map<string, { id: string; from_name: string | null; body: string }[]>()
  for (const m of msgs as { id: string; user_id: string; from_name: string | null; body: string }[]) byUser.set(m.user_id, [...(byUser.get(m.user_id) ?? []), m])
  const { data: subs } = await db.from('push_subscriptions').select('*').in('user_id', [...byUser.keys()])
  let sent = 0
  for (const [userId, list] of byUser) {
    const note = buddyNote(list)
    for (const s of ((subs ?? []) as Sub[]).filter((x) => x.user_id === userId)) if (note && (await send(db, s, note))) sent++
    await db.from('buddy_messages').update({ pushed_at: new Date().toISOString() }).in('id', list.map((m) => m.id))
  }
  return sent
}
