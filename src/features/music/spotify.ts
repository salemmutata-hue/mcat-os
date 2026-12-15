import { useEffect, useSyncExternalStore } from 'react'
import type { Repository } from '@/data/repository'
import { savePreference } from '@/lib/preferences'

/**
 * Spotify music while you study, through Spotify's own embed player (no
 * login to MCAT OS, no developer app, free). Only links you paste are saved:
 * kind + id + your label. Spotify decides what plays: signed in to Spotify
 * in this browser you get full songs, otherwise 30-second previews.
 */
export const SPOTIFY_KINDS = ['playlist', 'album', 'track', 'artist', 'episode', 'show'] as const
export type SpotifyKind = (typeof SPOTIFY_KINDS)[number]
export interface SpotifyLink { kind: SpotifyKind; id: string }
export interface SavedMusic extends SpotifyLink { label: string }

const ID = /^[A-Za-z0-9]{22}$/
const isKind = (k: string): k is SpotifyKind => (SPOTIFY_KINDS as readonly string[]).includes(k)

/** Understands open.spotify.com links (with or without /intl-xx/ or /embed/) and spotify: URIs. */
export function parseSpotifyLink(raw: string): SpotifyLink | null {
  const text = raw.trim()
  const uri = /^spotify:([a-z]+):([A-Za-z0-9]{22})$/.exec(text)
  if (uri) return isKind(uri[1]) ? { kind: uri[1], id: uri[2] } : null
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
  } catch {
    return null
  }
  if (url.hostname !== 'open.spotify.com' && url.hostname !== 'play.spotify.com') return null
  const parts = url.pathname.split('/').filter(Boolean).filter((p) => p !== 'embed' && !/^intl-[a-z-]+$/i.test(p))
  const [kind, id] = parts
  return kind && id && isKind(kind) && ID.test(id) ? { kind, id } : null
}

export const keyOf = (l: SpotifyLink) => `${l.kind}:${l.id}`
export const openUrl = (l: SpotifyLink) => `https://open.spotify.com/${l.kind}/${l.id}`
export const embedUrl = (l: SpotifyLink) => `https://open.spotify.com/embed/${l.kind}/${l.id}?utm_source=generator`

/** Spotify's own study playlists (Spotify-made, public), offered as a start. */
export const SUGGESTED: SavedMusic[] = [
  { kind: 'playlist', id: '37i9dQZF1DWZeKCadgRdKQ', label: 'Deep Focus' },
  { kind: 'playlist', id: '37i9dQZF1DWWQRwui0ExPn', label: 'lofi beats' },
  { kind: 'playlist', id: '37i9dQZF1DX4sWSpwq3LiO', label: 'Peaceful Piano' },
  { kind: 'playlist', id: '37i9dQZF1DWXLeA8Omikj7', label: 'Brain Food' },
]

export const KIND_LABEL: Record<SpotifyKind, string> = {
  playlist: 'Playlist', album: 'Album', track: 'Song', artist: 'Artist', episode: 'Podcast episode', show: 'Podcast',
}

export interface MusicState { v: 1; at: number; saved: SavedMusic[]; last: string | null }

const KEY = 'mcat-os:music'
const MAX_SAVED = 30
const empty = (): MusicState => ({ v: 1, at: 0, saved: [], last: null })
const isSaved = (x: unknown): x is SavedMusic => {
  const s = x as SavedMusic
  return !!s && typeof s === 'object' && isKind(s.kind) && ID.test(s.id) && typeof s.label === 'string'
}
export const isMusicState = (x: unknown): x is MusicState =>
  !!x && typeof x === 'object' && (x as MusicState).v === 1 && Array.isArray((x as MusicState).saved) && (x as MusicState).saved.every(isSaved)

function read(): MusicState {
  try {
    const raw = localStorage.getItem(KEY)
    const p = raw ? JSON.parse(raw) : null
    return isMusicState(p) ? p : empty()
  } catch {
    return empty()
  }
}

let current: MusicState | null = null
const listeners = new Set<() => void>()
const get = () => (current ??= read())
function set(s: MusicState) {
  current = s
  localStorage.setItem(KEY, JSON.stringify(s))
  listeners.forEach((l) => l())
}

/** Clears the in-memory copy (tests). */
export function resetMusic() {
  current = null
}

export function useMusic(): MusicState {
  return useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, get, get)
}

/** Adds (or relabels) a link at the top of your list. */
export function withSaved(s: MusicState, item: SavedMusic, at = Date.now()): MusicState {
  const rest = s.saved.filter((x) => keyOf(x) !== keyOf(item))
  return { ...s, at, saved: [{ kind: item.kind, id: item.id, label: item.label.trim().slice(0, 60) || KIND_LABEL[item.kind] }, ...rest].slice(0, MAX_SAVED) }
}
export function withoutSaved(s: MusicState, key: string, at = Date.now()): MusicState {
  return { ...s, at, saved: s.saved.filter((x) => keyOf(x) !== key), last: s.last === key ? null : s.last }
}
export function withLast(s: MusicState, key: string | null, at = Date.now()): MusicState {
  return { ...s, at, last: key }
}

let saveTimer: number | undefined
export function updateMusic(repo: Repository | null, change: (s: MusicState) => MusicState) {
  const next = change(get())
  set(next)
  if (!repo) return
  window.clearTimeout(saveTimer)
  saveTimer = window.setTimeout(() => {
    savePreference(repo, 'music', next).catch(() => undefined)
  }, 600)
}

/** On sign-in, take the profile's copy when it is newer than this device's. */
export function useSyncMusic(repo: Repository | null) {
  useEffect(() => {
    if (!repo) return
    let live = true
    repo.getProfile().then((p) => {
      if (!live) return
      const theirs = (p?.preferences as { music?: unknown } | undefined)?.music
      if (isMusicState(theirs) && theirs.at > get().at) set(theirs)
    }, () => undefined)
    return () => { live = false }
  }, [repo])
}
