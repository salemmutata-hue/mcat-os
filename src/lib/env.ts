/**
 * Reads public build-time configuration. Only VITE_* variables are exposed to
 * the browser, so secrets must never be given a VITE_ prefix.
 */
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? ''
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''

/**
 * Google OAuth *client ID* (public by design, like the Supabase anon key; it
 * is not a secret). Set VITE_GOOGLE_CLIENT_ID to override.
 */
const GOOGLE_CLIENT_ID_DEFAULT = '522627835836-7qc1jhds5ecbsc2dv8e9goreiclg7pvb.apps.googleusercontent.com'
const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || GOOGLE_CLIENT_ID_DEFAULT

/**
 * Web Push "VAPID" public key (public by design: browsers need it to subscribe).
 * Its private half lives only in the `notify` Edge Function's secrets.
 */
const VAPID_PUBLIC_KEY_DEFAULT = 'BANHK0XvhAFDrzr2c-c6bO-ijHxqPPZ1azvu6TNRstUnNVnAAiD4sGecr8_tzIXwK2Sqzdco9xR0IlYOMa52qjw'
const vapidPublicKey = (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined)?.trim() || VAPID_PUBLIC_KEY_DEFAULT

export const env = {
  googleClientId,
  vapidPublicKey,
  supabaseUrl: url,
  supabaseAnonKey: anonKey,
  /** True when Supabase keys are present. Otherwise the app runs in local mode. */
  hasSupabase: Boolean(url && anonKey),
}
