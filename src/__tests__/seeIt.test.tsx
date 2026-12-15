import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { isEmpty, seeItFor } from '@/features/seeit/seeIt'
import { SeeItPanel } from '@/features/seeit/SeeItPanel'
import { ThemeProvider } from '@/theme/ThemeProvider'

describe('see it, fix it', () => {
  it('finds the exact subtopic first, then the same category', () => {
    const s = seeItFor(['5D.8'])
    expect(s.confusions[0].id).toBe('sn1-sn2')
    expect(s.topics).toEqual([{ code: '5D.8', name: expect.any(String) }])
    expect(s.labs.every((m) => m.codes.includes('5D.8'))).toBe(true)
    expect(s.mnemonics.every((m) => m.category === '5D')).toBe(true)
  })

  it('matches category codes from questions to subtopic-coded material', () => {
    const s = seeItFor(['1A'])
    expect(s.labs.some((m) => m.codes.some((c) => c.startsWith('1A')))).toBe(true)
    expect(s.mnemonics[0].category).toBe('1A')
    expect(s.mnemonics[0].count).toBeGreaterThan(1)
    expect(s.topics).toEqual([])
  })

  it('is empty for no codes or unknown codes', () => {
    expect(isEmpty(seeItFor([]))).toBe(true)
    expect(isEmpty(seeItFor(['9Z']))).toBe(true)
  })

  it('shows colourful tiles that link to the material', async () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={new LocalRepository()}>
            <MemoryRouter>
              <SeeItPanel codes={['5D.8']} />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    const link = await screen.findByRole('link', { name: /SN1 vs SN2/ })
    expect(link).toHaveAttribute('href', '/confusions/sn1-sn2')
    expect(screen.getByRole('link', { name: /AAMC 5D\.8/ })).toHaveAttribute('href', '/content-map/5D.8')
  })
})
