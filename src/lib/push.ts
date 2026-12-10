/**
 * Phone notifications (Web Push) in the browser: support checks, the service
 * worker, and subscribing this device. Saving the subscription goes through
 * the repository; sending happens on the server (`notify` Edge Function).
 */

export type PushSupport = 'ok' | 'ios-needs-home-screen' | 'unsupported'

export function isIos(ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): boolean {
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
}

/** Whether this device can get notifications now; iPhone/iPad only from the Home Screen app. */
export function pushSupport(): PushSupport {
  if (typeof window === 'undefined') return 'unsupported'
  const has = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
  if (isIos() && !isStandalone()) return 'ios-needs-home-screen'
  return has ? 'ok' : 'unsupported'
}

/** Registers the service worker (once; safe to call again). */
export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null
  try {
    return await navigator.serviceWorker.register('/sw.js')
  } catch {
    return null
  }
}

/** base64url → bytes, for the VAPID public key. */
export function urlBase64ToBytes(base64: string): Uint8Array {
  const pad = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = atob((base64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

export interface DeviceKeys {
  endpoint: string
  p256dh: string
  auth: string
}

/** Asks permission (call from a tap) and subscribes this device. */
export async function subscribeThisDevice(vapidPublicKey: string): Promise<DeviceKeys> {
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') {
    throw new Error(permission === 'denied'
      ? 'Notifications are blocked for this site. Allow them in your browser or phone settings (Settings → Notifications → MCAT OS), then try again.'
      : 'Notifications were not allowed.')
  }
  const reg = (await registerServiceWorker()) ?? (await navigator.serviceWorker.ready)
  const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToBytes(vapidPublicKey) as BufferSource }))
  const json = sub.toJSON() as { endpoint?: string; keys?: { p256dh?: string; auth?: string } }
  if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) throw new Error('This browser gave an incomplete notification subscription. Try again.')
  return { endpoint: json.endpoint, p256dh: json.keys.p256dh, auth: json.keys.auth }
}

/** This device's current subscription endpoint, if any. */
export async function currentEndpoint(): Promise<string | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null
  const reg = await navigator.serviceWorker.getRegistration()
  return (await reg?.pushManager.getSubscription())?.endpoint ?? null
}

export async function unsubscribeThisDevice(): Promise<void> {
  const reg = await navigator.serviceWorker?.getRegistration()
  await (await reg?.pushManager.getSubscription())?.unsubscribe()
}

/** A short name for this device, shown in Settings. */
export function deviceName(ua = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string {
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && typeof navigator !== 'undefined' && navigator.maxTouchPoints > 1)) return 'iPad'
  if (/iPhone/i.test(ua)) return 'iPhone'
  if (/Android/i.test(ua)) return 'Android phone'
  if (/Mac/i.test(ua)) return 'Mac'
  if (/Windows/i.test(ua)) return 'Windows computer'
  return 'This device'
}
