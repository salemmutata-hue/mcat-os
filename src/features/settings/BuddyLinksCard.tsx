import { Copy, MessageCircle, Share2, Trash2, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Input } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'

const buddyUrl = (token: string, origin = window.location.origin) => `${origin}/buddy/${token}`

/** Settings: make, share and turn off study buddy links (progress numbers only). */
export function BuddyLinksCard({ local }: { local: boolean }) {
  const q = useRepoQuery('buddy-links', (r) => r.listBuddyLinks())
  const create = useMutation((r, label: string | null) => r.createBuddyLink(label))
  const revoke = useMutation((r, id: string) => r.revokeBuddyLink(id))
  const allow = useMutation((r, id: string, on: boolean) => r.setBuddyMessages(id, on))
  const [label, setLabel] = useState('')
  const [copied, setCopied] = useState<string | null>(null)
  useEffect(() => {
    if (window.location.hash === '#buddy') document.getElementById('buddy')?.scrollIntoView?.({ behavior: 'smooth', block: 'start' })
  }, [])
  const active = (q.data ?? []).filter((l) => !l.revoked_at)

  async function copy(token: string) {
    try {
      await navigator.clipboard.writeText(buddyUrl(token))
      setCopied(token)
    } catch {
      setCopied(null)
    }
  }

  return (
    <Card id="buddy" className="scroll-mt-16">
      <CardHeader title="Study buddy link" icon={<Users className="size-4" />} description="A private link that shows a friend your progress and this week\u2019s plan." />
      <CardBody className="space-y-3">
        <p className="text-sm text-muted">
          They see numbers for the last 7 days (study time, questions and % right, cards reviewed, plan tasks done, your streak, days to your exam) and the titles of your planner tasks for today and the next 6 days. No books, notes, task notes, cards, questions or email. Anyone with the link can see it, so share it only with people you trust; turn it off any time.
        </p>
        {local ? (
          <p className="text-sm text-muted">Needs the synced version of MCAT OS (signed in with Supabase).</p>
        ) : (
          <>
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1 space-y-1 text-xs text-muted">
                <span>Name to show (optional)</span>
                <Input value={label} maxLength={40} placeholder="e.g. your first name" onChange={(e) => setLabel(e.target.value)} />
              </label>
              <Button onClick={async () => { if (await create.run(label.trim() || null)) setLabel('') }} disabled={create.pending}>Make a link</Button>
            </div>
            {active.map((l) => (
              <div key={l.id} className="space-y-2 rounded-lg border border-line p-2">
                <p className="truncate font-mono text-xs text-ink">{buddyUrl(l.token)}</p>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" onClick={() => void copy(l.token)}><Copy className="size-4" /> {copied === l.token ? 'Copied' : 'Copy link'}</Button>
                  {typeof navigator.share === 'function' && (
                    <Button size="sm" variant="ghost" onClick={() => void navigator.share({ title: 'My MCAT week', url: buddyUrl(l.token) }).catch(() => undefined)}><Share2 className="size-4" /> Share</Button>
                  )}
                  <Button size="sm" variant="ghost" onClick={() => revoke.run(l.id)} disabled={revoke.pending}>Turn off</Button>
                </div>
                <label className="flex items-start gap-2 text-sm text-ink">
                  <input type="checkbox" className="mt-1" checked={l.allow_messages} disabled={allow.pending} onChange={(e) => allow.run(l.id, e.target.checked)} />
                  <span>Let them send me nudges <span className="block text-xs text-muted">Short messages (up to 280 characters, 5 an hour) that show up here and as a phone notification if you turned those on.</span></span>
                </label>
                <p className="text-xs text-muted">{l.label ? `Shows “${l.label}”` : 'Shows no name'} · made {new Date(l.created_at).toLocaleDateString()}</p>
              </div>
            ))}
            <NudgeInbox />
          </>
        )}
        {(q.error || create.error || revoke.error || allow.error) && <Alert tone="error">{q.error?.message ?? create.error ?? revoke.error ?? allow.error}</Alert>}
      </CardBody>
    </Card>
  )
}

/** Nudges your buddies sent. Shown as plain text; marked read once you've seen them here. */
function NudgeInbox() {
  const q = useRepoQuery('buddy-messages', (r) => r.listBuddyMessages())
  const markRead = useMutation((r, ids: string[]) => r.markBuddyMessagesRead(ids))
  const remove = useMutation((r, id: string) => r.deleteBuddyMessage(id))
  const msgs = q.data ?? []
  const unread = msgs.filter((m) => !m.read_at).map((m) => m.id)
  const key = unread.join(',')
  const run = markRead.run
  useEffect(() => {
    if (key) void run(key.split(','))
  }, [key, run])

  return (
    <div className="space-y-2">
      <h3 className="flex items-center gap-1.5 text-sm font-semibold text-ink"><MessageCircle className="size-4 text-accent" /> Nudges</h3>
      {q.error && <Alert tone="error">{q.error.message}</Alert>}
      {!q.error && msgs.length === 0 && <p className="text-sm text-muted">No nudges yet.</p>}
      {msgs.map((m) => (
        <div key={m.id} className="flex items-start gap-2 rounded-lg border border-line bg-surface-2 p-2">
          <div className="min-w-0 flex-1">
            <p className="whitespace-pre-wrap text-sm text-ink">{m.body}</p>
            <p className="text-xs text-muted">{m.from_name || 'Your study buddy'} · {new Date(m.created_at).toLocaleString()}{!m.read_at && ' · new'}</p>
          </div>
          <button className="rounded-md p-1 text-muted hover:bg-surface hover:text-ink" aria-label="Remove nudge" disabled={remove.pending} onClick={() => remove.run(m.id)}><Trash2 className="size-4" /></button>
        </div>
      ))}
      {(markRead.error || remove.error) && <Alert tone="error">{markRead.error ?? remove.error}</Alert>}
    </div>
  )
}
