import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Citation, Lesson } from '@/data/types'
import { LessonView } from '@/features/notebooks/LessonView'

const CITES: Citation[] = [{ n: 1, resource_id: 'r1', page: 364 }]

const LESSON: Lesson = {
  hook: { emoji: '⚡', text: 'Free energy tells you which reactions run on their own.' },
  steps: [
    {
      emoji: '🔥',
      heading: 'Glycolysis in order',
      text: 'Glucose is split into **two pyruvate** [1].',
      sources: [1],
      visual: { type: 'flow', title: 'From glucose to pyruvate', items: [{ label: 'Glucose', detail: 'Six carbons.' }, { label: 'Fructose-1,6-bisphosphate', detail: 'Split in two.' }, { label: 'Pyruvate', detail: 'Three carbons.' }] },
      check: { question: 'What does PFK-1 make?', choices: ['Glucose', 'Fructose-1,6-bisphosphate', 'Pyruvate', 'Lactate'], answer: 1, explanation: 'PFK-1 adds the second phosphate.' },
    },
    {
      emoji: '🧮',
      heading: 'Gibbs free energy',
      text: 'A negative $\\Delta G$ means spontaneous [1].',
      sources: [1],
      visual: { type: 'formula', title: 'Standard free energy', tex: '\\Delta G^\\circ = -RT \\ln K', parts: [{ symbol: 'K', meaning: 'the equilibrium constant' }] },
      check: null,
    },
    {
      emoji: '🔄',
      heading: 'The citric acid cycle',
      text: 'It turns round and round.',
      sources: [],
      visual: { type: 'cycle', title: 'The cycle', items: [{ label: 'Citrate', detail: '' }, { label: 'Succinate', detail: '' }, { label: 'Oxaloacetate', detail: 'Starts it again.' }] },
      check: null,
    },
  ],
  summary: ['Glycolysis makes 2 ATP net.', 'Negative $\\Delta G$ is spontaneous.'],
  quiz: [{ question: 'Where does glycolysis happen?', answer: 'The cytosol', explanation: 'Not the mitochondria.', sources: [1] }],
}

describe('interactive lessons', () => {
  it('steps through pictures and checks, then shows takeaways and a score', () => {
    const { container } = render(<LessonView lesson={LESSON} citations={CITES} onCite={() => {}} />)
    expect(screen.getByText(/which reactions run on their own/)).toBeInTheDocument()
    const step1 = screen.getByRole('region', { name: 'Step 1 of 3: Glycolysis in order' })
    expect(within(step1).getByText('two pyruvate').tagName).toBe('STRONG')
    expect(within(step1).getByRole('button', { name: 'Source 1, page 364' })).toBeInTheDocument()

    // Tap a box in the flow to see what it means.
    fireEvent.click(within(step1).getByRole('button', { name: 'Pyruvate' }))
    expect(within(step1).getByRole('status')).toHaveTextContent('Pyruvate: Three carbons.')

    // A wrong pick shows the right answer and why; the pick can't be changed.
    fireEvent.click(within(step1).getByRole('button', { name: /^A\s*Glucose/ }))
    expect(within(step1).getByText(/Not quite: it's B/)).toBeInTheDocument()
    expect(within(step1).getByText('PFK-1 adds the second phosphate.')).toBeInTheDocument()
    expect(within(step1).getByRole('button', { name: /^C\s*Pyruvate/ })).toBeDisabled()

    fireEvent.click(screen.getByRole('button', { name: /Next step/ }))
    const step2 = screen.getByRole('region', { name: 'Step 2 of 3: Gibbs free energy' })
    expect(step2.querySelectorAll('.katex').length).toBeGreaterThanOrEqual(3)
    expect(container.textContent).not.toContain('$')

    fireEvent.click(screen.getByRole('button', { name: /Next step/ }))
    expect(screen.getByRole('list', { name: 'The cycle' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Finish/ }))
    const end = screen.getByRole('region', { name: 'Key takeaways' })
    expect(within(end).getByText('Glycolysis makes 2 ATP net.')).toBeInTheDocument()
    expect(within(end).getByText('You got 0 of 1 step checks right first time.')).toBeInTheDocument()
    expect(within(end).getByRole('region', { name: 'Test yourself' })).toBeInTheDocument()

    // The dots jump between steps.
    fireEvent.click(screen.getByRole('button', { name: 'Step 2: Gibbs free energy' }))
    expect(screen.getByRole('region', { name: 'Step 2 of 3: Gibbs free energy' })).toBeInTheDocument()
  })
})
