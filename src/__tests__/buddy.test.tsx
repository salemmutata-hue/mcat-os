import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BuddyLink, BuddyMessage, BuddyProgress } from '@/data/types'
import { readBuddyProgress } from '@/data/supabaseRepository'
import { BuddyPage } from '@/features/buddy/BuddyPage'
import { BuddyLinksCard } from '@/features/settings/BuddyLinksCard'
import type { SupabaseClient } from '@supabase/supabase-js'

const TOKEN = 'a'.repeat(64)
const progress: BuddyProgress = {
  label: 'Sam', today: '2026-12-13', days_to_exam: 40, streak_days: 5,
  week: { minutes: 330, answered: 80, correct: 60, cards: 210, tasks_done: 7 },
  plan: [{ day: '2026-12-13', title: 'Read Kaplan Bio ch. 3', done: true }, { day: '2026-12-14', title: 'CARS passages', done: false }],
  daily_minutes: ['07', '08', '09', '10', '11', '12', '13'].map((d, i) => ({ day: `2026-12-${d}`, minutes: i * 10 })),
}

function page(load: (t: string) => Promise<BuddyProgress | null>, send?: (t: string, from: string, body: string) => Promise<'sent' | 'off' | 'limit' | 'invalid'>) {
  return render(<MemoryRouter initialEntries={[`/buddy/${TOKEN}`]}><Routes><Route path="/buddy/:token" element={<BuddyPage load={load} send={send} />} /></Routes></MemoryRouter>)
}

describe('study buddy page', () => {
  it('shows the numbers only', async () => {
    const asked: string[] = []
    page(async (t) => { asked.push(t); return progress })
    expect(await screen.findByText("Sam's MCAT week")).toBeInTheDocument()
    expect(asked).toEqual([TOKEN])
    expect(screen.getByText('5 days')).toBeInTheDocument()
    expect(screen.getByText('75% right')).toBeInTheDocument()
    expect(screen.getByText('Today')).toBeInTheDocument()
    expect(screen.getByText('Read Kaplan Bio ch. 3')).toHaveClass('line-through')
    expect(screen.getByText('CARS passages')).toBeInTheDocument()
    expect(screen.getByText('Days to the MCAT').parentElement?.nextElementSibling).toHaveTextContent('40')
  })

  it('has no nudge form unless messages are on', async () => {
    page(async () => progress)
    await screen.findByText("Sam's MCAT week")
    expect(screen.queryByLabelText('Your message')).not.toBeInTheDocument()
  })

  it('sends a nudge when messages are on', async () => {
    const sent: string[][] = []
    page(async () => ({ ...progress, messages_on: true }), async (t, from, body) => { sent.push([t, from, body]); return sent.length > 1 ? 'limit' : 'sent' })
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('Your name (optional)'), 'Alex')
    await user.type(screen.getByLabelText('Your message'), 'Go Sam!')
    await user.click(screen.getByRole('button', { name: /Send$/ }))
    expect(await screen.findByText(/Sent! Sam will see it/)).toBeInTheDocument()
    expect(sent).toEqual([[TOKEN, 'Alex', 'Go Sam!']])
    expect(screen.getByLabelText('Your message')).toHaveValue('')
    await user.click(screen.getByRole('button', { name: /Proud of you/ }))
    expect(await screen.findByText(/a lot of nudges/)).toBeInTheDocument()
  })

  it('says so when a link is off', async () => {
    page(async () => null)
    expect(await screen.findByText(/turned off or doesn't exist/)).toBeInTheDocument()
  })

  it('never asks the database about a malformed token', async () => {
    let called = false
    const sb = { rpc: async () => { called = true; return { data: null, error: null } } } as unknown as SupabaseClient
    expect(await readBuddyProgress(sb, 'nope')).toBeNull()
    expect(called).toBe(false)
  })
})

describe('buddy links in Settings', () => {
  it('makes a link, shows it, and turns it off', async () => {
    const links: BuddyLink[] = []
    class LinkRepo extends LocalRepository {
      override async listBuddyLinks() { return [...links] }
      override async createBuddyLink(label: string | null) {
        const l = { id: 'l1', user_id: 'u', token: TOKEN, label, allow_messages: false, created_at: '2026-12-13T10:00:00Z', revoked_at: null }
        links.unshift(l)
        return l
      }
      override async revokeBuddyLink(id: string) {
        const l = links.find((x) => x.id === id)!
        l.revoked_at = '2026-12-13T11:00:00Z'
        return l
      }
    }
    render(<MemoryRouter><AuthProvider><DataProvider repository={new LinkRepo()}><BuddyLinksCard local={false} /></DataProvider></AuthProvider></MemoryRouter>)
    const user = userEvent.setup()
    await user.type(screen.getByPlaceholderText(/first name/), 'Sam')
    await user.click(screen.getByRole('button', { name: 'Make a link' }))
    expect(await screen.findByText(`${window.location.origin}/buddy/${TOKEN}`)).toBeInTheDocument()
    expect(screen.getByText(/Shows “Sam”/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Turn off' }))
    expect(await screen.findByRole('button', { name: 'Make a link' })).toBeInTheDocument()
    await screen.findByText(/A private link/)
    expect(screen.queryByText(`${window.location.origin}/buddy/${TOKEN}`)).not.toBeInTheDocument()
  })

  it('turns nudges on per link and shows the inbox', async () => {
    const link: BuddyLink = { id: 'l1', user_id: 'u', token: TOKEN, label: null, allow_messages: false, created_at: '2026-12-13T10:00:00Z', revoked_at: null }
    const msgs: BuddyMessage[] = [{ id: 'm1', user_id: 'u', link_id: 'l1', from_name: 'Alex', body: 'You got this', created_at: '2026-12-14T09:00:00Z', read_at: null, pushed_at: null }]
    const toggled: boolean[] = []
    const read: string[][] = []
    class MsgRepo extends LocalRepository {
      override async listBuddyLinks() { return [{ ...link }] }
      override async setBuddyMessages(_id: string, on: boolean) { toggled.push(on); link.allow_messages = on; return { ...link } }
      override async listBuddyMessages() { return msgs.map((m) => ({ ...m })) }
      override async markBuddyMessagesRead(ids: string[]) { read.push(ids); for (const m of msgs) if (ids.includes(m.id)) m.read_at = '2026-12-14T10:00:00Z' }
      override async deleteBuddyMessage(id: string) { msgs.splice(msgs.findIndex((m) => m.id === id), 1) }
    }
    render(<MemoryRouter><AuthProvider><DataProvider repository={new MsgRepo()}><BuddyLinksCard local={false} /></DataProvider></AuthProvider></MemoryRouter>)
    const user = userEvent.setup()
    expect(await screen.findByText('You got this')).toBeInTheDocument()
    expect(screen.getByText(/^Alex ·/)).toBeInTheDocument()
    await waitFor(() => expect(read).toEqual([['m1']]))
    const box = screen.getByRole('checkbox', { name: /Let them send me nudges/ })
    expect(box).not.toBeChecked()
    await user.click(box)
    await waitFor(() => expect(screen.getByRole('checkbox', { name: /Let them send me nudges/ })).toBeChecked())
    expect(toggled).toEqual([true])
    await user.click(screen.getByRole('button', { name: 'Remove nudge' }))
    expect(await screen.findByText('No nudges yet.')).toBeInTheDocument()
  })
})
