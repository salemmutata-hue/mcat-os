import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mathToText, splitMath, texToText } from '@/lib/math'
import { Markdown } from '@/features/notebooks/Markdown'
import { MathText } from '@/features/notebooks/MathText'

describe('math in AI text', () => {
  it('finds inline and display formulas, but not prices', () => {
    expect(splitMath('Use $\\Delta G = \\Delta H - T\\Delta S$ here.')).toEqual([
      { kind: 'text', text: 'Use ' },
      { kind: 'math', tex: '\\Delta G = \\Delta H - T\\Delta S', display: false },
      { kind: 'text', text: ' here.' },
    ])
    expect(splitMath('$$K_{eq} = e^{-\\Delta G^\\circ/RT}$$')[0]).toMatchObject({ kind: 'math', display: true })
    expect(splitMath('\\(x^2\\) and \\[y\\]').filter((p) => p.kind === 'math')).toHaveLength(2)
    expect(splitMath('It costs $5 and $6 now.')).toEqual([{ kind: 'text', text: 'It costs $5 and $6 now.' }])
  })

  it('turns formulas into readable text for boxes and voices', () => {
    expect(texToText('\\Delta G^\\circ')).toBe('ΔG°')
    expect(texToText('\\text{NAD}^+')).toBe('NAD⁺')
    expect(texToText('H_2O')).toBe('H₂O')
    expect(texToText('\\Delta G^\\circ = -RT \\ln K')).toBe('ΔG° = -RT ln K')
    expect(mathToText('A negative $\\Delta G$ is spontaneous.')).toBe('A negative ΔG is spontaneous.')
  })

  it('typesets formulas in answers without treating _ or * inside them as Markdown', () => {
    const { container } = render(<Markdown text={'**Free energy**: $\\Delta G^\\circ = -RT \\ln K_{eq}$ and *more*.'} />)
    expect(container.querySelectorAll('.katex')).toHaveLength(1)
    expect(container.querySelector('strong')).toHaveTextContent('Free energy')
    expect(container.querySelector('em')).toHaveTextContent('more')
    expect(container.textContent).not.toContain('$')
    const plain = render(<MathText text={'Reduces $\\text{NAD}^+$ to NADH'} />)
    expect(plain.container.querySelector('.katex')).not.toBeNull()
  })

  it('never lets formula text inject markup', () => {
    const { container } = render(<Markdown text={'$\\href{javascript:alert(1)}{x}$ and $<img src=x onerror=alert(1)>$'} />)
    expect(container.querySelector('a')).toBeNull()
    expect(container.querySelector('img')).toBeNull()
  })
})
