import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import aiFunction from '../../supabase/functions/ai/index.ts?raw'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Repository } from '@/data/repository'
import type { Notebook, PageRange, Resource, TeachRequest, TeachResult } from '@/data/types'
import { validateNotebook, validateNotebookSource } from '@/data/validation'
import { Markdown } from '@/features/notebooks/Markdown'
import { NotebookPage } from '@/features/notebooks/NotebookPage'
import { NotebooksPage } from '@/features/notebooks/NotebooksPage'
import { askNotebook, cleanCitations, gatherSources, notebookRanges } from '@/features/notebooks/sources'
import { initialCollapsed, layoutMindMap, wrapLabel } from '@/features/notebooks/mindMapLayout'
import { missingSubjectNotebooks, NOTEBOOK_SUBJECTS, outlineSubtopics } from '@/features/notebooks/subjects'
import { ThemeProvider } from '@/theme/ThemeProvider'

const PAGES: Record<number, string> = {
  1: 'Enzymes lower the activation energy of a reaction.',
  2: 'Competitive inhibitors raise the apparent Km; Vmax is unchanged.',
  3: 'Noncompetitive inhibitors lower Vmax; Km is unchanged.',
}

/** Local repository with the server-only search and AI faked. */
class FakeRepo extends LocalRepository {
  teachRequests: TeachRequest[] = []
  searches: { ranges: PageRange[]; query: string }[] = []
  constructor() {
    super()
    ;(this as { kind: string }).kind = 'supabase'
  }
  spoken: string[][] = []
  saved: Blob[] = []
  override async speakLines(lines: { speaker: 'A' | 'B'; text: string }[]) {
    this.spoken.push(lines.map((l) => l.text))
    // 0.5 s of silence per line at 16 kHz (16-bit).
    return { model: 'gemini-3.8-flash-tts', audio: btoa('\0'.repeat(16000 * lines.length)), sample_rate: 16000, seconds: lines.length / 2 }
  }
  override async saveLessonAudio(_nb: string, itemId: string, wav: Blob) {
    this.saved.push(wav)
    return `storage:u/audio/${itemId}.wav`
  }
  override async getPageRange(_id: string, start: number, end: number) {
    return Array.from({ length: end - start + 1 }, (_, i) => start + i).filter((p) => PAGES[p]).map((page) => ({ page, text: PAGES[page] }))
  }
  override async searchPages(ranges: PageRange[], query: string) {
    this.searches.push({ ranges, query })
    const words = query.toLowerCase().match(/\w+/g) ?? []
    return ranges.flatMap((r) =>
      Object.entries(PAGES)
        .map(([p, text]) => ({ resource_id: r.resource_id, page: Number(p), text, rank: words.filter((w) => w.length > 3 && text.toLowerCase().includes(w)).length }))
        .filter((h) => h.page >= r.start && h.page <= r.end && h.rank > 0),
    ).sort((a, b) => b.rank - a.rank)
  }
  override async teach(request: TeachRequest): Promise<TeachResult> {
    this.teachRequests.push(request)
    const n = request.sources.find((s) => s.text.includes('Competitive'))?.n ?? 1
    if (request.mode === 'audio_script') {
      return {
        model: 'gemini-3.5-flash-lite',
        title: 'Inhibitors, out loud',
        body: `**Sam:** Competitive inhibitors raise Km. [${n}]\n\n**Riley:** And Vmax?`,
        cited: [n],
        not_covered: '',
        lines: [
          { speaker: 'A', text: 'Competitive inhibitors raise Km.', sources: [n] },
          { speaker: 'B', text: 'And Vmax?', sources: [] },
          { speaker: 'A', text: 'It stays the same.', sources: [n] },
        ],
      }
    }
    if (request.mode === 'mind_map' && request.prompt.startsWith('Competitive:')) {
      return {
        model: 'gemini-3.5-flash-lite',
        title: 'Competitive inhibition up close',
        body: `## Competitive\n- Same active site [${n}]`,
        cited: [n],
        not_covered: '',
        nodes: [
          { id: 0, parent: -1, label: 'Competitive', sources: [] },
          { id: 1, parent: 0, label: 'Same active site', sources: [n] },
          { id: 2, parent: 0, label: 'Overcome by more substrate', sources: [n] },
        ],
      }
    }
    if (request.mode === 'mind_map') {
      return {
        model: 'gemini-3.5-flash-lite',
        ...(request.fill_gaps ? { filled: true } : {}),
        title: 'Enzyme inhibition map',
        body: `## Inhibition\n- Competitive [${n}]\n  - Km rises [${n}]\n- Noncompetitive`,
        cited: [n],
        not_covered: '',
        nodes: [
          { id: 0, parent: -1, label: 'Inhibition', sources: [] },
          { id: 1, parent: 0, label: 'Competitive', sources: [n] },
          { id: 2, parent: 1, label: 'Km rises', sources: [n] },
          { id: 3, parent: 0, label: 'Noncompetitive', sources: [] },
        ],
      }
    }
    return {
      model: 'gemini-3.5-flash-lite',
      title: 'Enzyme inhibition',
      ...(request.fill_gaps ? { filled: true } : {}),
      body: `## Competitive inhibition\n- A competitive inhibitor raises the apparent **Km** [${n}].\n- Vmax stays the same [${n}, 99].${request.fill_gaps ? '\n\n## Beyond your sources\n- Uncompetitive inhibitors lower both Km and Vmax.' : ''}`,
      cited: [n],
      not_covered: 'Uncompetitive inhibition.',
    }
  }
}

