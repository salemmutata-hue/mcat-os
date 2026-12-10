import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { LookCard } from '@/features/settings/LookCard'
import { MonthView } from '@/features/planner/MonthView'
import { COLOR_CLASS, COLORS, firstEmoji, ICONS, lookOf, newer, resetPersonal, usePersonal, withLook, type Personal } from '@/lib/personalize'
import { LookPanel } from '@/components/personal/LookPicker'
import { ThemeProvider } from '@/theme/ThemeProvider'
import type { StudyTask } from '@/data/types'

beforeEach(() => { localStorage.clear(); resetPersonal() })

describe('personal looks', () => {
  it('offers 15 colors, many emoji, and keeps a typed emoji whole', () => {
    expect(COLORS).toHaveLength(15)
    expect(COLORS.every((c) => COLOR_CLASS[c])).toBe(true)
    expect(new Set(ICONS).size).toBe(ICONS.length)
    expect(ICONS.length).toBeGreaterThanOrEqual(70)
    expect(firstEmoji(' 👩‍⚕️ hi')).toBe('👩‍⚕️')
    expect(firstEmoji('')).toBe('')
  })

  it('picks a color and icon inline (notebook settings)', () => {
    function Shown() {
      const p = usePersonal()
      return <p data-testid="look">{JSON.stringify(lookOf(p, 'notebook', 'nb1'))}</p>
    }
    render(<ThemeProvider><AuthProvider><DataProvider repository={new LocalRepository()}><LookPanel kind="notebook" id="nb1" /><Shown /></DataProvider></AuthProvider></ThemeProvider>)
    fireEvent.click(screen.getByRole('button', { name: 'Coral' }))
    fireEvent.click(screen.getByRole('button', { name: 'Icon 🫀' }))
    expect(screen.getByTestId('look')).toHaveTextContent('{"color":"tint-7","icon":"🫀"}')
  })

  it('uses task-type defaults until you pick your own, and can go back', () => {
    const p0: Personal = { v: 1, at: 0, looks: {} }
    expect(lookOf(p0, 'taskType', 'flashcards')).toEqual({ color: 'tint-3', icon: '🃏' })
    const p1 = withLook(p0, 'taskType', 'flashcards', { icon: '🧠' }, 5)
    expect(lookOf(p1, 'taskType', 'flashcards')).toEqual({ color: 'tint-3', icon: '🧠' })
    expect(lookOf(withLook(p1, 'taskType', 'flashcards', null, 6), 'taskType', 'flashcards').icon).toBe('🃏')
    expect(lookOf(p1, 'deck', 'Bio')).toEqual({})
  })

  it('keeps the newer copy when syncing', () => {
    const mine: Personal = { v: 1, at: 10, looks: {} }
    expect(newer(mine, { v: 1, at: 20, looks: {} }).at).toBe(20)
    expect(newer(mine, { v: 1, at: 5, looks: {} })).toBe(mine)
    expect(newer(mine, 'junk')).toBe(mine)
  })

  it('picking an icon in Settings shows on the calendar chips', async () => {
    const repo = new LocalRepository()
    const task = { id: 't1', title: 'Amino acids', task_type: 'content_review', status: 'todo', scheduled_date: '2026-12-10', estimated_minutes: 30 } as StudyTask
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <LookCard />
              <MonthView month="2026-12-01" today="2026-12-10" tasks={[task]} onPick={() => undefined} />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(screen.getByText('Amino acids')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Color and icon for Content review' }))
    fireEvent.click(screen.getByRole('button', { name: 'Icon 🧬' }))
    expect(screen.getAllByText('🧬').length).toBeGreaterThanOrEqual(2)
    expect(JSON.parse(localStorage.getItem('mcat-os:personal')!).looks.taskType.content_review.icon).toBe('🧬')
  })
})
