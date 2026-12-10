import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { aiChoice, aiChoiceFor, getTaskPicks, setAiProvider, setClaudeModel, setTaskPick, taskOf } from '@/lib/aiProvider'
import { AiPerTaskCard } from '@/features/settings/AiPerTaskCard'

beforeEach(() => localStorage.clear())

describe('AI per task', () => {
  it('uses the main choice unless a task has its own', () => {
    expect(aiChoice()).toEqual({ provider: 'gemini' })
    setAiProvider('claude')
    setClaudeModel('claude-opus-5-5')
    expect(aiChoiceFor('teach')).toEqual({ provider: 'claude', claude_model: 'claude-opus-5-5' })
    setTaskPick('reading', { provider: 'claude', claude_model: 'claude-haiku-5-5' })
    expect(aiChoiceFor('tag_sections')).toEqual({ provider: 'claude', claude_model: 'claude-haiku-5-5' })
    expect(aiChoiceFor('extract_questions')).toEqual({ provider: 'claude', claude_model: 'claude-haiku-5-5' })
    expect(aiChoiceFor('teach')).toEqual({ provider: 'claude', claude_model: 'claude-opus-5-5' })
    expect(aiChoiceFor('ping')).toEqual({ provider: 'claude', claude_model: 'claude-opus-5-5' })
    setTaskPick('reading', null)
    expect(getTaskPicks()).toEqual({})
    expect(taskOf('generate_cars')).toBe('writing')
    expect(taskOf('nope')).toBeNull()
  })

  it('ignores broken saved values', () => {
    localStorage.setItem('mcat-os:ai-per-task', JSON.stringify({ teaching: { provider: 'skynet' }, quick: { provider: 'claude', claude_model: 'claude-9' } }))
    expect(getTaskPicks()).toEqual({ quick: { provider: 'claude', claude_model: 'claude-sonnet-5-5' } })
    localStorage.setItem('mcat-os:ai-per-task', '{oops')
    expect(getTaskPicks()).toEqual({})
  })

  it('saves a pick from Settings', () => {
    render(<AiPerTaskCard />)
    fireEvent.change(screen.getByLabelText(/Teaching & tutor/), { target: { value: 'claude:claude-opus-5-5' } })
    fireEvent.change(screen.getByLabelText(/Reading & sorting books/), { target: { value: 'gemini' } })
    expect(getTaskPicks()).toEqual({ teaching: { provider: 'claude', claude_model: 'claude-opus-5-5' }, reading: { provider: 'gemini' } })
    fireEvent.change(screen.getByLabelText(/Reading & sorting books/), { target: { value: '' } })
    expect(getTaskPicks()).toEqual({ teaching: { provider: 'claude', claude_model: 'claude-opus-5-5' } })
  })
})
