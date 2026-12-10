import { env } from './env'
import { DRIVE_FILE_SCOPE, DRIVE_SCOPE, requestDriveToken, requestGoogleToken } from './googleDrive'

/** Google tokens last an hour; get a new one a little before that. */
const MAX_AGE_MS = 50 * 60 * 1000
let cached: { value: string; at: number; canSave?: boolean } | null = null

/** A Drive token from this tab's last sign-in, if it is still fresh. */
export function cachedDriveToken(): string | null {
  return cached && Date.now() - cached.at < MAX_AGE_MS ? cached.value : null
}

/** Opens Google sign-in (call it from a click, or browsers block the window) and keeps the token for the hour. */
export async function signInToDrive(request = requestDriveToken): Promise<string> {
  const value = await request(env.googleClientId)
  cached = { value, at: Date.now() }
  return value
}

export function forgetDriveToken() {
  cached = null
}

/**
 * Signs in for reading AND saving files the app makes (the "MCAT OS" folder).
 * Call it from a click. The token also works for reading books.
 */
export async function signInToDriveForUploads(request: (clientId: string, scope: string) => Promise<string> = requestGoogleToken): Promise<string> {
  if (cached?.canSave && Date.now() - cached.at < MAX_AGE_MS) return cached.value
  const value = await request(env.googleClientId, `${DRIVE_SCOPE} ${DRIVE_FILE_SCOPE}`)
  cached = { value, at: Date.now(), canSave: true }
  return value
}
