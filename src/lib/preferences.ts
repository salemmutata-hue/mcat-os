import type { Repository } from '@/data/repository'

/**
 * Saves one key inside profiles.preferences without wiping the others
 * (the profile update replaces the whole column).
 */
export async function savePreference(repo: Repository, key: string, value: unknown) {
  const profile = await repo.getProfile()
  const prefs = { ...(profile?.preferences ?? {}), [key]: value }
  return repo.updateProfile({ preferences: prefs })
}
