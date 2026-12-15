import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { MusicDock } from '@/features/music/MusicDock'
import { embedUrl, isMusicState, parseSpotifyLink, resetMusic, withLast, withoutSaved, withSaved, type MusicState } from '@/features/music/spotify'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => { localStorage.clear(); resetMusic() })

const ID = '37i9dQZF1DWZeKCadgRdKQ'

describe('Spotify links', () => {
  it('understands share links, intl and embed links, and spotify: URIs', () => {
    expect(parseSpotifyLink(`https://open.spotify.com/playlist/${ID}?si=abc123`)).toEqual({ kind: 'playlist', id: ID })
    expect(parseSpotifyLink(`open.spotify.com/intl-fr/album/${ID}`)).toEqual({ kind: 'album', id: ID })
    expect(parseSpotifyLink(`https://open.spotify.com/embed/track/${ID}`)).toEqual({ kind: 'track', id: ID })
    expect(parseSpotifyLink(`spotify:artist:${ID}`)).toEqual({ kind: 'artist', id: ID })
  })

  it('rejects other sites, unknown kinds and bad ids', () => {
    expect(parseSpotifyLink(`https://evil.example/playlist/${ID}`)).toBeNull()
    expect(parseSpotifyLink(`https://open.spotify.com/user/${ID}`)).toBeNull()
    expect(parseSpotifyLink('https://open.spotify.com/playlist/short')).toBeNull()
    expect(parseSpotifyLink('not a link')).toBeNull()
  })

  it('builds the embed address', () => {
    expect(embedUrl({ kind: 'playlist', id: ID })).toBe(`https://open.spotify.com/embed/playlist/${ID}?utm_source=generator`)
  })
})

describe('saved music', () => {
  it('adds to the top without duplicates, names unnamed links, and forgets removed ones', () => {
    let s: MusicState = { v: 1, at: 0, saved: [], last: null }
    s = withSaved(s, { kind: 'playlist', id: ID, label: '' }, 1)
    s = withSaved(s, { kind: 'album', id: 'A'.repeat(22), label: 'Rain' }, 2)
    s = withSaved(s, { kind: 'playlist', id: ID, label: 'Focus mix' }, 3)
    expect(s.saved.map((x) => x.label)).toEqual(['Focus mix', 'Rain'])
    s = withLast(s, `playlist:${ID}`, 4)
    s = withoutSaved(s, `playlist:${ID}`, 5)
    expect(s.saved).toHaveLength(1)
    expect(s.last).toBeNull()
    expect(isMusicState(s)).toBe(true)
    expect(isMusicState({ v: 1, saved: [{ kind: 'user', id: ID, label: 'x' }] })).toBe(false)
  })
})

describe('music player', () => {
  const show = () => render(
    <ThemeProvider><AuthProvider><DataProvider repository={new LocalRepository()}><MemoryRouter><MusicDock /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
  )

  it('plays a pasted link, keeps it mounted when minimized, and stops when turned off', () => {
    show()
    fireEvent.click(screen.getByRole('button', { name: 'Open the music player' }))
    fireEvent.change(screen.getByLabelText('Paste a Spotify link'), { target: { value: 'https://youtube.com/watch?v=x' } })
    fireEvent.click(screen.getByRole('button', { name: /Play$/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('not a Spotify link')

    fireEvent.change(screen.getByLabelText('Paste a Spotify link'), { target: { value: `https://open.spotify.com/playlist/${ID}?si=1` } })
    fireEvent.change(screen.getByLabelText('Name (optional)'), { target: { value: 'My MCAT mix' } })
    fireEvent.click(screen.getByRole('button', { name: /Play$/ }))
    expect(screen.getByTitle('Spotify: My MCAT mix')).toHaveAttribute('src', expect.stringContaining(`/embed/playlist/${ID}`))
    expect(screen.queryByLabelText('Paste a Spotify link')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Change music/ }))
    expect(screen.getByRole('button', { name: 'Play My MCAT mix' })).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('mcat-os:music')!).saved[0].label).toBe('My MCAT mix')

    fireEvent.click(screen.getByRole('button', { name: 'Minimize (keeps playing)' }))
    expect(screen.getByTitle('Spotify: My MCAT mix')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Change music/ })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Turn music off' }))
    expect(screen.queryByTitle('Spotify: My MCAT mix')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open the music player' })).toBeInTheDocument()
  })

  it("offers Spotify's study playlists", () => {
    show()
    fireEvent.click(screen.getByRole('button', { name: 'Open the music player' }))
    fireEvent.click(screen.getByRole('button', { name: 'Deep Focus' }))
    expect(screen.getByTitle('Spotify: Deep Focus')).toBeInTheDocument()
  })
})
