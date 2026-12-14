import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository, mergeVideo } from '@/data/localRepository'
import type { SectionText, TagResult, Video, VideoNotes } from '@/data/types'
import { filterVideos, formatTime, groupByArea, NO_FILTER, notesToCards, sortVideos, videoDeck, videoCounts, videoSortText, watchTask } from '@/features/videos/videos'
import { VideosPage } from '@/features/videos/VideosPage'
import { uniqueVideos, embedUrl, formatDuration, inPlaylist, parseDuration, parseYouTubeLink, YouTubeClient, youTubeErrorMessage } from '@/lib/youtube'

describe('YouTube links', () => {
  it('understands video, playlist and channel links', () => {
    expect(parseYouTubeLink('https://www.youtube.com/watch?v=dQw4w9WgXcQ&list=PL123')).toEqual({ kind: 'video', id: 'dQw4w9WgXcQ', playlist: 'PL123' })
    expect(parseYouTubeLink('youtu.be/dQw4w9WgXcQ')).toEqual({ kind: 'video', id: 'dQw4w9WgXcQ', playlist: undefined })
    expect(parseYouTubeLink('https://m.youtube.com/shorts/dQw4w9WgXcQ')).toEqual({ kind: 'video', id: 'dQw4w9WgXcQ' })
    expect(parseYouTubeLink('https://www.youtube.com/playlist?list=PLabc')).toEqual({ kind: 'playlist', id: 'PLabc' })
    expect(parseYouTubeLink('https://www.youtube.com/@SomeTeacher')).toEqual({ kind: 'channel', handle: '@SomeTeacher' })
    expect(parseYouTubeLink('https://www.youtube.com/channel/UC123')).toEqual({ kind: 'channel', id: 'UC123' })
    expect(parseYouTubeLink('dQw4w9WgXcQ')).toEqual({ kind: 'video', id: 'dQw4w9WgXcQ' })
    expect(parseYouTubeLink('https://example.com/watch?v=dQw4w9WgXcQ')).toBeNull()
    expect(parseYouTubeLink('not a link')).toBeNull()
  })

  it('reads and shows lengths', () => {
    expect(parseDuration('PT1H2M3S')).toBe(3723)
    expect(parseDuration('PT45S')).toBe(45)
    expect(parseDuration('P0D')).toBe(0)
    expect(parseDuration('nope')).toBeNull()
    expect(formatDuration(3723)).toBe('1:02:03')
    expect(formatDuration(95)).toBe('1:35')
    expect(embedUrl('dQw4w9WgXcQ')).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ')
  })

  it('explains YouTube errors in plain words', () => {
    expect(youTubeErrorMessage(403, 'accessNotConfigured', 'YouTube Data API v3 has not been used')).toMatch(/Enable/)
    expect(youTubeErrorMessage(403, 'quotaExceeded', '')).toMatch(/daily limit/)
    expect(youTubeErrorMessage(404, 'playlistNotFound', '')).toMatch(/public/)
  })
})

const yt = (id: string, title: string, extra: Record<string, unknown> = {}) => ({ id, snippet: { title, channelTitle: 'Teacher', channelId: 'UCt', publishedAt: '2024-01-01T00:00:00Z', description: `About ${title}`, thumbnails: { medium: { url: `https://i.ytimg.com/vi/${id}/mqdefault.jpg` } } }, contentDetails: { duration: 'PT10M5S' }, ...extra })

