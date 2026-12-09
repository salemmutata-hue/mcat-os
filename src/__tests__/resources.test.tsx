import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { validateResource } from '@/data/validation'
import { guessPublisher, publisherName } from '@/features/resources/publisher'
import { describeLink, parseResourceLines } from '@/lib/links'
import { ThemeProvider } from '@/theme/ThemeProvider'

function renderApp(path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('links', () => {
  it('recognizes Google Drive, YouTube and PDF links', () => {
    expect(describeLink('https://drive.google.com/drive/folders/1AbC?usp=sharing')).toMatchObject({ provider: 'google_drive', kind: 'folder' })
    expect(describeLink('https://docs.google.com/presentation/d/xyz/edit')).toMatchObject({ provider: 'google_drive', kind: 'slides' })
    expect(describeLink('https://drive.google.com/file/d/abc/view')).toMatchObject({ provider: 'google_drive', label: 'Google Drive file' })
    expect(describeLink('https://youtu.be/dQw')).toMatchObject({ provider: 'youtube', kind: 'video' })
    expect(describeLink('https://example.org/notes.pdf')).toMatchObject({ provider: 'web', kind: 'pdf' })
  })

  it('parses pasted lines with optional titles', () => {
    const { items, skipped } = parseResourceLines(
      'Biology | https://drive.google.com/drive/folders/1\n\nhttps://youtu.be/x  Enzyme kinetics\nKaplan Chem\thttps://drive.google.com/file/d/2/view\njust words',
    )
    expect(items.map((i) => i.title)).toEqual(['Biology', 'Enzyme kinetics', 'Kaplan Chem'])
    expect(items[0].kind).toBe('folder')
    expect(skipped).toEqual(['just words'])
    expect(parseResourceLines('https://drive.google.com/file/d/3/view').items[0]).toMatchObject({ title: 'Google Drive file', titled: false })
  })

  it('validates links', () => {
    expect(validateResource({ title: 'x', url: 'javascript:alert(1)' })).toMatch(/https/)
    expect(validateResource({ title: 'x', url: 'drive.google.com/file' })).toMatch(/https/)
    expect(validateResource({ title: '', url: 'https://x.org' })).toMatch(/title/)
    expect(validateResource({ title: 'ok', url: 'https://drive.google.com/file/d/1/view' })).toBeNull()
  })
})

describe('Resource Library', () => {
  it('adds a Drive link, favorites it and shows it in the topic workspace', async () => {
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ name: 'Enzymes', subject: 'biochem' })
    const user = userEvent.setup()
    renderApp('/library')

    expect(await screen.findByText('No resources yet')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /add link/i }))
    await user.type(screen.getByLabelText('Link'), 'https://drive.google.com/drive/folders/abc')
    expect(screen.getByLabelText('Type')).toHaveValue('folder')
    await user.type(screen.getByLabelText('Title'), 'Biochem folder')
    await user.selectOptions(screen.getByLabelText('Topic'), topic.id)
    await user.click(screen.getByRole('button', { name: 'Add resource' }))

    const link = await screen.findByRole('link', { name: /biochem folder/i })
    expect(link).toHaveAttribute('href', 'https://drive.google.com/drive/folders/abc')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    await user.click(screen.getByRole('button', { name: /add biochem folder to favorites/i }))
    expect(await screen.findByRole('button', { name: /remove biochem folder from favorites/i })).toBeInTheDocument()

    const [saved] = await repo.listResources({ topicId: topic.id })
    expect(saved).toMatchObject({ title: 'Biochem folder', kind: 'folder', favorite: true })
  })

  it('adds several links at once from a topic workspace', async () => {
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ name: 'Kinetics' })
    const user = userEvent.setup()
    renderApp(`/subjects/${topic.id}`)

    await user.click(await screen.findByRole('button', { name: 'Add several links' }))
    await user.type(screen.getByLabelText('Links, one per line'), 'Lecture | https://youtu.be/abc{enter}https://drive.google.com/file/d/9/view')
    await user.click(screen.getByRole('button', { name: 'Add 2 links' }))
    expect(await screen.findByText('Added 2 resources.')).toBeInTheDocument()
    const list = (await screen.findByRole('link', { name: /lecture/i })).closest('ul')!
    expect(within(list).getByRole('link', { name: /google drive file/i })).toBeInTheDocument()
    expect(await repo.listResources({ topicId: topic.id })).toHaveLength(2)
  })

  it('unlinks resources when their topic is deleted', async () => {
    const repo = new LocalRepository()
    const topic = await repo.createTopic({ name: 'Temp' })
    await repo.createResource({ title: 'A', url: 'https://x.org', topic_id: topic.id })
    await repo.deleteTopic(topic.id)
    const [r] = await repo.listResources()
    expect(r.topic_id).toBeNull()
    expect((await repo.exportAll()).resources).toHaveLength(1)
  })
})

