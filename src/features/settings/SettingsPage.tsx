import { Monitor, Moon, Sun } from 'lucide-react'
import { LookCard } from './LookCard'
import { ShowHideCard } from './ShowHideCard'
import { useState, type FormEvent } from 'react'
import { useAuth } from '@/auth/AuthProvider'
import { Alert, Button, Card, CardBody, CardHeader, Field, Input, PageHeader, Spinner } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { ProfileUpdate } from '@/data/types'
import { cn } from '@/lib/cn'
import { env } from '@/lib/env'
import { useTheme, type ThemePreference } from '@/theme/ThemeProvider'
import { IntegrationsList, type IntegrationInfo } from './IntegrationsList'
import { ProfileForm } from './ProfileForm'
import { AiProviderCard } from './AiProviderCard'
import { AiPerTaskCard } from './AiPerTaskCard'
import { AiUsageCard } from './AiUsageCard'
import { NotificationsCard } from './NotificationsCard'
import { BuddyLinksCard } from './BuddyLinksCard'
import { DataCard, DeleteAccountCard, ResetDataCard } from './DataCards'
import { ClearPlanCard } from './ClearPlanCard'
import { RecallResetCard } from './RecallResetCard'
import { SetupHealthCard } from './SetupHealthCard'

export function SettingsPage() {
  const profileQ = useRepoQuery('profile', (r) => r.getProfile())
  const save = useMutation((r, u: ProfileUpdate) => r.updateProfile(u))
  const { mode, user } = useAuth()

  const supabaseState: IntegrationInfo =
    mode === 'local'
      ? { name: 'Supabase', purpose: 'Accounts, database and private file storage.', state: 'not_configured', detail: 'Running in local mode. Add the keys described in INTEGRATIONS.md to enable sync.' }
      : profileQ.error
        ? { name: 'Supabase', purpose: 'Accounts, database and private file storage.', state: 'error', detail: profileQ.error.message }
        : profileQ.data
          ? { name: 'Supabase', purpose: 'Accounts, database and private file storage.', state: 'connected', detail: 'Profile loaded from the database.' }
          : { name: 'Supabase', purpose: 'Accounts, database and private file storage.', state: 'not_configured', detail: 'Checking…' }

  const aiUsageQ = useRepoQuery('ai-usage:recent', (r) => r.listAiUsage())
  const aiPurpose = 'Reads and tags your materials; later writes practice questions. The key stays on the server.'
  const okCall = (aiUsageQ.data ?? []).find((u) => u.ok)
  const lastCall = aiUsageQ.data?.[0]
  const aiState: IntegrationInfo =
    mode !== 'supabase'
      ? { name: 'Gemini API', purpose: aiPurpose, state: 'not_configured', detail: 'Needs the synced version.' }
      : lastCall && !lastCall.ok
        ? { name: 'Gemini API', purpose: aiPurpose, state: 'error', detail: 'The last call failed. Check the key and billing in Google AI Studio.' }
        : okCall
          ? { name: 'Gemini API', purpose: aiPurpose, state: 'connected', detail: `Last successful call ${new Date(okCall.created_at).toLocaleString()}.` }
          : { name: 'Gemini API', purpose: aiPurpose, state: 'not_configured', detail: 'No calls yet. Set the GEMINI_API_KEY secret and deploy the "ai" function, then use Resource Library → Read & tag.' }

  const integrations: IntegrationInfo[] = [
    supabaseState,
    { name: 'GitHub', purpose: 'Source code shared by Claude Code and Codex.', state: 'planned', detail: 'Managed outside the app; nothing to connect here.' },
    { name: 'Google Calendar', purpose: 'Read when you are busy and sync study tasks to their own calendar (you approve every change).', state: env.googleClientId ? 'available' : 'not_configured', detail: env.googleClientId ? 'Study Planner → Add to calendar → Sync with Google Calendar; Content review schedule → Check my Google Calendar. You sign in with Google each visit.' : 'Needs a Google sign-in setup. Until then, use the .ics download in the Study Planner.' },
    { name: 'Google Drive', purpose: 'Import study materials (read-only).', state: env.googleClientId ? 'available' : 'not_configured', detail: env.googleClientId ? 'Ready: use Resource Library → Import from Drive. You sign in with Google each time you scan.' : 'Needs a Google sign-in setup. Until then, paste Drive links in the Resource Library.' },
    { name: 'YouTube', purpose: 'Video library: real titles, lengths and playlists (read-only).', state: env.googleClientId ? 'available' : 'not_configured', detail: env.googleClientId ? 'Video library → Add from YouTube. You sign in with Google each visit. Needs the YouTube Data API turned on in Google Cloud.' : 'Needs a Google sign-in setup.' },
    { name: 'Anki', purpose: 'Import and export flashcard decks.', state: 'available', detail: 'Flashcards → Import an Anki package (.apkg) or plain text. No AnkiConnect link to the desktop app.' },
    aiState,
    { name: 'Speech-to-text / Text-to-speech', purpose: 'Voice reasoning review and spoken answers.', state: 'planned' },
  ]

  return (
    <>
      <PageHeader title="Settings & Integrations" description="Your profile, exam goals, appearance, account and connected services." />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <SetupHealthCard local={mode !== 'supabase'} />
          <Card>
            <CardHeader title="Profile and exam goals" />
            <CardBody>
              {profileQ.loading && !profileQ.data ? (
                <Spinner label="Loading profile" />
              ) : profileQ.data ? (
                <ProfileForm key={profileQ.data.id} profile={profileQ.data} pending={save.pending} serverError={save.error} onSave={async (u) => Boolean(await save.run(u))} />
              ) : (
                <Alert tone="error" title="Could not load your profile">{profileQ.error?.message}</Alert>
              )}
            </CardBody>
          </Card>
          <LookCard />
          <ShowHideCard />

          <Card id="integrations">
            <CardHeader title="Integrations" description="Real connection status. Nothing is marked connected unless it has been verified." />
            <CardBody className="pt-0"><IntegrationsList items={integrations} /></CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <AppearanceCard />
          <NotificationsCard local={mode !== 'supabase'} />
          <BuddyLinksCard local={mode !== 'supabase'} />
          {mode === 'supabase' && <AiProviderCard />}
          {mode === 'supabase' && <AiPerTaskCard />}
          {mode === 'supabase' && <AiUsageCard />}
          {mode === 'supabase' && user && <AccountCard email={user.email} />}
          <DataCard local={mode === 'local'} />
          <ClearPlanCard />
          <RecallResetCard />
          <ResetDataCard />
          <DeleteAccountCard local={mode === 'local'} />
        </div>
      </div>
    </>
  )
}

