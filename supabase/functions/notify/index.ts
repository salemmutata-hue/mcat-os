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
import webpush from 'npm:web-push@3.6.7'

export const NOTIFY_VERSION = '2026-12-10a'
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

async function send(db: Admin, sub: Sub, note: Note): Promise<boolean> {
  try {
    await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, JSON.stringify(note), { TTL: 6 * 3600 })
    return true
  } catch (e) {
    const status = (e as { statusCode?: number }).statusCode
    // The device unsubscribed or the browser was reset: forget it.
    if (status === 404 || status === 410) await db.from('push_subscriptions').delete().eq('id', sub.id)
    console.error('push failed', status, (e as Error).message)
    return false
  }
}

if (typeof Deno !== 'undefined' && Deno.serve) Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return reply(405, { error: 'Use POST.' })
  const pub = Deno.env.get('VAPID_PUBLIC_KEY') ?? ''
  const priv = Deno.env.get('VAPID_PRIVATE_KEY') ?? ''
  if (!pub || !priv) return reply(503, { error: 'Notifications are not set up yet: add the VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY secrets.' })
  webpush.setVapidDetails('https://mcat-os.vercel.app', pub, priv)
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!)
  const body = (await req.json().catch(() => ({}))) as { action?: string }

  // A signed-in user asks for a test notification on their own devices.
  if (body.action === 'test' || body.action === 'ping') {
    const asUser = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } })
    const { data: u } = await asUser.auth.getUser()
    if (!u?.user) return reply(401, { error: 'Please sign in again.' })
    if (body.action === 'ping') return reply(200, { ok: true, version: NOTIFY_VERSION })
    const { data: subs } = await db.from('push_subscriptions').select('*').eq('user_id', u.user.id)
    let sent = 0
    for (const s of (subs ?? []) as Sub[]) if (await send(db, s, { title: '✅ Notifications work', body: 'This is how MCAT OS reminders will look.', url: '/settings', tag: 'test' })) sent++
    return reply(200, { sent, devices: (subs ?? []).length })
  }

  // The hourly run from pg_cron.
  const secret = Deno.env.get('CRON_SECRET') ?? ''
  if (!secret || req.headers.get('x-cron-secret') !== secret) return reply(401, { error: 'Not allowed.' })
  const now = new Date()
  const { data: subs, error } = await db.from('push_subscriptions').select('*').or('morning.eq.true,evening.eq.true').limit(1000)
  if (error) return reply(500, { error: error.message })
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
  return reply(200, { ok: true, devices: all.length, sent })
})
