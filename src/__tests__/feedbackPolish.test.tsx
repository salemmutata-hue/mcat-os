import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import type { NotebookItem, StudyTask } from '@/data/types'
import { TodayList, TODAY_SHOWN } from '@/features/dashboard/DashboardCards'
import { orderToday } from '@/features/dashboard/stats'
import { groupExchanges } from '@/features/notebooks/NotebookPage'

const task = (id: string, status: StudyTask['status']) => ({ id, title: `Task ${id}`, status, task_type: 'other', priority: 'medium', scheduled_date: '2026-12-10', estimated_minutes: 10, completed_at: null, notes: null, subject: null, category_code: null, topic_id: null, resource_id: null }) as unknown as StudyTask

describe("today's plan", () => {
  it('puts finished tasks at the bottom and shows a few open ones with show more', () => {
    const tasks = [task('1', 'done'), ...Array.from({ length: 7 }, (_, i) => task(`o${i}`, 'todo'))]
    expect(orderToday(tasks).finished.map((t) => t.id)).toEqual(['1'])
    render(<MemoryRouter><TodayList tasks={tasks} onUpdate={vi.fn()} /></MemoryRouter>)
    expect(screen.queryByText('Task o6')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: `Show ${7 - TODAY_SHOWN} more` }))
    expect(screen.getByText('Task o6')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Done today \(1\)/ })).toBeInTheDocument()
    expect(screen.getByText('Task 1')).toBeInTheDocument()
  })
})

describe('tutor history', () => {
  it('pairs questions with their answers', () => {
    const it = (id: string, kind: NotebookItem['kind']) => ({ id, kind }) as NotebookItem
    const g = groupExchanges([it('q1', 'question'), it('a1', 'answer'), it('q2', 'question'), it('a2', 'answer'), it('a3', 'answer')])
    expect(g.map((x) => [x.question?.id, x.answers.map((a) => a.id)])).toEqual([['q1', ['a1']], ['q2', ['a2', 'a3']]])
  })
})
