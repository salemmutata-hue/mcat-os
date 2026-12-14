import { CalendarPlus, Check, ExternalLink, Pencil, Play, Sparkles, Trash2, X, MonitorPlay } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Input, PageHeader, Spinner } from '@/components/ui'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import { EXAM_SECTIONS } from '@/data/catalog'
import { CARS_SKILLS, CONTENT_CATEGORIES, categoryTitle, type SectionId } from '@/data/curriculum'
import type { NewVideo, Video } from '@/data/types'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { uniqueVideos, embedUrl, formatDuration, inPlaylist, MAX_IMPORT, parseYouTubeLink, signInToYouTube, watchUrl, YouTubeClient, type ChannelInfo } from '@/lib/youtube'
import { VideoNotesPanel } from './VideoNotesPanel'
import { channelsOf, filterVideos, groupByArea, NO_FILTER, sortVideos, watchTask, type VideoFilter } from './videos'

interface Deps {
  /** For tests: sign-in and fetch stand-ins. */
  signIn?: () => Promise<string>
  fetcher?: typeof fetch
}

/** /videos — YouTube lessons sorted into AAMC areas, played inside the app. */
export function VideosPage({ signIn = () => signInToYouTube(), fetcher }: Deps = {}) {
  const { repo } = useData()
  const videosQ = useRepoQuery('videos', (r) => r.listVideos())
  const videos = useMemo(() => videosQ.data ?? [], [videosQ.data])
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState<VideoFilter>(NO_FILTER)
  const [view, setView] = useState<'area' | 'playlist'>('area')
  const [sortState, setSortState] = useState<{ busy: boolean; label?: string; error?: string; done?: string }>({ busy: false })
  const save = useMutation((r, list: NewVideo[]) => r.saveVideos(list))
  const playing = videos.find((v) => v.youtube_id === params.get('play')) ?? null

  const shown = filterVideos(videos, filter)
  const unsorted = videos.filter((v) => v.category_codes.length === 0 && v.tag_source !== 'you')
  const channels = channelsOf(videos)

  async function runSort(list: Video[]) {
    setSortState({ busy: true, label: `Sorting ${list.length} video${list.length === 1 ? '' : 's'} into AAMC areas…` })
    try {
      const r = await sortVideos(repo, list, {
        onProgress: (done, total) => setSortState({ busy: true, label: `Sorted ${done} of ${total}…` }),
        onStep: (label) => setSortState({ busy: true, label }),
      })
      setSortState({ busy: false, done: `Sorted ${r.sorted}.${r.none ? ` ${r.none} didn't look like MCAT content; sort those yourself if they are.` : ''}` })
    } catch (e) {
      setSortState({ busy: false, error: e instanceof Error ? e.message : String(e) })
    } finally {
      videosQ.reload()
    }
  }

  async function imported(list: NewVideo[]) {
    const saved = await save.run(list)
    if (saved?.length) {
      const fresh = saved.filter((v) => v.category_codes.length === 0 && v.tag_source !== 'you')
      if (fresh.length) await runSort(fresh)
    }
    return saved
  }

  function play(v: Video | null) {
    const next = new URLSearchParams(params)
    if (v) next.set('play', v.youtube_id)
    else next.delete('play')
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader title="Video library" description="YouTube lessons (single videos, playlists or whole channels) sorted into AAMC areas like your book pages, played right here." />
      <div className="space-y-6">
        <AddVideos signIn={signIn} fetcher={fetcher} saving={save.pending} saveError={save.error} onImport={imported} />

        {sortState.busy && <Alert tone="info"><span className="inline-flex items-center gap-2"><Spinner label="" /> {sortState.label}</span></Alert>}
        {sortState.error && <Alert tone="error" title="Sorting stopped">{sortState.error}</Alert>}
        {sortState.done && <Alert tone="success">{sortState.done}</Alert>}
        {videosQ.error && <Alert tone="error">{videosQ.error.message}</Alert>}

        {videosQ.loading && !videosQ.data ? (
          <Spinner label="Loading videos" />
        ) : videos.length === 0 ? (
          <EmptyState icon={<MonitorPlay className="size-6" />} title="No videos yet">
            Paste a YouTube video, playlist or channel link above. Course playlists (for example a channel's MCAT series) keep their order.
          </EmptyState>
        ) : (
          <>
            <Filters filter={filter} setFilter={setFilter} channels={channels} view={view} setView={setView} counts={{ all: videos.length, unsorted: videos.filter((v) => v.category_codes.length === 0).length }} />
            {unsorted.length > 0 && !sortState.busy && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                {unsorted.length} video{unsorted.length === 1 ? ' is' : 's are'} not sorted yet.
                <Button size="sm" variant="secondary" onClick={() => runSort(unsorted)}><Sparkles className="size-4" /> Sort into AAMC areas</Button>
              </div>
            )}
            {shown.length === 0 ? (
              <p className="text-sm text-muted">No videos match these filters.</p>
            ) : view === 'area' && filter.section !== 'unsorted' ? (
              <AreaView videos={shown} section={filter.section} onPlay={play} />
            ) : (
              <PlaylistView videos={shown} onPlay={play} />
            )}
          </>
        )}
      </div>
      {playing && <Player v={playing} onClose={() => play(null)} />}
    </>
  )
}

function AddVideos({ signIn, fetcher, saving, saveError, onImport }: { signIn: () => Promise<string>; fetcher?: typeof fetch; saving: boolean; saveError: string | null; onImport: (v: NewVideo[]) => Promise<Video[] | undefined> }) {
  const [text, setText] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [channels, setChannels] = useState<ChannelInfo[]>([])
  const [playlistFilter, setPlaylistFilter] = useState('')
  const [picked, setPicked] = useState<Set<string>>(new Set())

  async function client() {
    return new YouTubeClient(await signIn(), fetcher)
  }

  async function fromPlaylist(yt: YouTubeClient, id: string, title?: string): Promise<{ videos: NewVideo[]; more: boolean }> {
    const info = (await yt.playlistInfo(id)) ?? { id, title: title ?? 'Playlist', channel: null, count: null }
    setBusy(`Reading "${info.title}"…`)
    const { ids, more } = await yt.playlistVideoIds(id)
    return { videos: inPlaylist(await yt.videos(ids), ids, info), more }
  }

  async function add() {
    setError(null)
    setDone(null)
    const lines = text.split(/[\s,]+/).filter(Boolean)
    const links = lines.map(parseYouTubeLink)
    const bad = lines.filter((_, i) => !links[i])
    if (lines.length === 0) return setError('Paste at least one YouTube link.')
    if (bad.length) return setError(`These aren't YouTube video, playlist or channel links: ${bad.slice(0, 3).join(', ')}`)
    try {
      setBusy('Signing in to YouTube…')
      const yt = await client()
      const out: NewVideo[] = []
      let capped = false
      const singles: string[] = []
      const found: ChannelInfo[] = []
      for (const l of links) {
        if (!l) continue
        if (l.kind === 'video') singles.push(l.id)
        else if (l.kind === 'playlist') {
          const r = await fromPlaylist(yt, l.id)
          out.push(...r.videos)
          capped ||= r.more
        } else {
          setBusy(`Reading channel ${found.length + 1}…`)
          found.push(await yt.channel(l))
        }
      }
      if (found.length) {
        setChannels(found)
        setPicked(new Set())
        setPlaylistFilter('')
      }
      if (singles.length) out.push(...(await yt.videos(singles)))
      if (out.length) {
        setBusy(`Saving ${out.length} video${out.length === 1 ? '' : 's'}…`)
        const saved = await onImport(out)
        if (saved) {
          setDone(`Added ${saved.length} video${saved.length === 1 ? '' : 's'}.${capped ? ` A playlist had more than ${MAX_IMPORT}; the first ${MAX_IMPORT} were added.` : ''}`)
          setText('')
        }
      } else if (!links.some((l) => l?.kind === 'channel')) setError('YouTube returned no videos for these links (private or removed?).')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }

  async function addFromChannel() {
    if (channels.length === 0 || picked.size === 0) return
    setError(null)
    const choices = new Map<string, string>()
    for (const c of channels) {
      if (c.uploads) choices.set(c.uploads, `${c.title}: all uploads`)
      for (const p of c.playlists) choices.set(p.id, p.title)
    }
    try {
      const yt = await client()
      const out: NewVideo[] = []
      // Smallest playlists first, so a video in both a subject playlist and a
      // big "master" playlist is filed under the subject one.
      const sizes = new Map(channels.flatMap((c) => c.playlists.map((p) => [p.id, p.count ?? Infinity] as const)))
      const ordered = [...picked].sort((a, b) => (sizes.get(a) ?? Infinity) - (sizes.get(b) ?? Infinity))
      for (const [n, id] of ordered.entries()) {
        setBusy(`Reading playlist ${n + 1} of ${ordered.length}…`)
        const r = await fromPlaylist(yt, id, choices.get(id))
        out.push(...r.videos)
      }
      const unique = uniqueVideos(out)
      out.length = 0
      out.push(...unique)
      setBusy(`Saving ${out.length} videos…`)
      const saved = await onImport(out)
      if (saved) {
        setDone(`Added ${saved.length} videos from ${channels.map((c) => c.title).join(', ')}.`)
        setChannels([])
        setText('')
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(null)
    }
  }

  return (
    <Card>
      <CardHeader title="Add videos" icon={<MonitorPlay className="size-4" />} description="Paste YouTube links: a video, a playlist (a whole course) or a channel (then pick its playlists). You sign in with Google (read-only)." />
      <CardBody className="space-y-3 pt-0">
        <textarea
          aria-label="YouTube links"
          className="min-h-20 w-full rounded-lg border border-line bg-surface p-2 text-sm"
          placeholder={'https://www.youtube.com/playlist?list=…\nhttps://www.youtube.com/@SomeChannel'}
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={add} disabled={Boolean(busy) || saving || !text.trim()}>{busy ?? 'Add from YouTube'}</Button>
        </div>
        {error && <Alert tone="error">{error}</Alert>}
        {saveError && <Alert tone="error">{saveError}</Alert>}
        {done && <Alert tone="success">{done}</Alert>}
        {channels.length > 0 && (
          <div className="space-y-2 rounded-lg border border-line p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-ink">Pick playlists to add</p>
              <button aria-label="Close channels" onClick={() => setChannels([])} className="text-muted hover:text-ink"><X className="size-4" /></button>
            </div>
            <Input aria-label="Filter playlists" placeholder="Filter playlists, e.g. MCAT" value={playlistFilter} onChange={(e) => setPlaylistFilter(e.target.value)} />
            <div className="max-h-80 space-y-3 overflow-y-auto text-sm">
              {channels.map((channel) => {
                const q = playlistFilter.trim().toLowerCase()
                const lists = channel.playlists.filter((p) => !q || p.title.toLowerCase().includes(q))
                return (
                  <div key={channel.id}>
                    <p className="mb-1 text-xs font-semibold text-muted">{channel.title}</p>
                    <ul className="space-y-1">
                      {channel.uploads && !q && (
                        <li><label className="flex items-center gap-2"><input type="checkbox" checked={picked.has(channel.uploads)} onChange={(e) => setPicked(toggle(picked, channel.uploads!, e.target.checked))} /> All uploads <span className="text-xs text-muted">(newest {MAX_IMPORT})</span></label></li>
                      )}
                      {lists.map((p) => (
                        <li key={p.id}>
                          <label className="flex items-center gap-2">
                            <input type="checkbox" checked={picked.has(p.id)} onChange={(e) => setPicked(toggle(picked, p.id, e.target.checked))} />
                            <span className="min-w-0 flex-1">{p.title}</span>
                            {p.count != null && <span className="text-xs text-muted">{p.count} videos</span>}
                          </label>
                        </li>
                      ))}
                      {lists.length === 0 && <li className="text-muted">{q ? `No playlist titles contain "${playlistFilter.trim()}".` : 'This channel has no public playlists.'}</li>}
                      {channel.total > channel.playlists.length && <li className="text-xs text-muted">Searched the first {channel.playlists.length} of {channel.total} playlists. Paste a playlist link directly to add one that isn't listed.</li>}
                      {q && lists.length === 0 && /khan/i.test(channel.title) && <li className="text-xs text-muted">Khan Academy names playlists by topic, not "MCAT", and its health lessons may be on its separate "Khan Academy Medicine" channel. Try a topic word (for example "amino acids" or "behavior"), or paste a playlist link from the MCAT course directly.</li>}
                    </ul>
                  </div>
                )
              })}
            </div>
            <Button size="sm" onClick={addFromChannel} disabled={picked.size === 0 || Boolean(busy)}>Add {picked.size || ''} selected</Button>
          </div>
        )}
      </CardBody>
    </Card>
  )
}

function toggle(s: Set<string>, id: string, on: boolean) {
  const n = new Set(s)
  if (on) n.add(id)
  else n.delete(id)
  return n
}

function Filters({ filter, setFilter, channels, view, setView, counts }: { filter: VideoFilter; setFilter: (f: VideoFilter) => void; channels: string[]; view: 'area' | 'playlist'; setView: (v: 'area' | 'playlist') => void; counts: { all: number; unsorted: number } }) {
  const chips: { id: VideoFilter['section']; label: string }[] = [
    { id: 'all', label: `All (${counts.all})` },
    ...EXAM_SECTIONS.map((s) => ({ id: s.id as SectionId, label: s.short })),
    ...(counts.unsorted ? [{ id: 'unsorted' as const, label: `Not sorted (${counts.unsorted})` }] : []),
  ]
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Section">
        {chips.map((c) => (
          <button key={c.id} role="radio" aria-checked={filter.section === c.id} onClick={() => setFilter({ ...filter, section: c.id })} className={cn('rounded-full border px-3 py-1 text-xs', filter.section === c.id ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:bg-surface-2')}>
            {c.label}
          </button>
        ))}
      </div>
      {channels.length > 1 && (
        <select aria-label="Channel" className="rounded-md border border-line bg-surface px-2 py-1 text-sm" value={filter.channel} onChange={(e) => setFilter({ ...filter, channel: e.target.value })}>
          <option value="">All channels</option>
          {channels.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      )}
      <div className="w-full sm:w-56"><Input aria-label="Search videos" placeholder="Search" value={filter.query} onChange={(e) => setFilter({ ...filter, query: e.target.value })} /></div>
      <label className="flex items-center gap-1 text-xs text-muted"><input type="checkbox" checked={filter.hideWatched} onChange={(e) => setFilter({ ...filter, hideWatched: e.target.checked })} /> Hide watched</label>
      <div className="ml-auto flex gap-1 text-xs" role="radiogroup" aria-label="Group by">
        {(['area', 'playlist'] as const).map((v) => (
          <button key={v} role="radio" aria-checked={view === v} onClick={() => setView(v)} className={cn('rounded-md border px-2 py-1', view === v ? 'border-primary text-primary' : 'border-line text-muted')}>
            {v === 'area' ? 'By AAMC area' : 'By playlist'}
          </button>
        ))}
      </div>
    </div>
  )
}

function AreaView({ videos, section, onPlay }: { videos: Video[]; section: VideoFilter['section']; onPlay: (v: Video) => void }) {
  const groups = groupByArea(videos, section)
  const unsorted = section === 'all' ? videos.filter((v) => v.category_codes.length === 0) : []
  return (
    <div className="space-y-3">
      {groups.map((g, i) => (
        <details key={g.code} open={i < 3} className="rounded-xl border border-line bg-surface">
          <summary className="flex cursor-pointer flex-wrap items-center gap-2 p-3">
            <Badge tone="accent">{g.code.replace('CARS-', 'CARS ')}</Badge>
            <span className="min-w-0 flex-1 text-sm font-medium text-ink">{g.title}</span>
            <span className="text-xs text-muted">{g.videos.length} video{g.videos.length === 1 ? '' : 's'} · {g.minutes} min · {g.watched} watched</span>
          </summary>
          <VideoGrid videos={g.videos} onPlay={onPlay} />
        </details>
      ))}
      {unsorted.length > 0 && (
        <details className="rounded-xl border border-line bg-surface">
          <summary className="cursor-pointer p-3 text-sm font-medium text-ink">Not sorted yet ({unsorted.length})</summary>
          <VideoGrid videos={unsorted} onPlay={onPlay} />
        </details>
      )}
    </div>
  )
}

function PlaylistView({ videos, onPlay }: { videos: Video[]; onPlay: (v: Video) => void }) {
  const groups = new Map<string, Video[]>()
  for (const v of videos) {
    const k = v.playlist_title ?? (v.channel ? `${v.channel} (single videos)` : 'Single videos')
    groups.set(k, [...(groups.get(k) ?? []), v])
  }
  return (
    <div className="space-y-3">
      {[...groups.entries()].map(([title, list], i) => (
        <details key={title} open={i < 3} className="rounded-xl border border-line bg-surface">
          <summary className="cursor-pointer p-3 text-sm font-medium text-ink">{title} <span className="text-xs font-normal text-muted">· {list.length} videos · {list.filter((v) => v.watched_at).length} watched</span></summary>
          <VideoGrid videos={list} onPlay={onPlay} />
        </details>
      ))}
    </div>
  )
}

function VideoGrid({ videos, onPlay }: { videos: Video[]; onPlay: (v: Video) => void }) {
  return (
    <ul className="grid gap-3 p-3 pt-0 sm:grid-cols-2 @5xl:grid-cols-3">
      {videos.map((v) => <VideoCard key={v.id} v={v} onPlay={onPlay} />)}
    </ul>
  )
}

const ALL_AREAS = [...CONTENT_CATEGORIES.map((c) => c.code), ...CARS_SKILLS.map((s) => s.code)]

function VideoCard({ v, onPlay }: { v: Video; onPlay: (v: Video) => void }) {
  const update = useMutation((r, u: Parameters<typeof r.updateVideo>[1]) => r.updateVideo(v.id, u))
  const plan = useMutation((r) => r.createTask(watchTask(v, todayKey())))
  const remove = useMutation((r) => r.deleteVideos([v.id]))
  const [editing, setEditing] = useState(false)
  const [planned, setPlanned] = useState(false)

  return (
    <li className={cn('flex min-w-0 flex-col overflow-hidden rounded-lg border border-line bg-surface', v.watched_at && 'opacity-75')}>
      <button onClick={() => onPlay(v)} className="group relative aspect-video w-full bg-surface-2" aria-label={`Play ${v.title}`}>
        {v.thumbnail_url ? <img src={v.thumbnail_url} alt="" loading="lazy" className="size-full object-cover" /> : <MonitorPlay className="m-auto size-8 text-muted" />}
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/20"><Play className="size-10 text-white opacity-0 drop-shadow transition group-hover:opacity-100" /></span>
        {v.duration_s != null && <span className="absolute right-1 bottom-1 rounded bg-black/75 px-1 text-xs text-white tabular-nums">{formatDuration(v.duration_s)}</span>}
        {v.watched_at && <span className="absolute top-1 left-1 rounded bg-primary px-1.5 text-xs text-white">Watched</span>}
      </button>
      <div className="flex flex-1 flex-col gap-2 p-2">
        <p className="line-clamp-2 text-sm font-medium text-ink">{v.title}</p>
        <p className="truncate text-xs text-muted">{[v.channel, v.playlist_title].filter(Boolean).join(' · ')}</p>
        <div className="flex flex-wrap items-center gap-1">
          {v.category_codes.map((c) => <span key={c} title={categoryTitle(c)}><Badge tone="accent">{c.replace('CARS-', 'CARS ')}</Badge></span>)}
          {v.tag_source === 'ai' && v.category_codes.length > 0 && <span className="text-[11px] text-muted" title="Guessed by AI from the title and description">AI guess</span>}
          <button onClick={() => setEditing(!editing)} className="text-xs text-primary hover:underline" aria-label={`Edit AAMC areas for ${v.title}`}><Pencil className="inline size-3" /> {v.category_codes.length ? 'Edit' : 'Set areas'}</button>
        </div>
        {editing && (
          <AreaEditor
            codes={v.category_codes}
            pending={update.pending}
            onSave={async (codes) => {
              if (await update.run({ category_codes: codes, tag_source: 'you' })) setEditing(false)
            }}
          />
        )}
        <div className="mt-auto flex flex-wrap gap-1">
          <Button size="sm" variant={v.watched_at ? 'secondary' : 'ghost'} onClick={() => update.run({ watched_at: v.watched_at ? null : new Date().toISOString() })} disabled={update.pending}>
            <Check className="size-4" /> {v.watched_at ? 'Watched' : 'Mark watched'}
          </Button>
          <Button size="sm" variant="ghost" onClick={async () => { if (await plan.run()) setPlanned(true) }} disabled={plan.pending || planned}>
            <CalendarPlus className="size-4" /> {planned ? 'In today’s plan' : 'Add to today'}
          </Button>
          <Button size="sm" variant="ghost" aria-label={`Remove ${v.title}`} onClick={() => remove.run()} disabled={remove.pending}><Trash2 className="size-4" /></Button>
        </div>
        {(update.error || plan.error || remove.error) && <Alert tone="error">{update.error ?? plan.error ?? remove.error}</Alert>}
      </div>
    </li>
  )
}

function AreaEditor({ codes, pending, onSave }: { codes: string[]; pending: boolean; onSave: (codes: string[]) => void }) {
  const [list, setList] = useState(codes)
  return (
    <div className="space-y-2 rounded-md border border-line p-2">
      <div className="flex flex-wrap gap-1">
        {list.map((c) => (
          <button key={c} onClick={() => setList(list.filter((x) => x !== c))} className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-xs text-accent" aria-label={`Remove ${c}`}>
            {c} <X className="size-3" />
          </button>
        ))}
        {list.length === 0 && <span className="text-xs text-muted">No areas</span>}
      </div>
      <select aria-label="Add an AAMC area" className="w-full rounded-md border border-line bg-surface px-2 py-1 text-xs" value="" onChange={(e) => e.target.value && !list.includes(e.target.value) && list.length < 6 && setList([...list, e.target.value])}>
        <option value="">Add an AAMC area…</option>
        {ALL_AREAS.map((c) => <option key={c} value={c}>{c} {categoryTitle(c)}</option>)}
      </select>
      <Button size="sm" onClick={() => onSave(list)} disabled={pending}>Save areas</Button>
    </div>
  )
}

function Player({ v, onClose }: { v: Video; onClose: () => void }) {
  const update = useMutation((r, at: string | null) => r.updateVideo(v.id, { watched_at: at }))
  // Jumping to a key point reloads the embed at that second (and plays it).
  const [start, setStart] = useState<{ at: number; n: number } | null>(null)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div role="dialog" aria-modal="true" aria-label={v.title} className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-2 sm:items-center sm:p-6" onClick={onClose}>
      <div className="max-h-full w-full max-w-5xl overflow-y-auto rounded-xl bg-surface shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="aspect-video w-full bg-black">
          <iframe key={start?.n ?? 0} title={v.title} src={embedUrl(v.youtube_id, start?.at ?? 0) + (start ? '&autoplay=1' : '')} className="size-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
        </div>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink">{v.title}</p>
            <p className="truncate text-xs text-muted">{[v.channel, v.playlist_title].filter(Boolean).join(' · ')}</p>
          </div>
          <Button size="sm" variant="secondary" onClick={() => update.run(v.watched_at ? null : new Date().toISOString())} disabled={update.pending}><Check className="size-4" /> {v.watched_at ? 'Watched' : 'Mark watched'}</Button>
          <a href={watchUrl(v.youtube_id)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">YouTube <ExternalLink className="size-3.5" /></a>
          <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close player"><X className="size-4" /></Button>
        </div>
        <VideoNotesPanel v={v} onJump={(at) => setStart((s) => ({ at, n: (s?.n ?? 0) + 1 }))} />
      </div>
    </div>
  )
}