/** A stand-in for the YouTube Data API with one 2-video playlist. */
function fakeYouTube(calls: string[] = []): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    const url = new URL(String(input))
    calls.push(url.pathname.split('/').pop()!)
    const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
    switch (url.pathname.split('/').pop()) {
      case 'channels': {
        const h = url.searchParams.get('forHandle')
        return json({ items: [{ id: `UC${h}`, snippet: { title: `${h} channel` }, contentDetails: { relatedPlaylists: { uploads: `UU${h}` } } }] })
      }
      case 'playlists':
        if (url.searchParams.get('channelId')) {
          const c = url.searchParams.get('channelId')!
          return json({ items: [{ id: 'PLbio', snippet: { title: `MCAT Biochemistry (${c})` }, contentDetails: { itemCount: 2 } }, { id: `PLother${c}`, snippet: { title: 'Cooking' }, contentDetails: { itemCount: 9 } }] })
        }
        return json({ items: [{ id: 'PLbio', snippet: { title: 'MCAT Biochemistry', channelTitle: 'Teacher' }, contentDetails: { itemCount: 2 } }] })
      case 'playlistItems':
        return url.searchParams.get('pageToken')
          ? json({ items: [{ contentDetails: { videoId: 'bbbbbbbbbbb' } }] })
          : json({ items: [{ contentDetails: { videoId: 'aaaaaaaaaaa' } }], nextPageToken: 'p2' })
      case 'videos': {
        const ids = url.searchParams.get('id')!.split(',')
        const all = [yt('aaaaaaaaaaa', 'Glycolysis explained'), yt('bbbbbbbbbbb', 'Sociology: social stratification')]
        return json({ items: all.filter((v) => ids.includes(v.id)) })
      }
      default:
        return json({ error: { message: 'unexpected' } }, 400)
    }
  }) as typeof fetch
}

describe('YouTube client', () => {
  it('reads a playlist in order with real details', async () => {
    const c = new YouTubeClient('tok', fakeYouTube())
    const { ids, more } = await c.playlistVideoIds('PLbio')
    expect(ids).toEqual(['aaaaaaaaaaa', 'bbbbbbbbbbb'])
    expect(more).toBe(false)
    const vids = inPlaylist(await c.videos(ids), ids, { id: 'PLbio', title: 'MCAT Biochemistry' })
    expect(vids[1]).toMatchObject({ youtube_id: 'bbbbbbbbbbb', duration_s: 605, channel: 'Teacher', playlist_title: 'MCAT Biochemistry', position: 1 })
  })

  it('calls the browser fetch correctly when none is passed in', async () => {
    const real = globalThis.fetch
    // The browser's fetch throws "Illegal invocation" when called with another object as `this`.
    globalThis.fetch = function (this: unknown, ...args: Parameters<typeof fetch>) {
      if (this !== undefined && this !== globalThis) throw new TypeError("Failed to execute 'fetch' on 'Window': Illegal invocation")
      return fakeYouTube()(...args)
    } as typeof fetch
    try {
      expect((await new YouTubeClient('tok').videos(['aaaaaaaaaaa']))[0].title).toBe('Glycolysis explained')
    } finally {
      globalThis.fetch = real
    }
  })

  it('turns API errors into messages', async () => {
    const c = new YouTubeClient('tok', (async () => new Response(JSON.stringify({ error: { message: 'x', errors: [{ reason: 'quotaExceeded' }] } }), { status: 403 })) as typeof fetch)
    await expect(c.videos(['aaaaaaaaaaa'])).rejects.toThrow(/daily limit/)
  })
})

const video = (over: Partial<Video>): Video => ({
  id: over.youtube_id ?? 'v', user_id: 'u', youtube_id: 'aaaaaaaaaaa', title: 'T', channel: 'C', channel_id: null, playlist_id: null, playlist_title: null, position: null,
  duration_s: 600, thumbnail_url: null, published_at: null, description: null, category_codes: [], tag_source: null, topic_id: null, watched_at: null, notes: null, notes_model: null, notes_at: null, notes_from: null, created_at: '', updated_at: '', ...over,
})

