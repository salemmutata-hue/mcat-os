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
const GOOGLE_CLIENT_ID_DEFAULT = ''
const googleClientId = (import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined)?.trim() || GOOGLE_CLIENT_ID_DEFAULT

export const env = {
  googleClientId,
  supabaseUrl: url,
  supabaseAnonKey: anonKey,
  /** True when Supabase keys are present. Otherwise the app runs in local mode. */
  hasSupabase: Boolean(url && anonKey),
}