async function readBook(repo: Repository, title: string, codes = ['1A'], kind: Resource['kind'] = 'textbook') {
  const r = await repo.createResource({ title, kind, url: `https://example.org/${encodeURIComponent(title)}` })
  await repo.saveSections(r.id, [{ start_page: 1, end_page: 3, heading: 'Ch. 1 Enzymes', category_codes: codes, tagged_by: 'ai', model: 'm' }])
  return repo.updateResource(r.id, { text_status: 'tagged', page_count: 3 })
}

function renderAt(repo: Repository, path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/notebooks" element={<NotebooksPage />} />
              <Route path="/notebooks/:notebookId" element={<NotebookPage sleep={async () => {}} />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

beforeEach(() => localStorage.clear())

describe('notebook subjects', () => {
  it('offers the missing subject notebooks and AAMC subtopics', () => {
    expect(missingSubjectNotebooks([]).map((n) => n.title)).toEqual(NOTEBOOK_SUBJECTS.map((s) => s.title))
    const bio = { id: 'b', parent_id: null, subject: 'biology', category_codes: ['1B', '2A'], title: 'Biology' } as Notebook
    expect(missingSubjectNotebooks([bio]).some((n) => n.subject === 'biology')).toBe(false)
    const existing = [{ ...bio, id: 'c', parent_id: 'b', category_codes: ['1B'] }]
    const subs = outlineSubtopics(bio, existing)
    expect(subs).toHaveLength(1)
    expect(subs[0]).toMatchObject({ parent_id: 'b', subject: 'biology', category_codes: ['2A'] })
    expect(subs[0].title).toMatch(/^2A Assemblies of molecules/)
  })

  it('validates notebooks and page ranges', () => {
    expect(validateNotebook({ title: ' ' })).toMatch(/name/)
    expect(validateNotebook({ title: 'x', category_codes: ['ZZ'] })).toMatch(/Unknown AAMC/)
    expect(validateNotebook({ title: 'x', subject: 'biology', category_codes: ['1A', 'CARS-1'] })).toBeNull()
    expect(validateNotebookSource({ notebook_id: 'n', resource_id: 'r', start_page: 5, end_page: 2 })).toMatch(/after/)
    expect(validateNotebookSource({ notebook_id: 'n', resource_id: 'r', start_page: 5, end_page: null })).toMatch(/both/)
    expect(validateNotebookSource({ notebook_id: 'n', resource_id: 'r' })).toBeNull()
  })
})

describe('notebook sources and citations', () => {
  it('uses tagged chapters of teaching books and hand-added files, never question banks automatically', async () => {
    const repo = new FakeRepo()
    const book = await readBook(repo, 'Kaplan Biochemistry')
    await readBook(repo, 'Block 2', ['1A'], 'question_bank')
    const notes = await repo.createResource({ title: 'My enzyme notes', kind: 'notes', url: 'https://example.org/n' })
    const nb = await repo.createNotebook({ title: 'Enzymes', category_codes: ['1A'] })
    await repo.addNotebookSource({ notebook_id: nb.id, resource_id: notes.id, start_page: 2, end_page: 4 })
    const ranges = notebookRanges(nb, await repo.listNotebookSources(nb.id), await repo.listSections(), await repo.listResources())
    expect(ranges.map((r) => [r.resource.title, r.origin, r.start, r.end])).toEqual([
      ['Kaplan Biochemistry', 'auto', 1, 3],
      ['My enzyme notes', 'added', 2, 4],
    ])
    // Only read files are searched.
    await gatherSources(repo, ranges, 'inhibitors')
    expect(repo.searches[0].ranges).toEqual([{ resource_id: book.id, start: 1, end: 3 }])
  })

  it('keeps only citation markers that point to pages that were sent', () => {
    expect(cleanCitations('A [1]. B [2, 7]. C [3–4]. D [x]', new Set([1, 2, 3]))).toEqual({ body: 'A [1]. B [2]. C [3]. D [x]', cited: [1, 2, 3] })
    // The ai function applies the same rule.
    const fn = aiFunction.slice(aiFunction.indexOf('function cleanCitations'))
    expect(fn).toContain("text.replace(/\\[(\\d+(?:\\s*[,;–-]\\s*\\d+)*)\\]/g")
    expect(aiFunction).toContain("payload.action === 'teach'")
  })

  it('saves a cited answer and carries the cited pages into follow-up questions', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry')
    const nb = await repo.createNotebook({ title: 'Enzymes', category_codes: ['1A'] })
    const ranges = () => repo.listResources().then(async (res) => notebookRanges(nb, [], await repo.listSections(), res))
    const saved = await askNotebook(repo, { notebook: nb, mode: 'chat', prompt: 'What do competitive inhibitors do?', ranges: await ranges(), items: [] })
    expect(saved.map((i) => i.kind)).toEqual(['question', 'answer'])
    const answer = saved[1]
    expect(answer.body).not.toContain('99')
    expect(answer.citations).toEqual([{ n: 1, resource_id: expect.any(String), page: 2 }])
    expect(answer.data).toMatchObject({ not_covered: 'Uncompetitive inhibition.' })

    await askNotebook(repo, { notebook: nb, mode: 'chat', prompt: 'Why?', ranges: await ranges(), items: await repo.listNotebookItems(nb.id) })
    const second = repo.teachRequests[1]
    expect(second.sources[0]).toMatchObject({ page: 2 }) // the page cited last time comes first
    expect(second.history?.map((h) => h.role)).toEqual(['user', 'ai'])
  })

  it('explains honestly when nothing can be taught', async () => {
    const repo = new FakeRepo()
    const nb = await repo.createNotebook({ title: 'Empty' })
    await expect(askNotebook(repo, { notebook: nb, mode: 'chat', prompt: 'Hi', ranges: [], items: [] })).rejects.toThrow(/no sources yet/)
    await readBook(repo, 'Kaplan Biochemistry')
    const nb2 = await repo.createNotebook({ title: 'Enzymes', category_codes: ['1A'] })
    const ranges = notebookRanges(nb2, [], await repo.listSections(), await repo.listResources())
    await expect(askNotebook(repo, { notebook: nb2, mode: 'chat', prompt: 'photosynthesis', ranges, items: [] })).rejects.toThrow(/No page/)
    expect(repo.teachRequests).toHaveLength(0)
  })

  it('renders Markdown safely with clickable citations', () => {
    const cites: { n: number; resource_id: string; page: number }[] = []
    render(<Markdown text={'## Title\n- **Bold** point [1]\n<img src=x onerror=alert(1)>'} citations={[{ n: 1, resource_id: 'r', page: 42 }]} onCite={(c) => cites.push(c)} />)
    expect(screen.getByRole('heading', { name: 'Title' })).toBeInTheDocument()
    expect(screen.getByText('Bold').tagName).toBe('STRONG')
    expect(document.querySelector('img')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Source 1, page 42' }))
    expect(cites).toEqual([{ n: 1, resource_id: 'r', page: 42 }])
  })
})

describe('notebook pages', () => {
  it('creates the subject notebooks and opens one', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry')
    renderAt(repo, '/notebooks')
    fireEvent.click(await screen.findByRole('button', { name: /Create 7 notebooks/ }))
    expect(await screen.findByRole('link', { name: /Biochemistry/ })).toBeInTheDocument()
    expect(screen.getByText('1 read source')).toBeInTheDocument()
    expect((await repo.listNotebooks()).map((n) => n.title)).toContain('Psychology & Sociology')
  })

  it('chats with the sources and shows the cited page', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry')
    const nb = await repo.createNotebook({ title: 'Biochemistry', subject: 'biochem', category_codes: ['1A'] })
    renderAt(repo, `/notebooks/${nb.id}`)
    expect(await screen.findByText('Kaplan Biochemistry')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'What do competitive inhibitors do to Km?' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send' }))
    expect(await screen.findByText('Not in your sources: Uncompetitive inhibition.')).toBeInTheDocument()
    fireEvent.click(screen.getAllByRole('button', { name: 'Source 1, page 2' })[0])
    const dialog = await screen.findByRole('dialog', { name: 'Kaplan Biochemistry, page 2' })
    expect(await within(dialog).findByText(PAGES[2])).toBeInTheDocument()
  })

  it('makes a study guide in the studio and adds subtopics from the outline', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry')
    const nb = await repo.createNotebook({ title: 'Biochemistry', subject: 'biochem', category_codes: ['1A', '1D'] })
    renderAt(repo, `/notebooks/${nb.id}`)
    fireEvent.change(await screen.findByLabelText('Topic'), { target: { value: 'enzyme inhibitors' } })
    fireEvent.click(screen.getByRole('button', { name: /Study guide/ }))
    expect(await screen.findByRole('dialog', { name: 'Enzyme inhibition' })).toBeInTheDocument()
    expect(repo.teachRequests[0]).toMatchObject({ mode: 'study_guide', prompt: 'enzyme inhibitors' })
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    fireEvent.click(screen.getByRole('button', { name: 'Add 2 from the AAMC outline' }))
    await waitFor(async () => expect((await repo.listNotebooks()).filter((n) => n.parent_id === nb.id)).toHaveLength(2))
  })
})