describe('video library logic', () => {
  it('keeps your areas and watched mark when YouTube details refresh', () => {
    const old = video({ category_codes: ['1D'], tag_source: 'you', watched_at: '2026-12-01T00:00:00Z', title: 'Old' })
    const m = mergeVideo(old, { youtube_id: 'aaaaaaaaaaa', title: 'New title', category_codes: ['5A'] })
    expect(m).toMatchObject({ title: 'New title', category_codes: ['1D'], tag_source: 'you', watched_at: '2026-12-01T00:00:00Z' })
    expect(mergeVideo(undefined, { youtube_id: 'aaaaaaaaaaa', title: 'x' })).toMatchObject({ category_codes: [], tag_source: null })
  })

  it('sends only YouTube text to the sorter and saves AI guesses', async () => {
    const sent: SectionText[][] = []
    const saved: Record<string, string[]> = {}
    const repo = {
      tagSections: async (s: SectionText[]): Promise<TagResult> => {
        sent.push(s)
        return { model: 'm', sections: [{ index: 0, heading: null, codes: ['1D', 'ZZ'] }, { index: 1, heading: null, codes: [] }] }
      },
      updateVideo: async (id: string, u: { category_codes?: string[] }) => {
        saved[id] = u.category_codes ?? []
        return video({ id })
      },
    }
    const r = await sortVideos(repo, [video({ id: 'a', title: 'Glycolysis' }), video({ id: 'b', title: 'Vlog' }), video({ id: 'c', category_codes: ['5A'] }), video({ id: 'd', tag_source: 'you' })])
    expect(r).toEqual({ sorted: 1, none: 1 })
    expect(sent[0]).toHaveLength(2)
    expect(sent[0][0].text).toContain('YouTube video title: Glycolysis')
    expect(saved).toEqual({ a: ['1D'] })
    expect(videoSortText({ title: 'X', channel: null, playlist_title: 'P', description: null })).toBe('YouTube video title: X\nPlaylist: P')
  })

  it('groups by AAMC area and filters', () => {
    const vids = [video({ id: '1', category_codes: ['1D'], watched_at: 'x' }), video({ id: '2', category_codes: ['1D', '9A'] }), video({ id: '3', title: 'Unsorted thing' })]
    const g = groupByArea(vids)
    expect(g.map((x) => [x.code, x.videos.length, x.watched])).toEqual([['1D', 2, 1], ['9A', 1, 0]])
    expect(filterVideos(vids, { ...NO_FILTER, section: 'ps' }).map((v) => v.id)).toEqual(['2'])
    expect(filterVideos(vids, { ...NO_FILTER, section: 'unsorted' }).map((v) => v.id)).toEqual(['3'])
    expect(filterVideos(vids, { ...NO_FILTER, hideWatched: true }).map((v) => v.id)).toEqual(['2', '3'])
    expect(videoCounts(vids).get('1D')).toBe(2)
  })

  it('sizes a planner task from the real length', () => {
    const t = watchTask(video({ duration_s: 605, title: 'Glycolysis' }), '2026-12-10')
    expect(t).toMatchObject({ title: 'Watch: Glycolysis', task_type: 'video', estimated_minutes: 20, scheduled_date: '2026-12-10' })
    expect(watchTask(video({ duration_s: null }), '2026-12-10').estimated_minutes).toBeNull()
  })
})

class SortingRepo extends LocalRepository {
  override async tagSections(sections: SectionText[]): Promise<TagResult> {
    return { model: 'test', sections: sections.map((s, index) => ({ index, heading: null, codes: s.text.includes('Glycolysis') ? ['1D'] : ['10A'] })) }
  }
}

