import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { CONTENT_CATEGORIES, sectionOfCategory } from '@/data/curriculum'
import type { Group } from '@/features/analytics/analysis'
import { areaInfo, layoutSection, leadsTo, PREREQS, rootCauses, shoreUp } from '@/features/knowledge-map/map'
import { orderAreas } from '@/features/planner/schedule'
import { KnowledgeMapPage } from '@/features/knowledge-map/KnowledgeMapPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

const g = (key: string, n: number, missed: number): Group => ({ key, label: key, n, missed, missRate: missed / n })

describe('Knowledge Map', () => {
  it('covers every AAMC area with known prerequisites and no cycles', () => {
    expect(Object.keys(PREREQS).sort()).toEqual(CONTENT_CATEGORIES.map((c) => c.code).sort())
    for (const ps of Object.values(PREREQS)) for (const p of ps) expect(PREREQS[p]).toBeDefined()
    for (const s of ['bb', 'cp', 'ps'] as const) {
      const { nodes } = layoutSection(s)
      const at = new Map(nodes.map((n) => [n.code, n]))
      for (const n of nodes) for (const p of PREREQS[n.code]) if (sectionOfCategory(p) === s) expect(at.get(p)!.col).toBeLessThan(n.col)
    }
    expect(leadsTo('1A')).toEqual(expect.arrayContaining(['1B', '1D', '2A']))
  })

  it('makes one road map where every area comes after all it builds on, in any section', () => {
    const all = CONTENT_CATEGORIES.map((c) => c.code)
    const order = orderAreas(all, 'roadmap')
    expect(order).toHaveLength(all.length)
    // No loops: every "builds on" link points to an earlier step, across sections too.
    for (const c of order) for (const p of PREREQS[c]) expect(order.indexOf(p)).toBeLessThan(order.indexOf(c))
    expect(order[0]).toBe('4E')
    expect(order.indexOf('5B')).toBeLessThan(order.indexOf('1A'))
    // Sections still mix once they can.
    expect(new Set(order.slice(0, 10).map(sectionOfCategory))).toEqual(new Set(['bb', 'cp', 'ps']))
    // Unpicked (e.g. already learned) groundwork doesn't hold an area back.
    expect(orderAreas(['1B', '1C'], 'roadmap')).toEqual(['1B', '1C'])
  })

  it('judges an area only with enough answers, and finds shaky groundwork under weak areas', () => {
    const topics = [{ category_codes: ['1A'], learned_at: '2026-12-01' }, { category_codes: ['1B'], learned_at: null }]
    expect(areaInfo('1A', [g('1A', 4, 4)], topics).status).toBe('learned')
    expect(areaInfo('1A', [g('1A', 10, 1)], topics).status).toBe('learned-strong')
    expect(areaInfo('1B', [g('1B', 10, 5)], topics).status).toBe('weak')
    expect(areaInfo('1B', [], topics).status).toBe('new')
    expect(areaInfo('1C', [g('1C', 2, 1)], topics).status).toBe('started')
    const groups = [g('1B', 10, 6), g('1A', 10, 5)]
    const info = new Map(CONTENT_CATEGORIES.map((c) => [c.code, areaInfo(c.code, groups, [])]))
    expect(shoreUp('1B', info)).toEqual(['1A'])
    expect(rootCauses(info).find((r) => r.area === '1B')?.first).toEqual(['1A'])
  })

  it('draws the map and opens an area', async () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={new LocalRepository()}>
            <MemoryRouter>
              <KnowledgeMapPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByRole('group', { name: 'Bio/Biochem map' })).toBeInTheDocument()
    expect(screen.getByText(/Not started · 31/)).toBeInTheDocument()
    expect(screen.getByText('Start here · step 1 of 31')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /^Step \d+: 1B .*Not started/ }))
    const panel = screen.getByRole('button', { name: 'Close' }).closest('div')!.parentElement!.parentElement!
    expect(within(panel).getByText('No answers in this area yet.', { exact: false })).toBeInTheDocument()
    const order = orderAreas(CONTENT_CATEGORIES.map((c) => c.code), 'roadmap')
    expect(within(panel).getByText(`Step ${order.indexOf('1B') + 1} of 31`)).toBeInTheDocument()
    expect(within(panel).getByRole('button', { name: `Step ${order.indexOf('1A') + 1} · 1A` })).toBeInTheDocument()
    // Next walks the road map.
    fireEvent.click(within(panel).getByRole('button', { name: /^Next: step/ }))
    expect(screen.getByText(`Step ${order.indexOf('1B') + 2} of 31`)).toBeInTheDocument()
    // One section's order.
    fireEvent.click(screen.getByRole('tab', { name: /Psych\/Soc/ }))
    expect(screen.getByText(/Your order within this section/)).toBeInTheDocument()
  })
})
