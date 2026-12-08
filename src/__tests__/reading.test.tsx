import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import aiFunction from '../../supabase/functions/ai/index.ts?raw'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { CONTENT_CATEGORIES, ALL_CATEGORY_CODES } from '@/data/curriculum'
import { LocalRepository } from '@/data/localRepository'
import { AiLimitError, cleanSections, RepositoryError, type Repository } from '@/data/repository'
import type { Resource, SectionText, TagResult } from '@/data/types'
import { BUSY_FAILED, canRead, readAndTag } from '@/features/reading/readResource'
import { ReadPanel } from '@/features/reading/ReadPanel'
import { batches, estimateTokens, sampleText, splitIntoSections, MAX_SECTION_PAGES } from '@/features/reading/sections'
import { WhereToRead } from '@/features/reading/WhereToRead'
import { estimateCost } from '@/features/settings/aiCost'
import { DriveError } from '@/lib/googleDrive'
import { cleanPageText } from '@/lib/pdfText'
import { ThemeProvider } from '@/theme/ThemeProvider'

function wrap(ui: React.ReactNode, repository?: Repository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repository}>
          <MemoryRouter>{ui}</MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('sections', () => {
  it('splits at chapter starts and caps section length', () => {
    const pages = ['Contents', '', 'Chapter 1 Amino Acids\nAmino acids are…', 'more', 'Chapter 2 Enzymes\nEnzymes…', ...Array(30).fill('enzyme text')]
    const s = splitIntoSections(pages)
    expect(s[0]).toMatchObject({ start_page: 1, end_page: 1 })
    expect(s[1]).toMatchObject({ start_page: 3, end_page: 4 })
    expect(s[2]).toMatchObject({ start_page: 5, end_page: 5 + MAX_SECTION_PAGES - 1 })
    expect(s.every((x) => x.end_page - x.start_page < MAX_SECTION_PAGES)).toBe(true)
    expect(s.at(-1)!.end_page).toBe(pages.length)
  })

  it('samples text within budget and batches', () => {
    expect(sampleText(['', 'a'.repeat(5000), 'b'.repeat(5000)]).length).toBeLessThanOrEqual(3000)
    expect(sampleText(['', ' '])).toBe('')
    expect(batches([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]])
    expect(estimateTokens([{ start_page: 1, end_page: 1, text: 'x'.repeat(4000) }])).toBe(1000 + 60 + 900)
  })

  it('cleans page text', () => {
    expect(cleanPageText('  a \t b \n\n\n\n c\u0001 ')).toBe('a b\n\nc')
  })

  it('keeps only known category codes', () => {
    expect(cleanSections([{ start_page: 1, end_page: 3, heading: '  Enzymes ', category_codes: ['1A', 'ZZ', '1A', '5E'] }, { start_page: 4, end_page: 2, heading: null, category_codes: [] }], ALL_CATEGORY_CODES)).toEqual([
      { start_page: 1, end_page: 3, heading: 'Enzymes', category_codes: ['1A', '5E'] },
    ])
  })

  it('keeps the edge function category list identical to the curriculum', () => {
    const categoryBlock = aiFunction.slice(aiFunction.indexOf('const CATEGORIES'), aiFunction.indexOf('const CODES'))
    const fnCodes = [...categoryBlock.matchAll(/\['(\w+)', '([^']+)'\]/g)].map((m) => [m[1], m[2]])
    expect(fnCodes).toEqual(CONTENT_CATEGORIES.map((c) => [c.code, c.title]))
    expect(aiFunction).not.toMatch(/AIza[0-9A-Za-z_-]{20,}/) // no key in the code
  })

  it('estimates cost from logged tokens', () => {
    expect(estimateCost([{ model: 'gemini-2.5-flash-lite', input_tokens: 1_000_000, output_tokens: 1_000_000 }])).toBeCloseTo(0.5)
    expect(estimateCost([{ model: 'unknown-model', input_tokens: 1, output_tokens: 1 }])).toBeNull()
  })
})

/** Local repository plus the server-only pieces, faked. */
class FakeRepo extends LocalRepository {
  pages: Record<string, string[]> = {}
  calls: SectionText[][] = []
  failTag: string | null = null
  constructor() {
    super()
    ;(this as { kind: string }).kind = 'supabase'
  }
  override async savePages(id: string, pages: string[]) {
    this.pages[id] = pages
  }
  limits: AiLimitError[] = []
  override async listPages(id: string) {
    return this.pages[id] ?? []
  }
  override async tagSections(sections: SectionText[]): Promise<TagResult> {
    if (this.failTag) throw new RepositoryError(this.failTag)
    const limit = this.limits.shift()
    if (limit) throw limit
    this.calls.push(sections)
    return { model: 'gemini-2.5-flash-lite', sections: sections.map((_, i) => ({ index: i, heading: `Part ${i + 1}`, codes: i === 0 ? ['1A', 'BAD'] : ['5E'] })) }
  }
  override async downloadUpload(): Promise<ArrayBuffer> {
    return new ArrayBuffer(8)
  }
}

async function drivePdf(repo: Repository, title = 'Kaplan Biochem.pdf'): Promise<Resource> {
  await repo.importResources([{ title, url: 'https://drive.google.com/file/d/f1/view', source: 'google_drive', external_id: `id-${title}`, mime_type: 'application/pdf' }])
  return (await repo.listResources()).find((r) => r.title === title)!
}

describe('read and tag', () => {
  it('knows which resources it can read', () => {
    const base = { source: 'google_drive', external_id: 'x', mime_type: 'application/pdf', title: 'a', url: null, storage_path: null } as Resource
    expect(canRead(base)).toBe(true)
    expect(canRead({ ...base, mime_type: 'application/vnd.google-apps.document' })).toBe(false)
    expect(canRead({ ...base, source: 'manual', external_id: null, url: 'https://x.org/a.pdf' })).toBe(false)
    expect(canRead({ ...base, source: 'upload', external_id: null, storage_path: 'u/1/a.pdf' })).toBe(true)
  })

  it('reads, tags and saves sections with real page ranges', async () => {
    const repo = new FakeRepo()
    const r = await drivePdf(repo)
    const pages = ['Chapter 1 Amino acids', 'more', 'Chapter 2 Kinetics', 'rates']
    const out = await readAndTag(r, { repo, getDriveToken: async () => 'tok', download: async () => new ArrayBuffer(1), extract: async () => ({ pages, textPages: 4 }) })
    expect(out).toEqual({ status: 'tagged', pages: 4, sections: 2 })
    expect(repo.pages[r.id]).toEqual(pages)
    const sections = await repo.listSections({ resourceId: r.id })
    expect(sections.map((s) => [s.start_page, s.end_page, s.heading, s.category_codes])).toEqual([
      [1, 2, 'Part 1', ['1A']],
      [3, 4, 'Part 2', ['5E']],
    ])
    expect((await repo.listSections({ codes: ['5E'] })).length).toBe(1)
    expect((await repo.listResources())[0]).toMatchObject({ text_status: 'tagged', page_count: 4 })
  })

  it('marks scanned PDFs honestly and records failures', async () => {
    const repo = new FakeRepo()
    const scanned = await drivePdf(repo, 'Scan.pdf')
    expect(await readAndTag(scanned, { repo, getDriveToken: async () => 't', download: async () => new ArrayBuffer(1), extract: async () => ({ pages: ['', ''], textPages: 0 }) })).toEqual({ status: 'no_text', pages: 2 })
    repo.failTag = 'Your Gemini prepaid balance is used up.'
    const book = await drivePdf(repo, 'Book.pdf')
    const out = await readAndTag(book, { repo, getDriveToken: async () => 't', download: async () => new ArrayBuffer(1), extract: async () => ({ pages: ['text'], textPages: 1 }) })
    expect(out).toEqual({ status: 'failed', error: 'Your Gemini prepaid balance is used up.' })
    const saved = await repo.listResources()
    expect(saved.find((x) => x.title === 'Scan.pdf')!.text_status).toBe('no_text')
    expect(saved.find((x) => x.title === 'Book.pdf')).toMatchObject({ text_status: 'failed', text_error: 'Your Gemini prepaid balance is used up.' })
  })

  it('waits and retries when the per-minute AI limit is hit', async () => {
    const repo = new FakeRepo()
    const r = await drivePdf(repo)
    repo.limits = [new AiLimitError('busy', 'minute', 12), new AiLimitError('busy', 'minute', null)]
    const waits: number[] = []
    const steps: string[] = []
    const out = await readAndTag(r, { repo, getDriveToken: async () => 't', download: async () => new ArrayBuffer(1), extract: async () => ({ pages: ['a'], textPages: 1 }), sleep: async (ms) => void waits.push(ms) }, (l) => steps.push(l))
    expect(out.status).toBe('tagged')
    expect(waits).toEqual([12_000, 40_000])
    expect(steps).toContain('AI limit for this minute reached; waiting 12 s…')
  })

  it('retries when Gemini is busy, then fails only that file', async () => {
    const repo = new FakeRepo()
    const r = await drivePdf(repo)
    const deps = { repo, getDriveToken: async () => 't', download: async () => new ArrayBuffer(1), extract: async () => ({ pages: ['a'], textPages: 1 }), sleep: async () => {} }
    repo.limits = [new AiLimitError('busy', 'busy', 20)]
    expect((await readAndTag(r, deps)).status).toBe('tagged')
    repo.limits = Array.from({ length: 5 }, () => new AiLimitError('busy', 'busy', 20))
    const again = (await repo.listResources())[0]
    expect(await readAndTag(again, deps)).toEqual({ status: 'failed', error: BUSY_FAILED })
  })

  it('pauses on the daily limit and resumes later without downloading again', async () => {
    const repo = new FakeRepo()
    const r = await drivePdf(repo)
    repo.limits = [new AiLimitError("Today's free Gemini limit is used up.", 'day')]
    let downloads = 0
    const deps = { repo, getDriveToken: async () => 't', download: async () => (downloads++, new ArrayBuffer(1)), extract: async () => ({ pages: ['Chapter 1 Cells', 'x'], textPages: 2 }) }
    expect(await readAndTag(r, deps)).toEqual({ status: 'paused', pages: 2, error: "Today's free Gemini limit is used up." })
    const saved = (await repo.listResources())[0]
    expect(saved).toMatchObject({ text_status: 'read', page_count: 2 })
    expect(await readAndTag(saved, deps)).toEqual({ status: 'tagged', pages: 2, sections: 1 })
    expect(downloads).toBe(1)
  })

  it('pauses for a Sign in to Google click when the browser blocks the Google window', async () => {
    const repo = new FakeRepo()
    const r = await drivePdf(repo)
    let calls = 0
    const requestToken = async () => {
      calls++
      if (calls === 1) throw new DriveError('blocked', undefined, 'popup_blocked')
      return 'tok'
    }
    const tokens: string[] = []
    wrap(
      <ReadPanel
        resources={[r]}
        onDone={() => {}}
        onClose={() => {}}
        requestToken={requestToken}
        deps={{ download: async (t) => (tokens.push(t), new ArrayBuffer(1)), extract: async () => ({ pages: ['Chapter 1 Cells'], textPages: 1 }) }}
      />,
      repo,
    )
    fireEvent.click(screen.getByRole('button', { name: /Read & tag 1 file/ }))
    expect(await screen.findByText('Sign in to Google to continue')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Sign in to Google' }))
    expect(await screen.findByText('1 pages · 1 sections')).toBeInTheDocument()
    expect(tokens).toEqual(['tok'])
    expect(screen.queryByText('Sign in to Google to continue')).not.toBeInTheDocument()
  })

  it('explains that reading needs the synced version in local mode', async () => {
    wrap(<ReadPanel resources={[]} onDone={() => {}} onClose={() => {}} />)
    expect(await screen.findByText('Reading needs the synced version')).toBeInTheDocument()
  })

  it('shows where to read for a topic, with page ranges', async () => {
    const repo = new LocalRepository()
    await repo.createResource({ title: 'Kaplan Biochem', url: 'https://x.org/a' })
    const r = (await repo.listResources())[0]
    await repo.saveSections(r.id, [
      { start_page: 10, end_page: 22, heading: 'Enzymes', category_codes: ['1A', '5E'] },
      { start_page: 23, end_page: 30, heading: 'Lipids', category_codes: ['5D'] },
    ])
    wrap(<WhereToRead codes={['5E']} />, repo)
    expect(await screen.findByText('Kaplan Biochem')).toBeInTheDocument()
    expect(screen.getByText('p. 10–22')).toBeInTheDocument()
    expect(screen.queryByText('Lipids')).not.toBeInTheDocument()
  })
})
