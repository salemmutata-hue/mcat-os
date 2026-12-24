import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { countedFetch } from './appVersion'
import { env } from './env'

let client: SupabaseClient | null = null

/** Returns the shared Supabase client, or null in local mode. */
export function getSupabase(): SupabaseClient | null {
  if (!env.hasSupabase) return null
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      global: { fetch: countedFetch },
    })
  }
  return client
}
