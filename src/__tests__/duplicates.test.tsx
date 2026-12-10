import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import type { ReactElement } from 'react'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { cachedBook } from '@/features/reader/bookFile'
import { LocalRepository } from '@/data/localRepository'
import { uploadPath } from '@/data/repository'
import type { Resource } from '@/data/types'
import { validateNewResource } from '@/data/validation'
import { DuplicatesPanel } from '@/features/resources/DuplicatesPanel'
import { findDuplicateGroups, linkKey, normalizeName } from '@/features/resources/duplicates'
import { UploadForm } from '@/features/resources/UploadForm'
import { formatBytes, sha256Hex } from '@/lib/hash'

let n = 0
const res = (over: Partial<Resource>): Resource => ({
  id: `r${++n}`, user_id: 'u', topic_id: null, title: 'Untitled', url: `https://example.org/${n}`, kind: 'other', description: null, favorite: false,
  last_opened_at: null, source: 'manual', external_id: null, folder_path: null, mime_type: null, subject: null, storage_path: null, size_bytes: null,
  checksum: null, text_status: 'none', text_error: null, page_count: null, text_read_at: null, bank_status: 'none', bank_count: 0, bank_error: null, created_at: `2026-12-08T10:00:0${n % 10}Z`, updated_at: '2026-12-08T10:00:00Z', ...over,
})

describe('duplicate detection', () => {
  it('normalizes names and links', () => {
    expect(normalizeName('Copy of Kaplan Biology (1).pdf')).toBe('kaplan biology')
    expect(normalizeName('Kaplan_Biology - Copy.pdf')).toBe('kaplan biology')
    expect(linkKey('https://drive.google.com/file/d/abcdefghijkl/view?usp=sharing')).toBe('gdrive:abcdefghijkl')
    expect(linkKey('https://docs.google.com/document/d/abcdefghijkl/edit')).toBe('gdrive:abcdefghijkl')
    expect(linkKey('https://www.youtube.com/watch?v=x&utm_source=a')).toBe(linkKey('https://youtube.com/watch?v=x'))
  })

  it('groups identical files, repeated links and same name+size, strongest reason first', () => {
    const a = res({ title: 'Kaplan Bio', checksum: 'md5:' + 'a'.repeat(32), folder_path: 'MCAT / Biology' })
    const b = res({ title: 'Kaplan Bio (1)', checksum: 'md5:' + 'a'.repeat(32), folder_path: 'MCAT / Old' })
    const c = res({ title: 'Lecture', url: 'https://drive.google.com/file/d/zzzzzzzzzzzz/view' })
    const d = res({ title: 'Lecture again', url: 'https://drive.google.com/file/d/zzzzzzzzzzzz/view?usp=drive_link' })
    const e = res({ title: 'Physics Formulas.pdf', size_bytes: 5000 })
    const f = res({ title: 'Copy of Physics Formulas', size_bytes: 5000, source: 'upload', url: null, storage_path: 'u/1/x.pdf' })
    const g = res({ title: 'Psych Soc Notes' })
    const h = res({ title: 'psych-soc notes' })
    const lone = res({ title: 'Unique thing here' })
    const short = res({ title: 'MCAT' })
    const short2 = res({ title: 'mcat' })
    const groups = findDuplicateGroups([a, b, c, d, e, f, g, h, lone, short, short2])
    expect(groups.map((x) => [x.reason, x.items.map((i) => i.id).sort()])).toEqual([
      ['identical', [a.id, b.id].sort()],
      ['same_link', [c.id, d.id].sort()],
      ['same_size_name', [e.id, f.id].sort()],
      ['similar_name', [g.id, h.id].sort()],
    ])
  })

  it('removes extra copies but keeps the first', async () => {
    const a = res({ title: 'Kaplan Bio', checksum: 'md5:' + 'b'.repeat(32), created_at: '2026-12-01T00:00:00Z' })
    const b = res({ title: 'Kaplan Bio copy', checksum: 'md5:' + 'b'.repeat(32), created_at: '2026-12-02T00:00:00Z' })
    const removed: string[][] = []
    const user = userEvent.setup()
    render(<DuplicatesPanel resources={[a, b]} onClose={() => {}} onRemove={async (ids) => { removed.push(ids); return true }} />)
    const group = within(screen.getByRole('list', { name: 'Duplicate groups' })).getAllByRole('listitem')[0]
    expect(within(group).getByText('Identical files')).toBeInTheDocument()
    await user.click(within(group).getByRole('button', { name: 'Keep first, remove 1' }))
    expect(removed).toEqual([[b.id]])
    expect(await screen.findByText('Removed 1 extra copy.')).toBeInTheDocument()
  })

  it('shows an honest empty state', () => {
    render(<DuplicatesPanel resources={[res({ title: 'One thing only' }), res({ title: 'Another different' })]} onClose={() => {}} onRemove={async () => true} />)
    expect(screen.getByText('No duplicates found')).toBeInTheDocument()
  })
})

