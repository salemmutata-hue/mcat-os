import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BuddyLink, BuddyProgress } from '@/data/types'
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

function page(load: (t: string) => Promise<BuddyProgress | null>) {
  return render(<MemoryRouter initialEntries={[`/buddy/${TOKEN}`]}><Routes><Route path="/buddy/:token" element={<BuddyPage load={load} />} /></Routes></MemoryRouter>)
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
        const l = { id: 'l1', user_id: 'u', token: TOKEN, label, created_at: '2026-12-13T10:00:00Z', revoked_at: null }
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
})