describe('Video library page', () => {
  it('adds a playlist, sorts it into AAMC areas, plays a video and marks it watched', async () => {
    localStorage.clear()
    const repo = new SortingRepo()
    render(
      <MemoryRouter initialEntries={['/videos']}>
        <AuthProvider><DataProvider repository={repo}><VideosPage signIn={async () => 'tok'} fetcher={fakeYouTube()} /></DataProvider></AuthProvider>
      </MemoryRouter>,
    )
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('YouTube links'), 'https://www.youtube.com/playlist?list=PLbio')
    await user.click(screen.getByRole('button', { name: 'Add from YouTube' }))
    expect(await screen.findByText(/Added 2 videos/)).toBeInTheDocument()
    expect(await screen.findByText(/Sorted 2\./)).toBeInTheDocument()
    expect(await screen.findByText('Principles of bioenergetics and fuel molecule metabolism')).toBeInTheDocument()
    expect(screen.getAllByText('AI guess').length).toBeGreaterThan(0)
    expect((await repo.listVideos()).map((v) => v.category_codes)).toEqual([['1D'], ['10A']])

    await user.click(screen.getByRole('button', { name: 'Play Glycolysis explained' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByTitle('Glycolysis explained')).toHaveAttribute('src', expect.stringContaining('youtube-nocookie.com/embed/aaaaaaaaaaa'))
    await user.click(within(dialog).getByRole('button', { name: /Mark watched/ }))
    await waitFor(async () => expect((await repo.listVideos()).find((v) => v.youtube_id === 'aaaaaaaaaaa')?.watched_at).toBeTruthy())
    await user.click(within(dialog).getByRole('button', { name: 'Close player' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: /Add to today/ })[0])
    await waitFor(async () => expect((await repo.listTasks()).some((t) => t.title === 'Watch: Glycolysis explained' && t.estimated_minutes === 20)).toBe(true))
  })

  it('lets you set the areas yourself', async () => {
    localStorage.clear()
    const repo = new LocalRepository()
    await repo.saveVideos([{ youtube_id: 'ccccccccccc', title: 'A lecture' }])
    render(
      <MemoryRouter initialEntries={['/videos']}>
        <AuthProvider><DataProvider repository={repo}><VideosPage signIn={async () => 'tok'} /></DataProvider></AuthProvider>
      </MemoryRouter>,
    )
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Set areas|Edit AAMC areas for A lecture/ }))
    await user.selectOptions(screen.getByLabelText('Add an AAMC area'), '5E')
    await user.click(screen.getByRole('button', { name: 'Save areas' }))
    await waitFor(async () => expect((await repo.listVideos())[0]).toMatchObject({ category_codes: ['5E'], tag_source: 'you' }))
  })

  it('lets you pick playlists from several channels at once', async () => {
    localStorage.clear()
    const repo = new SortingRepo()
    render(
      <MemoryRouter><AuthProvider><DataProvider repository={repo}><VideosPage signIn={async () => 'tok'} fetcher={fakeYouTube()} /></DataProvider></AuthProvider></MemoryRouter>,
    )
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('YouTube links'), 'https://www.youtube.com/@one https://www.youtube.com/@two')
    await user.click(screen.getByRole('button', { name: 'Add from YouTube' }))
    expect(await screen.findByText('@one channel')).toBeInTheDocument()
    expect(screen.getByText('@two channel')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Filter playlists'), 'mcat')
    expect(screen.queryByText('Cooking')).not.toBeInTheDocument()
    await user.click(screen.getByLabelText(/MCAT Biochemistry \(UC@one\)/))
    await user.click(screen.getByRole('button', { name: /Add 1 selected/ }))
    expect(await screen.findByText(/Added 2 videos from @one channel, @two channel/)).toBeInTheDocument()
    expect(await repo.listVideos()).toHaveLength(2)
  })

  it('saves a video once when picked playlists overlap', async () => {
    localStorage.clear()
    const repo = new LocalRepository()
    const saved = await repo.saveVideos([
      { youtube_id: 'aaaaaaaaaaa', title: 'Glycolysis', playlist_title: 'MCAT Biochemistry' },
      { youtube_id: 'aaaaaaaaaaa', title: 'Glycolysis', playlist_title: 'MCAT Master Playlist' },
    ])
    expect(saved).toHaveLength(1)
    expect((await repo.listVideos())[0].playlist_title).toBe('MCAT Biochemistry')
    expect(uniqueVideos([{ youtube_id: 'x' }, { youtube_id: 'y' }, { youtube_id: 'x' }])).toHaveLength(2)
  })

  it('rejects links that are not YouTube', async () => {
    localStorage.clear()
    render(
      <MemoryRouter><AuthProvider><DataProvider repository={new LocalRepository()}><VideosPage signIn={async () => 'tok'} /></DataProvider></AuthProvider></MemoryRouter>,
    )
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText('YouTube links'), 'https://example.com/video')
    await user.click(screen.getByRole('button', { name: 'Add from YouTube' }))
    expect(await screen.findByText(/aren't YouTube/)).toBeInTheDocument()
  })
})

