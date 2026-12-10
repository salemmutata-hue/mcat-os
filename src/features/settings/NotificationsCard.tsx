import { Bell, Share, SquarePlus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { PushDevice, PushDeviceUpdate } from '@/data/types'
import type { PushTestResult } from '@/data/repository'
import { env } from '@/lib/env'
import { currentEndpoint, deviceName, isIos, pushSupport, subscribeThisDevice, unsubscribeThisDevice, type DeviceKeys, type PushSupport } from '@/lib/push'

const HOURS = Array.from({ length: 24 }, (_, h) => h)
const hourLabel = (h: number) => new Date(2026, 0, 1, h).toLocaleTimeString([], { hour: 'numeric' })

interface Props {
  local?: boolean
  /** For tests: override what the browser supports and how this device subscribes. */
  support?: PushSupport
  subscribe?: (key: string) => Promise<DeviceKeys>
  endpoint?: () => Promise<string | null>
  unsubscribe?: () => Promise<void>
}

/** Phone and computer notifications: morning plan and evening check-in/streak reminders. */
export function NotificationsCard({ local = false, support, subscribe = subscribeThisDevice, endpoint = currentEndpoint, unsubscribe = unsubscribeThisDevice }: Props) {
  const [canPush] = useState<PushSupport>(() => support ?? pushSupport())
  const [mine, setMine] = useState<string | null | undefined>(undefined)
  const [note, setNote] = useState<string | null>(null)
  const devicesQ = useRepoQuery(local ? 'push-devices:none' : 'push-devices', (r) => (local ? Promise.resolve([] as PushDevice[]) : r.listPushDevices()))
  const save = useMutation((r, keys: DeviceKeys) => r.savePushDevice({ ...keys, device: deviceName() }))
  const update = useMutation((r, id: string, u: PushDeviceUpdate) => r.updatePushDevice(id, u))
  const remove = useMutation((r, id: string) => r.deletePushDevice(id))
  const test = useMutation((r) => r.testPush())
  const [turningOn, setTurningOn] = useState(false)
  const [onError, setOnError] = useState<string | null>(null)

  useEffect(() => {
    let alive = true
    if (canPush === 'ok') endpoint().then((e) => alive && setMine(e)).catch(() => alive && setMine(null))
    else setMine(null)
    return () => {
      alive = false
    }
  }, [canPush, endpoint])

  const devices = devicesQ.data ?? []
  const thisDevice = mine ? devices.find((d) => d.endpoint === mine) : undefined

  async function turnOn() {
    setTurningOn(true)
    setOnError(null)
    setNote(null)
    try {
      const keys = await subscribe(env.vapidPublicKey)
      const saved = await save.run(keys)
      if (saved) setMine(saved.endpoint)
    } catch (e) {
      setOnError(e instanceof Error ? e.message : String(e))
    } finally {
      setTurningOn(false)
    }
  }

  async function turnOff(d: PushDevice) {
    if (d.endpoint === mine) {
      await unsubscribe().catch(() => undefined)
      setMine(null)
    }
    await remove.run(d.id)
  }

  async function sendTest() {
    setNote(null)
    const r = await test.run()
    if (r) setNote(testSummary(r))
  }

  const error = onError ?? save.error ?? update.error ?? remove.error ?? test.error ?? devicesQ.error?.message ?? null

  return (
    <Card id="notifications">
      <CardHeader title="Notifications" icon={<Bell className="size-4" />} description="A morning plan and an evening check-in nudge on your phone. Free; nothing is sent when there is nothing real to say." />
      <CardBody className="space-y-3 pt-0">
        {local ? (
          <Alert tone="info">Notifications need the synced version (they're sent from the server).</Alert>
        ) : canPush === 'ios-needs-home-screen' ? (
          <IosSteps />
        ) : canPush === 'unsupported' ? (
          <Alert tone="info">This browser can't show web notifications. Try Safari on iPhone/iPad (from the Home Screen), Chrome, Edge or Firefox.</Alert>
        ) : thisDevice ? (
          <DeviceSettings d={thisDevice} pending={update.pending} onChange={(u) => update.run(thisDevice.id, u)} />
        ) : (
          <div className="space-y-2">
            <p className="text-sm text-muted">Turn on reminders for this {deviceName().toLowerCase().startsWith('this') ? 'device' : deviceName()}. Your {isIos() ? 'iPhone' : 'browser'} will ask for permission.</p>
            <Button onClick={turnOn} disabled={turningOn || mine === undefined}>
              <Bell className="size-4" /> {turningOn ? 'Turning on…' : 'Turn on notifications on this device'}
            </Button>
          </div>
        )}

        {error && <Alert tone="error">{error}</Alert>}
        {note && <Alert tone="success">{note}</Alert>}

        {devices.length > 0 && (
          <div className="space-y-2 border-t border-line pt-3">
            <p className="text-xs font-medium text-muted">Devices getting reminders</p>
            <ul className="space-y-1">
              {devices.map((d) => (
                <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="min-w-0">
                    {d.device ?? 'Device'}
                    {d.endpoint === mine && <span className="text-muted"> (this one)</span>}
                    <span className="block text-xs text-muted">
                      {[d.morning && `morning ${hourLabel(d.morning_hour)}`, d.evening && `evening ${hourLabel(d.evening_hour)}`].filter(Boolean).join(' · ') || 'all reminders off'}
                    </span>
                  </span>
                  <Button size="sm" variant="ghost" onClick={() => turnOff(d)} disabled={remove.pending}>Turn off</Button>
                </li>
              ))}
            </ul>
            <Button size="sm" variant="secondary" onClick={sendTest} disabled={test.pending}>{test.pending ? 'Sending…' : 'Send a test notification'}</Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

function DeviceSettings({ d, pending, onChange }: { d: PushDevice; pending: boolean; onChange: (u: PushDeviceUpdate) => void }) {
  return (
    <div className="space-y-3">
      <Alert tone="success">Notifications are on for this {d.device ?? 'device'}.</Alert>
      <Row
        label="☀️ Morning plan"
        hint="Tasks planned, flashcards due and misses to redo."
        on={d.morning}
        hour={d.morning_hour}
        pending={pending}
        onToggle={(v) => onChange({ morning: v })}
        onHour={(h) => onChange({ morning_hour: h })}
      />
      <Row
        label="🌙 Evening nudge"
        hint="Daily check-in, and a heads-up if your streak needs a session today."
        on={d.evening}
        hour={d.evening_hour}
        pending={pending}
        onToggle={(v) => onChange({ evening: v })}
        onHour={(h) => onChange({ evening_hour: h })}
      />
      <p className="text-xs text-muted">Times use the time zone in your profile.</p>
    </div>
  )
}

function Row({ label, hint, on, hour, pending, onToggle, onHour }: { label: string; hint: string; on: boolean; hour: number; pending: boolean; onToggle: (v: boolean) => void; onHour: (h: number) => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line p-2">
      <label className="flex min-w-0 flex-1 items-start gap-2 text-sm">
        <input type="checkbox" className="mt-1" checked={on} disabled={pending} onChange={(e) => onToggle(e.target.checked)} />
        <span className="min-w-0">
          {label}
          <span className="block text-xs text-muted">{hint}</span>
        </span>
      </label>
      <select aria-label={`${label} time`} className="rounded-md border border-line bg-surface px-2 py-1 text-sm" value={hour} disabled={pending || !on} onChange={(e) => onHour(Number(e.target.value))}>
        {HOURS.map((h) => <option key={h} value={h}>{hourLabel(h)}</option>)}
      </select>
    </div>
  )
}

function IosSteps() {
  return (
    <div className="space-y-2 text-sm">
      <Alert tone="info" title="On iPhone and iPad, add MCAT OS to your Home Screen first">Apple only allows notifications for web apps opened from the Home Screen.</Alert>
      <ol className="list-decimal space-y-1 pl-5">
        <li>In Safari, open <strong>mcat-os.vercel.app</strong> and tap the <Share className="inline size-4" aria-label="Share" /> Share button.</li>
        <li>Scroll down and tap <SquarePlus className="inline size-4" aria-hidden /> <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</li>
        <li>Open MCAT OS from the new Home Screen icon and sign in.</li>
        <li>Come back here (Settings → Notifications) and tap <strong>Turn on notifications</strong>.</li>
      </ol>
    </div>
  )
}

/** What the test did, per device, in plain words. */
export function testSummary(r: PushTestResult): string {
  if (r.devices === 0) return 'No devices are saved for your account yet. Tap "Turn on notifications on this device" first.'
  const head = r.sent > 0 ? `Sent to ${r.sent} of ${r.devices} device${r.devices === 1 ? '' : 's'}. It should appear in a few seconds.` : 'Nothing was delivered.'
  const failed = (r.results ?? []).filter((x) => x.status < 200 || x.status >= 300)
  if (failed.length === 0) return head
  const why = (s: number) =>
    s === 404 || s === 410 ? 'this subscription expired, so it was removed. Turn notifications on again on that device'
    : s === 401 || s === 403 ? `the push service rejected the app's keys (${s}). Check that VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY are the pair from the secrets file`
    : s === 0 ? 'the message could not be sent (see Supabase → Edge Functions → notify → Logs)'
    : `the push service answered ${s}`
  return `${head} ${failed.map((f) => `${f.device ?? 'A device'}: ${why(f.status)}.`).join(' ')}`
}
