/**
 * YouTube Data API v3 from the browser, signed in with Google (read-only
 * YouTube scope; no API key, free daily quota). Only real details from
 * YouTube are used: titles, channels, playlists, lengths and thumbnails.
 */
import type { NewVideo } from '@/data/types'
import { env } from './env'
import { requestGoogleToken } from './googleDrive'

export const YOUTUBE_SCOPE = 'https://www.googleapis.com/auth/youtube.readonly'
const API = 'https://www.googleapis.com/youtube/v3'
/** Most videos one import brings in (a big channel can have thousands). */
export const MAX_IMPORT = 500
/** Most playlists loaded per channel (50 per page, 1 quota unit each). */
export const MAX_PLAYLISTS = 1000

export type YouTubeLink =
  | { kind: 'video'; id: string; playlist?: string }
  | { kind: 'playlist'; id: string }
  | { kind: 'channel'; handle?: string; id?: string; user?: string }

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/

/** Understands video, Shorts, youtu.be, playlist and channel links (and a bare video id). */
export function parseYouTubeLink(raw: string): YouTubeLink | null {
  const text = raw.trim()
  if (VIDEO_ID.test(text)) return { kind: 'video', id: text }
  let url: URL
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`)
  } catch {
    return null
  }
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, '')
  const parts = url.pathname.split('/').filter(Boolean)
  const list = url.searchParams.get('list') ?? undefined
  if (host === 'youtu.be') return parts[0] && VIDEO_ID.test(parts[0]) ? { kind: 'video', id: parts[0], playlist: list } : null
  if (host !== 'youtube.com' && host !== 'youtube-nocookie.com') return null
  const v = url.searchParams.get('v')
  if (parts[0] === 'watch' && v && VIDEO_ID.test(v)) return { kind: 'video', id: v, playlist: list }
  if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1] && VIDEO_ID.test(parts[1])) return { kind: 'video', id: parts[1] }
  if (parts[0] === 'playlist' && list) return { kind: 'playlist', id: list }
  if (parts[0]?.startsWith('@')) return { kind: 'channel', handle: decodeURIComponent(parts[0]) }
  if (parts[0] === 'channel' && parts[1]) return { kind: 'channel', id: parts[1] }
  if ((parts[0] === 'c' || parts[0] === 'user') && parts[1]) return { kind: 'channel', user: parts[1] }
  return null
}

/** "PT1H2M3S" → 3723 seconds. */
export function parseDuration(iso: string | undefined | null): number | null {
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/.exec(iso ?? '')
  if (!m) return null
  const [d, h, min, s] = m.slice(1).map((x) => Number(x ?? 0))
  return d * 86400 + h * 3600 + min * 60 + s
}

/** 3723 → "1:02:03", 95 → "1:35". */
export function formatDuration(s: number | null | undefined): string {
  if (s == null) return ''
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

export class YouTubeError extends Error {
  status?: number
  constructor(message: string, status?: number) {
    super(message)
    this.name = 'YouTubeError'
    this.status = status
  }
}

type Fetch = typeof fetch

/** Plain-language messages for YouTube's errors. */
export function youTubeErrorMessage(status: number, reason: string | undefined, message: string | undefined): string {
  if (reason === 'accessNotConfigured' || /has not been used|is disabled/i.test(message ?? '')) {
    return 'The YouTube Data API is not turned on for the MCAT OS Google project yet. In Google Cloud → APIs & Services → Library, search "YouTube Data API v3" and click Enable, then try again.'
  }
  if (reason === 'quotaExceeded' || reason === 'dailyLimitExceeded') return "YouTube's free daily limit for this app is used up. It resets at midnight Pacific time; try again tomorrow."
  if (status === 401) return 'Your Google sign-in expired. Try again to sign in.'
  if (status === 403) return `YouTube refused the request${message ? `: ${message}` : '.'}`
  if (status === 404 || reason === 'playlistNotFound' || reason === 'channelNotFound') return 'YouTube could not find that. Is the playlist or channel public?'
  return `YouTube error ${status}${message ? `: ${message}` : ''}`
}

export class YouTubeClient {
  private token: string
  private fetcher: Fetch
  constructor(token: string, fetcher?: Fetch) {
    this.token = token
    // Wrap the browser's fetch: called as this.fetcher(), a bare reference
    // would run with the client as `this` and fail with "Illegal invocation".
    this.fetcher = fetcher ?? ((input, init) => fetch(input, init))
  }

  private async get<T>(path: string, params: Record<string, string>): Promise<T> {
    const q = new URLSearchParams(params).toString()
    const res = await this.fetcher(`${API}/${path}?${q}`, { headers: { Authorization: `Bearer ${this.token}` } })
    const json = (await res.json().catch(() => ({}))) as { error?: { message?: string; errors?: { reason?: string }[] } }
    if (!res.ok) throw new YouTubeError(youTubeErrorMessage(res.status, json.error?.errors?.[0]?.reason, json.error?.message), res.status)
    return json as T
  }

  /** Full details for up to any number of video ids (50 per call). */
  async videos(ids: string[]): Promise<NewVideo[]> {
    const out: NewVideo[] = []
    for (let i = 0; i < ids.length; i += 50) {
      const r = await this.get<{ items?: YtVideo[] }>('videos', { part: 'snippet,contentDetails', id: ids.slice(i, i + 50).join(','), maxResults: '50' })
      for (const it of r.items ?? []) out.push(toVideo(it))
    }
    return out
  }

  async playlistInfo(id: string): Promise<{ id: string; title: string; channel: string | null; count: number | null } | null> {
    const r = await this.get<{ items?: YtPlaylist[] }>('playlists', { part: 'snippet,contentDetails', id })
    const p = r.items?.[0]
    return p ? { id: p.id, title: p.snippet?.title ?? 'Playlist', channel: p.snippet?.channelTitle ?? null, count: p.contentDetails?.itemCount ?? null } : null
  }

  /** Video ids in a playlist, in its order (up to `max`). */
  async playlistVideoIds(id: string, max = MAX_IMPORT): Promise<{ ids: string[]; more: boolean }> {
    const ids: string[] = []
    let pageToken: string | undefined
    do {
      const r = await this.get<{ items?: { contentDetails?: { videoId?: string } }[]; nextPageToken?: string }>('playlistItems', {
        part: 'contentDetails',
        playlistId: id,
        maxResults: '50',
        ...(pageToken ? { pageToken } : {}),
      })
      for (const it of r.items ?? []) if (it.contentDetails?.videoId) ids.push(it.contentDetails.videoId)
      pageToken = r.nextPageToken
    } while (pageToken && ids.length < max)
    return { ids: ids.slice(0, max), more: Boolean(pageToken) || ids.length > max }
  }

  /** A channel's name, uploads playlist and its own playlists (courses are usually playlists). */
  async channel(link: Extract<YouTubeLink, { kind: 'channel' }>): Promise<ChannelInfo> {
    const params: Record<string, string> = { part: 'snippet,contentDetails' }
    if (link.id) params.id = link.id
    else if (link.handle) params.forHandle = link.handle
    else if (link.user) params.forUsername = link.user
    const r = await this.get<{ items?: YtChannel[] }>('channels', params)
    let c = r.items?.[0]
    if (!c && link.user) {
      // Old /c/ names aren't usernames; try them as a handle.
      const r2 = await this.get<{ items?: YtChannel[] }>('channels', { part: 'snippet,contentDetails', forHandle: `@${link.user}` })
      c = r2.items?.[0]
    }
    if (!c) throw new YouTubeError('YouTube could not find that channel. Check the link.', 404)
    const playlists: PlaylistSummary[] = []
    let pageToken: string | undefined
    let total: number | null = null
    do {
      const p = await this.get<{ items?: YtPlaylist[]; nextPageToken?: string; pageInfo?: { totalResults?: number } }>('playlists', { part: 'snippet,contentDetails', channelId: c.id, maxResults: '50', ...(pageToken ? { pageToken } : {}) })
      total ??= p.pageInfo?.totalResults ?? null
      for (const it of p.items ?? []) playlists.push({ id: it.id, title: it.snippet?.title ?? 'Playlist', count: it.contentDetails?.itemCount ?? null })
      pageToken = p.nextPageToken
    } while (pageToken && playlists.length < MAX_PLAYLISTS)
    return { id: c.id, title: c.snippet?.title ?? 'Channel', uploads: c.contentDetails?.relatedPlaylists?.uploads ?? null, playlists, total: Math.max(total ?? 0, playlists.length) }
  }
}

export interface PlaylistSummary {
  id: string
  title: string
  count: number | null
}
export interface ChannelInfo {
  id: string
  title: string
  uploads: string | null
  playlists: PlaylistSummary[]
  /** How many public playlists the channel has (may be more than were loaded). */
  total: number
}

interface YtThumbs { [k: string]: { url?: string } | undefined }
interface YtVideo {
  id: string
  snippet?: { title?: string; description?: string; channelTitle?: string; channelId?: string; publishedAt?: string; thumbnails?: YtThumbs }
  contentDetails?: { duration?: string }
}
interface YtPlaylist {
  id: string
  snippet?: { title?: string; channelTitle?: string }
  contentDetails?: { itemCount?: number }
}
interface YtChannel {
  id: string
  snippet?: { title?: string }
  contentDetails?: { relatedPlaylists?: { uploads?: string } }
}

function bestThumb(t: YtThumbs | undefined): string | null {
  for (const k of ['medium', 'high', 'standard', 'default']) {
    const u = t?.[k]?.url
    if (u && u.startsWith('https://')) return u
  }
  return null
}

function toVideo(it: YtVideo): NewVideo {
  return {
    youtube_id: it.id,
    title: (it.snippet?.title ?? 'Untitled video').slice(0, 300) || 'Untitled video',
    channel: it.snippet?.channelTitle?.slice(0, 200) ?? null,
    channel_id: it.snippet?.channelId?.slice(0, 64) ?? null,
    published_at: it.snippet?.publishedAt ?? null,
    description: it.snippet?.description ? it.snippet.description.slice(0, 5000) : null,
    thumbnail_url: bestThumb(it.snippet?.thumbnails),
    duration_s: parseDuration(it.contentDetails?.duration),
  }
}

/**
 * One entry per video: the same video often sits in several playlists (a
 * "master" playlist and a subject one). The first one listed wins, so put
 * the most specific playlists first.
 */
export function uniqueVideos<T extends { youtube_id: string }>(videos: T[]): T[] {
  const seen = new Set<string>()
  return videos.filter((v) => (seen.has(v.youtube_id) ? false : (seen.add(v.youtube_id), true)))
}

/** Puts playlist details and order on videos from a playlist. */
export function inPlaylist(videos: NewVideo[], order: string[], playlist: { id: string; title: string }): NewVideo[] {
  const pos = new Map(order.map((id, i) => [id, i]))
  return videos.map((v) => ({ ...v, playlist_id: playlist.id.slice(0, 64), playlist_title: playlist.title.slice(0, 300), position: pos.get(v.youtube_id) ?? null }))
}

/** Embedded player URL (privacy-enhanced mode: no YouTube cookies until you press play). */
export function embedUrl(youtubeId: string, start = 0): string {
  return `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1${start > 0 ? `&start=${Math.floor(start)}` : ''}`
}

export function watchUrl(youtubeId: string): string {
  return `https://www.youtube.com/watch?v=${youtubeId}`
}

/* ---- sign-in (kept for the hour, like Drive) ---- */
const MAX_AGE_MS = 50 * 60 * 1000
let cached: { value: string; at: number } | null = null

export function cachedYouTubeToken(): string | null {
  return cached && Date.now() - cached.at < MAX_AGE_MS ? cached.value : null
}

/** Opens Google sign-in for read-only YouTube access. Call it from a click. */
export async function signInToYouTube(request: (clientId: string, scope: string) => Promise<string> = requestGoogleToken): Promise<string> {
  const fresh = cachedYouTubeToken()
  if (fresh) return fresh
  const value = await request(env.googleClientId, YOUTUBE_SCOPE)
  cached = { value, at: Date.now() }
  return value
}

export function forgetYouTubeToken() {
  cached = null
}