describe('mind maps', () => {
  const nodes = [
    { id: 0, parent: -1, label: 'Enzymes', sources: [] },
    { id: 1, parent: 0, label: 'Inhibition', sources: [1] },
    { id: 2, parent: 1, label: 'Competitive', sources: [1] },
    { id: 3, parent: 1, label: 'Noncompetitive', sources: [] },
    { id: 4, parent: 0, label: 'Kinetics', sources: [] },
  ]

  it('lays branches out left to right, centring parents on their children', () => {
    const { placed } = layoutMindMap(nodes, new Set())
    const at = (id: number) => placed.find((p) => p.node.id === id)!
    expect(at(2).x).toBeGreaterThan(at(1).x)
    expect(at(1).y).toBeCloseTo((at(2).y + at(3).y) / 2)
    expect(layoutMindMap(nodes, new Set([1])).placed.map((p) => p.node.id)).not.toContain(2)
    expect(initialCollapsed(nodes, 1)).toEqual(new Set([1]))
    expect(wrapLabel('Structure and function of proteins and their constituent amino acids', 20).length).toBeLessThanOrEqual(3)
  })

  it('makes a mind map in the studio and opens its branches', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry')
    const nb = await repo.createNotebook({ title: 'Biochemistry', subject: 'biochem', category_codes: ['1A'] })
    renderAt(repo, `/notebooks/${nb.id}`)
    fireEvent.change(await screen.findByLabelText('Topic'), { target: { value: 'enzyme inhibitors' } })
    fireEvent.click(screen.getByRole('button', { name: /Mind map/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Enzyme inhibition map' })
    expect(within(dialog).getByRole('tree', { name: 'Mind map' })).toBeInTheDocument()
    expect(within(dialog).getByRole('treeitem', { name: 'Km rises' })).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close Competitive' }))
    expect(within(dialog).queryByRole('treeitem', { name: 'Km rises' })).toBeNull()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Outline' }))
    expect(within(dialog).getByText('Km rises')).toBeInTheDocument()
    const [item] = (await repo.listNotebookItems(nb.id)).filter((i) => i.kind === 'mind_map')
    expect((item.data as { nodes: unknown[] }).nodes).toHaveLength(4)
  })

  it('zooms into a box to make a deeper map, with a trail back and no second request when reopened', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry')
    const nb = await repo.createNotebook({ title: 'Biochemistry', subject: 'biochem', category_codes: ['1A'] })
    renderAt(repo, `/notebooks/${nb.id}`)
    fireEvent.change(await screen.findByLabelText('Topic'), { target: { value: 'enzyme inhibitors' } })
    fireEvent.click(screen.getByRole('button', { name: /Mind map/ }))
    let dialog = await screen.findByRole('dialog', { name: 'Enzyme inhibition map' })

    // Zoom the map itself in and out.
    fireEvent.click(within(dialog).getByRole('button', { name: 'Zoom in' }))
    expect(within(dialog).getByText('125%')).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Actual size' }))
    expect(within(dialog).getByText('100%')).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole('button', { name: 'About Competitive' }))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Zoom into Competitive' }))
    dialog = await screen.findByRole('dialog', { name: 'Competitive inhibition up close' })
    expect(repo.teachRequests[1].prompt).toMatch(/^Competitive: zoom in .*sits inside Inhibition/)
    const deeper = (await repo.listNotebookItems(nb.id)).find((i) => i.title === 'Competitive inhibition up close')!
    const overview = (await repo.listNotebookItems(nb.id)).find((i) => i.title === 'Enzyme inhibition map')!
    expect(deeper.data).toMatchObject({ parent: { item: overview.id, node: 1 }, path: ['Inhibition', 'Competitive'] })
    expect(within(dialog).getByRole('treeitem', { name: 'Same active site' })).toBeInTheDocument()

    // The trail goes back; the box now opens the saved deeper map without asking the AI again.
    fireEvent.click(within(within(dialog).getByRole('navigation', { name: 'Map trail' })).getByRole('button', { name: /Enzyme inhibition map/ }))
    dialog = await screen.findByRole('dialog', { name: 'Enzyme inhibition map' })
    fireEvent.click(within(dialog).getByRole('button', { name: 'About Competitive' }))
    fireEvent.click(within(dialog).getByRole('button', { name: 'Open the deeper map of Competitive' }))
    await screen.findByRole('dialog', { name: 'Competitive inhibition up close' })
    expect(repo.teachRequests).toHaveLength(2)
    expect(screen.getAllByText(/🔍 Deeper map/).length).toBeGreaterThan(0)
  })

  it('fills gaps only when asked, marks general knowledge, and never cites it', async () => {
    const repo = new FakeRepo()
    await readBook(repo, 'Kaplan Biochemistry')
    const nb = await repo.createNotebook({ title: 'Biochemistry', subject: 'biochem', category_codes: ['1A'] })
    renderAt(repo, `/notebooks/${nb.id}`)
    fireEvent.click(await screen.findByLabelText(/Fill gaps with general MCAT knowledge/))
    expect(localStorage.getItem('mcat-os:fill-gaps')).toBe('1')
    fireEvent.change(screen.getByLabelText('Topic'), { target: { value: 'enzyme inhibitors' } })
    fireEvent.click(screen.getByRole('button', { name: /Mind map/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Enzyme inhibition map' })
    expect(repo.teachRequests[0]).toMatchObject({ mode: 'mind_map', fill_gaps: true, categories: ['1A'] })
    // "Noncompetitive" has no page, so it is shown as general knowledge; "Competitive" keeps its page.
    expect(within(dialog).getAllByText('🌐 general knowledge')).toHaveLength(1)
    fireEvent.click(within(dialog).getByRole('button', { name: 'About Noncompetitive' }))
    expect(within(dialog).getByText(/General MCAT knowledge, not from your pages/)).toBeInTheDocument()
    expect(within(dialog).getByText(/plus 🌐 general MCAT knowledge/)).toBeInTheDocument()

    // Audio lessons never fill gaps.
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }))
    fireEvent.click(screen.getByRole('button', { name: /Audio lesson/ }))
    await screen.findByRole('dialog', { name: 'Inhibitors, out loud' })
    expect(repo.teachRequests[1].fill_gaps).toBeUndefined()
  })

  it('writes from general knowledge alone when filling gaps and no page matches, but not otherwise', async () => {
    const repo = new FakeRepo()
    const nb = await repo.createNotebook({ title: 'Biochemistry', subject: 'biochem', category_codes: ['1D'] })
    await expect(askNotebook(repo, { notebook: nb, mode: 'explain', prompt: 'glycogen', ranges: [], items: [] })).rejects.toThrow(/no sources yet/)
    await expect(askNotebook(repo, { notebook: nb, mode: 'audio_script', prompt: 'glycogen', ranges: [], items: [], fillGaps: true })).rejects.toThrow(/no sources yet/)
    const [saved] = await askNotebook(repo, { notebook: nb, mode: 'explain', prompt: 'glycogen', ranges: [], items: [], fillGaps: true })
    expect(repo.teachRequests[0]).toMatchObject({ sources: [], fill_gaps: true, categories: ['1D'] })
    expect(saved.data).toMatchObject({ filled: true, pages_sent: 0 })
    render(<Markdown text={saved.body} citations={saved.citations} />)
    expect(screen.getByRole('region', { name: 'Beyond your sources' })).toHaveTextContent('Uncompetitive inhibitors lower both Km and Vmax.')
  })

  it('makes an audio lesson and reads it aloud with two voices', async () => {
    const spoken: { text: string; voice: string | undefined; onend: (() => void) | null }[] = []
    class Utterance {
      text: string
      voice?: { name: string }
      lang = ''
      pitch = 1
      rate = 1
      onend: (() => void) | null = null
      onerror: (() => void) | null = null
      constructor(text: string) {
        this.text = text
      }
    }
    const voices = [
      { name: 'Ava', lang: 'en-US', default: true, localService: true },
      { name: 'Tom', lang: 'en-US', default: false, localService: true },
    ]
    const synth = {
      getVoices: () => voices,
      speak: (u: Utterance) => spoken.push({ text: u.text, voice: u.voice?.name, onend: u.onend }),
      cancel: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
    try {
      const repo = new FakeRepo()
      await readBook(repo, 'Kaplan Biochemistry')
      const nb = await repo.createNotebook({ title: 'Biochemistry', subject: 'biochem', category_codes: ['1A'] })
      renderAt(repo, `/notebooks/${nb.id}`)
      fireEvent.change(await screen.findByLabelText('Topic'), { target: { value: 'enzyme inhibitors' } })
      fireEvent.click(screen.getByRole('button', { name: /Audio lesson/ }))
      const dialog = await screen.findByRole('dialog', { name: 'Inhibitors, out loud' })
      expect(within(dialog).getByText('And Vmax?')).toBeInTheDocument()
      fireEvent.click(within(dialog).getByRole('button', { name: /Play/ }))
      expect(spoken.map((s) => s.text)).toEqual(['Competitive inhibitors raise Km.'])
      act(() => spoken[0].onend?.())
      expect(spoken[1]).toMatchObject({ text: 'And Vmax?', voice: 'Tom' })
      expect(spoken[0].voice).toBe('Ava')
      fireEvent.click(within(dialog).getByRole('button', { name: /Pause/ }))
      act(() => spoken[1].onend?.())
      expect(spoken).toHaveLength(2)
      expect(within(dialog).getAllByRole('button', { name: /^Source \d+, page \d+$/ }).length).toBeGreaterThan(0)
      const [item] = (await repo.listNotebookItems(nb.id)).filter((i) => i.kind === 'audio_script')
      expect((item.data as { lines: unknown[] }).lines).toHaveLength(3)
    } finally {
      vi.unstubAllGlobals()
    }
  })

  it('records an audio lesson with expressive voices once, after a price check, and plays the recording', async () => {
    const repo = new FakeRepo()
    const nb = await repo.createNotebook({ title: 'Biochemistry', subject: 'biochem' })
    const lines = [
      { speaker: 'A', text: 'Competitive inhibitors raise Km.', sources: [1] },
      { speaker: 'B', text: 'And Vmax?', sources: [] },
    ]
    await repo.createNotebookItem({ notebook_id: nb.id, kind: 'audio_script', title: 'Inhibitors, out loud', body: 'x', citations: [], data: { lines } })
    renderAt(repo, `/notebooks/${nb.id}`)
    fireEvent.click((await screen.findAllByRole('button', { name: /Inhibitors, out loud/ }))[0])
    const dialog = await screen.findByRole('dialog', { name: 'Inhibitors, out loud' })
    expect(within(dialog).getByText(/from your Gemini balance/)).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: /Make it expressive/ }))
    fireEvent.click(within(dialog).getByRole('button', { name: /Record for about/ }))
    expect(await within(dialog).findByRole('button', { name: /Expressive voices/ })).toHaveAttribute('aria-pressed', 'true')
    expect(repo.spoken).toEqual([['Competitive inhibitors raise Km.', 'And Vmax?']])
    expect(repo.saved[0].type).toBe('audio/wav')
    const [item] = await repo.listNotebookItems(nb.id)
    expect((item.data as { audio: { ref: string; seconds: number; marks: number[] } }).audio).toMatchObject({ ref: `storage:u/audio/${item.id}.wav`, seconds: 1 })
    await waitFor(() => expect(dialog.querySelector('audio')).not.toBeNull())
  })
})