describe('Drive re-scan', () => {
  it('fills in fingerprints for files imported earlier', async () => {
    const repo = new LocalRepository()
    const base = { title: 'Bio', url: 'https://drive.google.com/file/d/a/view', source: 'google_drive' as const, external_id: 'a' }
    await repo.importResources([base])
    const result = await repo.importResources([{ ...base, checksum: 'md5:' + 'c'.repeat(32), size_bytes: 10 }])
    expect(result).toEqual({ added: 0, skipped: 1, updated: 1 })
    expect((await repo.listResources())[0]).toMatchObject({ checksum: 'md5:' + 'c'.repeat(32), size_bytes: 10, title: 'Bio' })
  })
})

function renderWith(ui: ReactElement, repo = new LocalRepository()) {
  return render(<AuthProvider><DataProvider repository={repo}>{ui}</DataProvider></AuthProvider>)
}

describe('uploads', () => {
  beforeEach(() => localStorage.clear())

  it('validates uploads and builds safe storage paths', () => {
    expect(validateNewResource({ title: 'x', source: 'upload', storage_path: 'u/1/x.pdf' })).toBeNull()
    expect(validateNewResource({ title: 'x' })).toMatch(/Paste the link/)
    expect(validateNewResource({ title: 'x', url: 'https://x.org', checksum: 'crc:1' })).toMatch(/fingerprint/)
    expect(uploadPath('user-1', 'abc', '../../Kaplan Bio (2nd ed).pdf')).toBe('user-1/abc/Kaplan Bio 2nd ed.pdf')
    expect(formatBytes(1536)).toBe('1.5 KB')
    expect(formatBytes(52428800)).toBe('50 MB')
  })

  it('hashes files', async () => {
    expect(await sha256Hex(new Blob(['abc']))).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
  })

  it('refuses uploads in local mode with an explanation', async () => {
    await expect(new LocalRepository().uploadResource(new File(['x'], 'x.pdf'), {})).rejects.toThrow(/synced version/)
    const user = userEvent.setup()
    renderWith(<UploadForm existing={[]} available={false} onClose={() => {}} onUpload={async () => ({ ok: true })} />)
    expect(screen.queryByText('App storage needs the synced version')).not.toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /App storage/ }))
    expect(screen.getByText('App storage needs the synced version')).toBeInTheDocument()
  })

  it('uploads new files and skips duplicates and oversized ones', async () => {
    const existing = [res({ title: 'Kaplan Physics', size_bytes: 3, source: 'upload', url: null, storage_path: 'u/1/a.pdf' })]
    const uploaded: string[] = []
    const user = userEvent.setup()
    renderWith(<UploadForm existing={existing} available onClose={() => {}} onUpload={async (file, meta) => { uploaded.push(`${file.name}|${meta.kind}|${meta.subject}|${meta.checksum?.slice(0, 7)}`); return { ok: true } }} />)
    await user.click(screen.getByRole('radio', { name: /App storage/ }))
    const big = new File(['x'], 'Huge Textbook.pdf', { type: 'application/pdf' })
    Object.defineProperty(big, 'size', { value: 60 * 1024 * 1024 })
    await user.upload(screen.getByLabelText('Choose files'), [
      new File(['abc'], 'Kaplan Physics.pdf', { type: 'application/pdf' }),
      new File(['hello'], 'Orgo Lecture Slides.pptx', { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }),
      big,
    ])
    const list = screen.getByRole('list', { name: 'Files to upload' })
    expect(within(list).getByText('Duplicate')).toBeInTheDocument()
    expect(within(list).getByText('Too large')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Upload 1 file' }))
    expect(await screen.findByText('Uploaded 1 file.')).toBeInTheDocument()
    expect(uploaded).toEqual(['Orgo Lecture Slides.pptx|slides|orgo|sha256:'])
  })

  it('uploads a whole folder, using folder names for type and subject', async () => {
    const uploaded: string[] = []
    const user = userEvent.setup()
    renderWith(<UploadForm existing={[]} available onClose={() => {}} onUpload={async (file, meta) => { uploaded.push(`${file.name}|${meta.kind}|${meta.subject}|${meta.folder_path}`); return { ok: true } }} />)
    await user.click(screen.getByRole('radio', { name: /App storage/ }))
    const inFolder = (name: string, path: string) => {
      const f = new File(['x' + name], name, { type: 'application/pdf' })
      Object.defineProperty(f, 'webkitRelativePath', { value: path })
      return f
    }
    await user.upload(screen.getByLabelText(/whole folder/), [
      inFolder('Chapter 1.pdf', 'MCAT/Organic Chemistry/Kaplan/Chapter 1.pdf'),
      inFolder('Block 2.pdf', 'MCAT/UWorld/Block 2.pdf'),
      inFolder('.DS_Store', 'MCAT/.DS_Store'),
    ])
    expect(screen.getByText('MCAT / Organic Chemistry / Kaplan')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Upload 2 files' }))
    expect(await screen.findByText('Uploaded 2 files.')).toBeInTheDocument()
    expect(uploaded).toEqual(['Chapter 1.pdf|textbook|orgo|MCAT / Organic Chemistry / Kaplan', 'Block 2.pdf|question_bank|null|MCAT / UWorld'])
  })

  it('puts files in the MCAT OS folder of your Drive by default, with no 50 MB limit', async () => {
    const calls: string[] = []
    const fakeFetch = (async (url: string, init?: RequestInit) => {
      calls.push(`${init?.method ?? 'GET'} ${url.split('?')[0]}`)
      if (url.includes('/drive/v3/files?') && (init?.method ?? 'GET') === 'GET') return new Response(JSON.stringify({ files: [] }), { status: 200 })
      if (url.startsWith('https://www.googleapis.com/drive/v3/files?fields=id')) return new Response(JSON.stringify({ id: 'folder1' }), { status: 200 })
      if (url.startsWith('https://www.googleapis.com/upload/')) {
        expect(JSON.parse(String(init?.body))).toMatchObject({ parents: ['folder1'] })
        return new Response('', { status: 200, headers: { Location: 'https://upload.example/session1' } })
      }
      if (url === 'https://upload.example/session1') return new Response(JSON.stringify({ id: 'd1', name: 'Big Biochem.pdf', mimeType: 'application/pdf', webViewLink: 'https://drive.google.com/file/d/d1/view' }), { status: 200 })
      throw new Error(`unexpected ${url}`)
    }) as typeof fetch
    const repo = new LocalRepository()
    const user = userEvent.setup()
    renderWith(<UploadForm existing={[]} available={false} onClose={() => {}} onUpload={async () => ({ ok: false, error: 'should not be used' })} signIn={async () => 'tok'} driveFetch={fakeFetch} />, repo)
    const big = new File(['%PDF-1.4'], 'Big Biochem.pdf', { type: 'application/pdf' })
    Object.defineProperty(big, 'size', { value: 80 * 1024 * 1024 })
    await user.upload(screen.getByLabelText('Choose files'), [big])
    expect(screen.queryByText('Too large')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Upload 1 file' }))
    expect(await screen.findByText('Uploaded 1 file.')).toBeInTheDocument()
    expect(calls).toEqual(['GET https://www.googleapis.com/drive/v3/files', 'POST https://www.googleapis.com/drive/v3/files', 'POST https://www.googleapis.com/upload/drive/v3/files', 'PUT https://upload.example/session1'])
    const [r] = await repo.listResources()
    expect(r).toMatchObject({ title: 'Big Biochem', source: 'google_drive', external_id: 'd1', url: 'https://drive.google.com/file/d/d1/view', folder_path: 'MCAT OS', size_bytes: 80 * 1024 * 1024, mime_type: 'application/pdf' })
    expect(localStorage.getItem('mcat-os:drive-upload-folder')).toBe('folder1')
    expect(await cachedBook(r.id)).toBeNull() // no Cache Storage in the test browser: nothing kept, nothing broken
  })

  it('shows a clear error when Google sign-in is refused', async () => {
    const user = userEvent.setup()
    renderWith(<UploadForm existing={[]} available onClose={() => {}} onUpload={async () => ({ ok: true })} signIn={async () => { throw new Error('Google access was not granted.') }} />)
    await user.upload(screen.getByLabelText('Choose files'), [new File(['x'], 'a.pdf', { type: 'application/pdf' })])
    await user.click(screen.getByRole('button', { name: 'Upload 1 file' }))
    expect(await screen.findByText('Google access was not granted.')).toBeInTheDocument()
  })
})
