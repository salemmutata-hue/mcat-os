import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { validateResource } from '@/data/validation'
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