const NOTES: VideoNotes = {
  summary: ['Glycolysis splits glucose into two pyruvate.'],
  key_points: [{ t: 75, point: 'Hexokinase traps glucose.' }],
  terms: [{ term: 'Hexokinase', definition: 'Adds a phosphate to glucose.' }],
  questions: [{ stem: 'Net ATP from glycolysis?', options: ['1', '2', '3', '4'], answer: 1, explanation: 'Four made, two spent.' }],
  not_covered: '',
}

describe('video notes', () => {
  it('turns notes into labelled flashcards in a Videos deck', () => {
    const v = video({ title: 'Glycolysis', playlist_title: 'Khan MCAT::Bio', category_codes: ['1D'] })
    expect(videoDeck(v)).toBe('Videos::Khan MCAT:Bio')
    expect(formatTime(75)).toBe('1:15')
    expect(formatTime(3725)).toBe('1:02:05')
    const terms = notesToCards(v, NOTES)
    expect(terms).toEqual([expect.objectContaining({ front: 'Hexokinase', back: 'Adds a phosphate to glucose.', source: 'ai', source_ref: 'video:aaaaaaaaaaa', category_code: '1D', deck: 'Videos::Khan MCAT:Bio' })])
    expect(terms[0].extra).toMatch(/AI card from the video "Glycolysis"/)
    const all = notesToCards(v, NOTES, { questions: true })
    expect(all).toHaveLength(2)
    expect(all[1].front).toMatch(/B\. 2/)
    expect(all[1].back).toMatch(/^B\. 2/)
  })

  it('makes notes from a pasted transcript, shows them, jumps to a time and makes cards', async () => {
    localStorage.clear()
    const sent: { transcript?: string }[] = []
    class NotesRepo extends LocalRepository {
      override async makeVideoNotes(v: Video, transcript?: string) {
        sent.push({ transcript })
        return this.updateVideo(v.id, { notes: NOTES, notes_model: 'test-model', notes_from: 'transcript', notes_at: new Date().toISOString() })
      }
    }
    const repo = new NotesRepo()
    await repo.saveVideos([{ youtube_id: 'ddddddddddd', title: 'Glycolysis', duration_s: 600 }])
    render(
      <MemoryRouter initialEntries={['/videos?play=ddddddddddd']}>
        <AuthProvider><DataProvider repository={repo}><VideosPage signIn={async () => 'tok'} /></DataProvider></AuthProvider>
      </MemoryRouter>,
    )
    const user = userEvent.setup()
    await user.click(await screen.findByRole('button', { name: /Paste transcript instead/ }))
    await user.type(screen.getByLabelText('Video transcript'), '0:00 Today glycolysis')
    await user.click(screen.getByRole('button', { name: /Make notes from transcript/ }))
    expect(await screen.findByText('AI notes from the transcript')).toBeInTheDocument()
    expect(sent).toEqual([{ transcript: '0:00 Today glycolysis' }])
    expect(screen.getByText('Glycolysis splits glucose into two pyruvate.')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Jump to 1:15' }))
    expect(screen.getByTitle('Glycolysis').getAttribute('src')).toMatch(/start=75.*autoplay=1/)

    await user.click(screen.getByRole('button', { name: 'Hexokinase' }))
    expect(screen.getByText('Adds a phosphate to glucose.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /B\. 2/ }))
    expect(screen.getByText(/Four made, two spent/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /Make 2 flashcards/ }))
    expect(await screen.findByRole('button', { name: /Added 2 cards/ })).toBeInTheDocument()
    const cards = await repo.listFlashcards()
    expect(cards.map((c) => c.deck)).toEqual(['Videos::Lectures', 'Videos::Lectures'])
  })
})