describe('publishers', () => {
  it('recognises the publisher from the title, then the folders', () => {
    expect(guessPublisher({ title: 'Kaplan Biochemistry Review', folder_path: null })).toBe('kaplan')
    expect(guessPublisher({ title: 'UWorld MCAT Biology', folder_path: 'MCAT' })).toBe('uworld')
    expect(guessPublisher({ title: '2.答案Identity and Social Interaction', folder_path: 'MCAT / 2025 uworld MCAT QBANK (2)' })).toBe('uworld')
    expect(guessPublisher({ title: 'Examkrackers Complete MCAT Study Pkg', folder_path: null })).toBe('examkrackers')
    expect(guessPublisher({ title: 'My notes', folder_path: 'MCAT / Notes' })).toBeNull()
    expect(publisherName(null)).toBe('Other')
  })
})

describe('Google Drive import', () => {
  it('parses folder links', async () => {
    const { parseFolderId } = await import('@/lib/googleDrive')
    expect(parseFolderId('https://drive.google.com/drive/folders/1rKPVLE40LJZjQ2dUHztUEuteidXr6xZG?usp=drive_link')).toBe('1rKPVLE40LJZjQ2dUHztUEuteidXr6xZG')
    expect(parseFolderId('https://drive.google.com/drive/u/0/folders/abcdefghijkl')).toBe('abcdefghijkl')
    expect(parseFolderId('not a link')).toBeNull()
  })

  it('suggests type fixes from names and folders, leaving notes and slides alone', async () => {
    const { suggestKindChanges } = await import('@/features/resources/driveClassify')
    const r = (id: string, title: string, kind: string, folder_path: string) => ({ id, title, kind, folder_path }) as import('@/data/types').Resource
    const changes = suggestKindChanges([
      r('a', 'UWorld MCAT Biology', 'question_bank', 'MCAT / MCAT Resources / Salem Mcat / MCAT Prep Books Uworld'),
      r('b', '1. (Q&A) Humanities 【题目274】', 'question_bank', 'MCAT / QBANK 2025 Uworld / Critical Analysis'),
      r('c', 'Untitled', 'pdf', 'MCAT / QBANK 2025 Uworld'),
      r('d', 'My summary notes', 'notes', 'MCAT / QBANK 2025 Uworld'),
    ])
    expect(changes.map((c) => [c.resource.id, c.to])).toEqual([['a', 'textbook'], ['c', 'question_bank']])
    expect(changes[0].reason).toMatch(/the name says book/)
    expect(changes[1].reason).toBe('folder "QBANK 2025 Uworld" says question bank')
  })

  it('guesses type and subject from names', async () => {
    const { guessKind, guessSubject, titleFromName } = await import('@/features/resources/driveClassify')
    expect(guessKind('Kaplan Biochemistry Review.pdf', [], 'application/pdf')).toBe('textbook')
    expect(guessKind('Block 3.pdf', ['UWorld'], 'application/pdf')).toBe('question_bank')
    expect(guessKind('AAMC FL 1.pdf', [], 'application/pdf')).toBe('practice_exam')
    expect(guessKind('random.pdf', [], 'application/pdf')).toBe('pdf')
    // A publisher name alone doesn't decide: UWorld makes review books and question banks.
    expect(guessKind('UWorld MCAT Biology.pdf', ['MCAT Prep Books Uworld'], 'application/pdf')).toBe('textbook')
    expect(guessKind('1. (Q&A) Humanities 【题目274】.pdf', ['QBANK 2025 Uworld', 'Critical Analysis'], 'application/pdf')).toBe('question_bank')
    expect(guessKind('Chapter 3.pdf', ['2025 uworld MCAT QBANK'], 'application/pdf')).toBe('question_bank')
    expect(guessKind('Examkrackers 1001 Questions in Chemistry.pdf', [], 'application/pdf')).toBe('question_bank')
    expect(guessKind('Kaplan MCAT Practice Tests.pdf', [], 'application/pdf')).toBe('practice_exam')
    expect(guessSubject('Chapter 2.pdf', 'Organic Chemistry')).toBe('orgo')
    expect(guessSubject('Kaplan Biochemistry.pdf')).toBe('biochem')
    expect(guessSubject('Kaplan Biology.pdf')).toBe('biology')
    expect(guessSubject('Psych Soc notes')).toBe('psychology')
    expect(guessSubject('misc')).toBeNull()
    expect(titleFromName('Kaplan Physics.pdf')).toBe('Kaplan Physics')
  })

  it('walks subfolders and shortcuts without repeating files', async () => {
    const { listFolderTree } = await import('@/lib/googleDrive')
    const pages: Record<string, unknown[]> = {
      root: [
        { id: 'bio', name: 'Biology', mimeType: 'application/vnd.google-apps.folder' },
        { id: 'sc', name: 'Physics link', mimeType: 'application/vnd.google-apps.shortcut', shortcutDetails: { targetId: 'phys', targetMimeType: 'application/vnd.google-apps.folder' } },
        { id: 'f1', name: 'Overview.pdf', mimeType: 'application/pdf', webViewLink: 'https://drive.google.com/file/d/f1/view' },
      ],
      bio: [
        { id: 'f2', name: 'Kaplan Bio.pdf', mimeType: 'application/pdf', webViewLink: 'https://drive.google.com/file/d/f2/view' },
        { id: 'loop', name: 'Back to root', mimeType: 'application/vnd.google-apps.shortcut', shortcutDetails: { targetId: 'root', targetMimeType: 'application/vnd.google-apps.folder' } },
      ],
      phys: [{ id: 'f1', name: 'Overview.pdf', mimeType: 'application/pdf' }],
    }
    const fetchFn = (async (url: string) => {
      const q = new URL(url).searchParams.get('q') ?? ''
      const id = q.match(/'([^']+)' in parents/)?.[1] ?? ''
      return new Response(JSON.stringify({ files: pages[id] ?? [] }), { status: 200 })
    }) as typeof fetch
    const tree = await listFolderTree('token', 'root', { fetchFn })
    expect(tree.files.map((f) => [f.name, f.path.join('/')])).toEqual([['Overview.pdf', ''], ['Kaplan Bio.pdf', 'Biology']])
    expect(tree.folders).toBe(2)
  })

  it('explains Drive errors in plain language', async () => {
    const { getFolderName } = await import('@/lib/googleDrive')
    const fetchFn = (async () => new Response('{}', { status: 404 })) as unknown as typeof fetch
    await expect(getFolderName('t', 'abcdefghijkl', fetchFn)).rejects.toThrow(/not found/)
  })

  it('imports a scanned folder once, skipping files already imported', async () => {
    const repo = new LocalRepository()
    const user = userEvent.setup()
    const { DriveImport } = await import('@/features/resources/DriveImport')
    const deps = {
      requestDriveToken: async () => 'token',
      getFolderName: async () => 'MCAT',
      listFolderTree: async () => ({
        files: [
          { id: 'a', name: 'Kaplan Biology.pdf', mimeType: 'application/pdf', webViewLink: 'https://drive.google.com/file/d/a/view', path: ['Biology'] },
          { id: 'b', name: 'Block 1.pdf', mimeType: 'application/pdf', webViewLink: 'https://drive.google.com/file/d/b/view', path: ['UWorld'] },
        ],
        folders: 2,
        truncated: false,
      }),
    }
    const existing = await repo.listResources()
    render(<DriveImport clientId="test-client" deps={deps} existing={existing} onClose={() => {}} onImport={(items) => repo.importResources(items)} />)
    await user.type(screen.getByLabelText('Google Drive folder link'), 'https://drive.google.com/drive/folders/1rKPVLE40LJZjQ2dUHztUEuteidXr6xZG')
    await user.click(screen.getByRole('button', { name: /connect & scan/i }))
    const list = await screen.findByRole('list', { name: 'Files to import' })
    expect(within(list).getByText('Kaplan Biology')).toBeInTheDocument()
    expect(within(list).getByText('Question bank')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Import 2 files' }))
    expect(await screen.findByText(/Imported 2 resources/)).toBeInTheDocument()

    const saved = await repo.listResources()
    expect(saved.find((r) => r.external_id === 'a')).toMatchObject({ kind: 'textbook', subject: 'biology', source: 'google_drive', folder_path: 'MCAT / Biology' })
    expect(await repo.importResources([{ title: 'x', url: 'https://drive.google.com/file/d/a/view', source: 'google_drive', external_id: 'a' }])).toEqual({ added: 0, skipped: 1, updated: 0 })
  })

  it('says honestly when Google sign-in is not set up', async () => {
    const { DriveImport } = await import('@/features/resources/DriveImport')
    render(<DriveImport clientId="" existing={[]} onClose={() => {}} onImport={async () => undefined} />)
    expect(screen.getByText(/isn't connected yet/)).toBeInTheDocument()
  })
})