function AppearanceCard() {
  const { preference, setPreference } = useTheme()
  const options: { id: ThemePreference; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ]
  return (
    <Card>
      <CardHeader title="Appearance" />
      <CardBody>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Theme">
          {options.map((o) => (
            <button
              key={o.id}
              role="radio"
              aria-checked={preference === o.id}
              onClick={() => setPreference(o.id)}
              className={cn('flex flex-col items-center gap-1 rounded-lg border px-2 py-3 text-xs', preference === o.id ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:bg-surface-2')}
            >
              <o.icon className="size-4" /> {o.label}
            </button>
          ))}
        </div>
      </CardBody>
    </Card>
  )
}

function AccountCard({ email }: { email: string | null }) {
  const { updatePassword, signOut } = useAuth()
  const [pw, setPw] = useState('')
  const [msg, setMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (pw.length < 8) return setMsg({ tone: 'error', text: 'Use at least 8 characters.' })
    setBusy(true)
    try {
      await updatePassword(pw)
      setPw('')
      setMsg({ tone: 'success', text: 'Password updated.' })
    } catch (err) {
      setMsg({ tone: 'error', text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardHeader title="Account" description={email ?? undefined} />
      <CardBody className="space-y-4">
        <form onSubmit={submit} className="space-y-3">
          <Field label="New password">{(id) => <Input id={id} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />}</Field>
          {msg && <Alert tone={msg.tone}>{msg.text}</Alert>}
          <Button type="submit" variant="secondary" size="sm" loading={busy}>Change password</Button>
        </form>
        <Button variant="ghost" size="sm" onClick={() => signOut()}>Sign out</Button>
      </CardBody>
    </Card>
  )
}
