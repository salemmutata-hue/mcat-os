import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Activity, Citation, StudyGuide } from '@/data/types'
import { Games, shuffled } from '@/features/notebooks/Games'
import { buildWav, chunkLines, estimateRecording, lineMarks } from '@/features/notebooks/lessonAudio'
import { branchIndex } from '@/features/notebooks/mindMapLayout'
import { StudyGuideView } from '@/features/notebooks/StudyGuideView'

const cites: Citation[] = [{ n: 1, resource_id: 'r', page: 112 }]
const noop = () => {}
/** Reverses lists (a shuffle that is never the original order). */
const reverse = () => 0

describe('lesson recordings', () => {
  it('splits lines into parts, times them and estimates the price', () => {
    const lines = Array.from({ length: 20 }, (_, i) => ({ text: i === 0 ? 'x'.repeat(4990) : 'Hello there.' }))
    expect(chunkLines(lines).map((c) => c.length)).toEqual([1, 14, 5])
    expect(lineMarks([{ text: 'aa' }, { text: 'aa' }, { text: 'b' }], [[0, 1], [2]], [4, 3])).toEqual([0, 2, 4])
    const est = estimateRecording(Array.from({ length: 40 }, () => ({ text: 'x'.repeat(150) })))
    expect(est.minutes).toBe(7)
    expect(est.cents).toBeGreaterThanOrEqual(8)
    expect(est.cents).toBeLessThanOrEqual(12)
  })

  it('writes a valid WAV header', async () => {
    const wav = buildWav([new Uint8Array([1, 2, 3, 4]), new Uint8Array([5, 6])], 16000)
    const bytes = new Uint8Array(await wav.arrayBuffer())
    const v = new DataView(bytes.buffer)
    expect(String.fromCharCode(...bytes.slice(0, 4))).toBe('RIFF')
    expect(v.getUint32(24, true)).toBe(16000)
    expect(v.getUint32(40, true)).toBe(6)
    expect(bytes.length).toBe(50)
  })
})

describe('visual study guide', () => {
  const guide: StudyGuide = {
    ideas: [{ emoji: '⚡', heading: 'Enzymes speed reactions', text: 'They lower activation energy.', sources: [1] }],
    terms: [{ term: 'Km', definition: 'Substrate concentration at half Vmax.', sources: [1] }],
    processes: [{ name: 'Catalysis', steps: ['Bind', 'Convert', 'Release'], sources: [] }],
    quiz: [{ question: 'What does a competitive inhibitor raise?', answer: 'The apparent Km', explanation: 'It competes with substrate for the active site.', sources: [1] }],
  }

  it('shows cards, flips terms and hides answers until asked', () => {
    render(<StudyGuideView guide={guide} citations={cites} onCite={noop} />)
    expect(screen.getByText('Enzymes speed reactions')).toBeInTheDocument()
    expect(screen.queryByText('Substrate concentration at half Vmax.')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Km, tap to see the definition' }))
    expect(screen.getByText('Substrate concentration at half Vmax.')).toBeInTheDocument()
    expect(screen.getByText('Release')).toBeInTheDocument()

    expect(screen.queryByText('The apparent Km')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: /Show answer/ }))
    expect(screen.getByText('The apparent Km')).toBeInTheDocument()
    expect(screen.getByText('It competes with substrate for the active site.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Yes/ }))
    expect(screen.getByRole('status')).toHaveTextContent('1 of 1 right')
  })
})

describe('games', () => {
  const activity: Activity = {
    match: [
      { left: 'Km', right: 'Half-max substrate', sources: [1] },
      { left: 'Vmax', right: 'Top speed', sources: [] },
      { left: 'Kcat', right: 'Turnover number', sources: [] },
    ],
    order: { name: 'Catalysis', steps: ['Bind', 'Convert', 'Release'], sources: [] },
    sort: [
      { name: 'Inhibitors', items: ['Competitive', 'Noncompetitive'], sources: [] },
      { name: 'Activators', items: ['Cofactor', 'Allosteric activator'], sources: [] },
    ],
  }

  it('shuffles away from the original order', () => {
    expect(shuffled([1, 2, 3], reverse)).not.toEqual([1, 2, 3])
    expect(shuffled([1], reverse)).toEqual([1])
  })

  it('plays match: a wrong pick counts a miss, all right wins', () => {
    render(<Games activity={activity} citations={cites} onCite={noop} random={reverse} />)
    fireEvent.click(screen.getByRole('button', { name: 'Km' }))
    fireEvent.click(screen.getByRole('button', { name: 'Top speed' }))
    expect(screen.getByText(/0 of 3 matched · 1 miss/)).toBeInTheDocument()
    for (const [l, r] of [['Km', 'Half-max substrate'], ['Vmax', 'Top speed'], ['Kcat', 'Turnover number']]) {
      fireEvent.click(screen.getByRole('button', { name: l }))
      fireEvent.click(screen.getByRole('button', { name: r }))
    }
    expect(screen.getByRole('status')).toHaveTextContent('All matched with 1 miss.')
  })

  it('plays put-in-order and sort', () => {
    render(<Games activity={activity} citations={cites} onCite={noop} random={reverse} />)
    fireEvent.click(screen.getByRole('tab', { name: /Put in order/ }))
    const pool = () => within(screen.getByLabelText('Steps to place'))
    fireEvent.click(pool().getByRole('button', { name: 'Convert' }))
    fireEvent.click(pool().getByRole('button', { name: 'Bind' }))
    fireEvent.click(pool().getByRole('button', { name: 'Release' }))
    fireEvent.click(screen.getByRole('button', { name: /Check/ }))
    expect(screen.getByRole('status')).toHaveTextContent('1 of 3 in the right place.')
    fireEvent.click(screen.getByRole('button', { name: /Keep the right ones/ }))
    for (const step of ['Bind', 'Convert', 'Release']) fireEvent.click(pool().getByRole('button', { name: step }))
    fireEvent.click(screen.getByRole('button', { name: /Check/ }))
    expect(screen.getByRole('status')).toHaveTextContent('Every step in the right order!')

    fireEvent.click(screen.getByRole('tab', { name: /Sort/ }))
    for (const [item, group] of [['Competitive', 'Inhibitors'], ['Noncompetitive', 'Inhibitors'], ['Cofactor', 'Activators'], ['Allosteric activator', 'Inhibitors']]) {
      act(() => { fireEvent.click(within(screen.getByLabelText('Items to sort')).getByRole('button', { name: item })) })
      fireEvent.click(screen.getByRole('button', { name: `Put in ${group}` }))
    }
    fireEvent.click(screen.getByRole('button', { name: /Check/ }))
    expect(screen.getByRole('status')).toHaveTextContent('3 of 4 in the right group.')
  })
})

describe('mind map colours', () => {
  it('gives each main branch its own colour index', () => {
    const idx = branchIndex([
      { id: 0, parent: -1, label: 'Root', sources: [] },
      { id: 1, parent: 0, label: 'A', sources: [] },
      { id: 2, parent: 0, label: 'B', sources: [] },
      { id: 3, parent: 1, label: 'A1', sources: [] },
    ])
    expect([...idx.entries()]).toEqual([[0, -1], [1, 0], [3, 0], [2, 1]])
  })
})
