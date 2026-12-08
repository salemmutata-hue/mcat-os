/**
 * Reads public build-time configuration. Only VITE_* variables are exposed to
 * the browser, so secrets must never be given a VITE_ prefix.
 */
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? ''
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? ''

export const env = {
  supabaseUrl: url,
  supabaseAnonKey: anonKey,
  /** True when Supabase keys are present. Otherwise the app runs in local mode. */
  hasSupabase: Boolean(url && anonKey),
}
