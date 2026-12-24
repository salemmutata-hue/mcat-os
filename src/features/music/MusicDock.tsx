import { ChevronDown, ChevronUp, ExternalLink, Music, Play, Plus, Power, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import {
  embedUrl, KIND_LABEL, keyOf, openUrl, parseSpotifyLink, SUGGESTED, updateMusic, useMusic, withLast, withoutSaved, withSaved,
  type SavedMusic, type SpotifyLink,
} from './spotify'

type Mode = 'closed' | 'open' | 'mini'
const MODE_KEY = 'mcat-os:music-mode'
const SIZE_KEY = 'mcat-os:music-compact'

/**
 * 🎵 A Spotify player docked on every page. It lives in the app shell, so the
 * music keeps playing while you move between pages; minimizing keeps it
 * playing, "Turn off" stops it.
 */
export function MusicDock() {
  const { repo } = useData()
  const music = useMusic()
  const [mode, setModeState] = useState<Mode>(() => {
    const m = localStorage.getItem(MODE_KEY)
    return m === 'open' || m === 'mini' ? m : 'closed'
  })
  const [compact, setCompact] = useState(() => localStorage.getItem(SIZE_KEY) === '1')
  const [link, setLink] = useState('')
  const [label, setLabel] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [browsing, setBrowsing] = useState(false)

  const all = [...music.saved, ...SUGGESTED.filter((s) => !music.saved.some((m) => keyOf(m) === keyOf(s)))]
  const playing: SavedMusic | null = music.last ? all.find((m) => keyOf(m) === music.last) ?? null : null

  const setMode = (m: Mode) => { setModeState(m); localStorage.setItem(MODE_KEY, m) }
  const play = (l: SpotifyLink) => { updateMusic(repo, (s) => withLast(s, keyOf(l))); setBrowsing(false) }
  const turnOff = () => { updateMusic(repo, (s) => withLast(s, null)); setMode('closed') }
  const toggleSize = () => setCompact((c) => { localStorage.setItem(SIZE_KEY, c ? '0' : '1'); return !c })

  function add(e: React.FormEvent) {
    e.preventDefault()
    const parsed = parseSpotifyLink(link)
    if (!parsed) {
      setError('That is not a Spotify link. In Spotify, tap ••• → Share → Copy link, then paste it here.')
      return
    }
    setError(null)
    updateMusic(repo, (s) => withLast(withSaved(s, { ...parsed, label }), keyOf(parsed)))
    setLink('')
    setLabel('')
    setBrowsing(false)
  }

  if (mode === 'closed') {
    return (
      <button type="button" onClick={() => setMode('open')} aria-label="Open the music player" title="Music (Spotify)"
        className="fixed top-[calc(50%+3.25rem)] max-sm:top-[calc(50%+3.75rem)] right-0 z-40 flex h-12 w-9 -translate-y-1/2 items-center justify-center rounded-l-xl max-sm:h-14 max-sm:w-5 max-sm:rounded-l-lg max-sm:text-xs bg-tint-4 text-lg shadow-lg transition-all hover:w-11 print:hidden">
        🎵
      </button>
    )
  }

  const mini = mode === 'mini'
  const tb = 'rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-ink'
  return (
    <section role="region" aria-label="Music player"
      className={cn('fixed bottom-3 left-3 z-40 flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl print:hidden',
        mini ? 'w-auto max-w-[min(92vw,20rem)]' : 'max-h-[calc(100dvh-1.5rem)] w-[min(92vw,22rem)]')}>
      <header className="flex items-center gap-1 bg-tint-4-soft px-2 py-1.5">
        <span className="flex min-w-0 items-center gap-1.5 text-sm font-semibold text-ink">
          <span aria-hidden className={cn(playing && 'animate-pulse')}>🎵</span>
          <span className="truncate">{mini && playing ? playing.label : 'Study music'}</span>
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-0.5">
          {playing && !mini && (
            <button type="button" className={tb} onClick={toggleSize} aria-label={compact ? 'Bigger player' : 'Smaller player'} title={compact ? 'Bigger player' : 'Smaller player'}>
              <Music className="size-4" />
            </button>
          )}
          <button type="button" className={tb} onClick={() => setMode(mini ? 'open' : 'mini')}
            aria-label={mini ? 'Show the music player' : 'Minimize (keeps playing)'} title={mini ? 'Show' : 'Minimize (keeps playing)'}>
            {mini ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          </button>
          <button type="button" className={tb} onClick={turnOff} aria-label="Turn music off" title="Turn off (stops the music)">
            <Power className="size-4" />
          </button>
        </span>
      </header>

      {/* The player stays mounted while minimized (moved off screen), so the music keeps going. */}
      {playing && (
        <div className={cn(mini ? 'pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0' : 'px-2 pt-2')} aria-hidden={mini || undefined}>
          <iframe
            key={keyOf(playing)}
            title={`Spotify: ${playing.label}`}
            src={embedUrl(playing)}
            width="100%"
            height={compact ? 152 : 352}
            className="block rounded-xl border-0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          />
        </div>
      )}

      {!mini && (
        <div className="min-h-0 space-y-3 overflow-y-auto p-3 text-sm">
          {playing && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <a href={openUrl(playing)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline">
                Open in Spotify <ExternalLink className="size-3" />
              </a>
              <button type="button" onClick={() => setBrowsing((b) => !b)} aria-expanded={browsing}
                className="inline-flex items-center gap-1 rounded-full bg-tint-4-soft px-2.5 py-1 text-xs font-medium text-ink hover:ring-1 hover:ring-primary">
                Change music {browsing ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
              </button>
            </div>
          )}
          {(!playing || browsing) && (
            <>
              <form onSubmit={add} className="space-y-1.5">
                <label htmlFor="music-link" className="block text-xs font-semibold uppercase tracking-wider text-muted">Paste a Spotify link</label>
                <input id="music-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://open.spotify.com/playlist/…"
                  className="w-full rounded-lg border border-line bg-bg px-2.5 py-1.5 text-sm text-ink placeholder:text-muted" />
                <div className="flex gap-1.5">
                  <input aria-label="Name (optional)" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Name (optional)" maxLength={60}
                    className="min-w-0 flex-1 rounded-lg border border-line bg-bg px-2.5 py-1.5 text-sm text-ink placeholder:text-muted" />
                  <button type="submit" disabled={!link.trim()} className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-medium text-primary-ink disabled:opacity-50">
                    <Plus className="size-4" /> Play
                  </button>
                </div>
                {error && <p role="alert" className="text-xs text-danger">{error}</p>}
              </form>

              {music.saved.length > 0 && (
                <section>
                  <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Your music</h3>
                  <ul className="space-y-1">
                    {music.saved.map((m, i) => (
                      <Row key={keyOf(m)} item={m} tint={(i % 6) + 1} active={music.last === keyOf(m)} onPlay={() => play(m)}
                        onRemove={() => updateMusic(repo, (s) => withoutSaved(s, keyOf(m)))} />
                    ))}
                  </ul>
                </section>
              )}

              <section>
                <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Spotify's study playlists</h3>
                <div className="flex flex-wrap gap-1.5">
                  {SUGGESTED.map((m, i) => (
                    <button key={keyOf(m)} type="button" onClick={() => play(m)} aria-pressed={music.last === keyOf(m)}
                      className={cn('rounded-full px-2.5 py-1 text-xs font-medium text-ink ring-1 ring-line hover:ring-primary', TINTS[i + 6],
                        music.last === keyOf(m) && 'ring-2 ring-primary')}>
                      {m.label}
                    </button>
                  ))}
                </div>
              </section>
            </>
          )}

          <p className="text-xs text-muted">
            {playing
              ? 'Keeps playing while you change pages. Hearing 30-second clips? Sign in at spotify.com in this browser.'
              : 'Sign in at spotify.com in this browser to hear full songs (free or Premium); otherwise Spotify plays 30-second previews.'}
          </p>
        </div>
      )}
    </section>
  )
}

const TINTS: Record<number, string> = {
  1: 'bg-tint-1-soft', 2: 'bg-tint-2-soft', 3: 'bg-tint-3-soft', 4: 'bg-tint-4-soft', 5: 'bg-tint-5-soft', 6: 'bg-tint-6-soft',
  7: 'bg-tint-7-soft', 8: 'bg-tint-8-soft', 9: 'bg-tint-9-soft', 10: 'bg-tint-10-soft',
}

function Row({ item, tint, active, onPlay, onRemove }: { item: SavedMusic; tint: number; active: boolean; onPlay(): void; onRemove(): void }) {
  return (
    <li className={cn('flex items-center gap-1 rounded-lg pr-1', TINTS[tint], active && 'ring-2 ring-primary')}>
      <button type="button" onClick={onPlay} className="flex min-w-0 flex-1 items-center gap-2 px-2 py-1.5 text-left" aria-label={`Play ${item.label}`}>
        <Play className="size-3.5 shrink-0 text-ink" />
        <span className="min-w-0 truncate font-medium text-ink">{item.label}</span>
        <span className="shrink-0 text-xs text-muted">{KIND_LABEL[item.kind]}</span>
      </button>
      <button type="button" onClick={onRemove} className="rounded p-1 text-muted hover:text-danger" aria-label={`Remove ${item.label}`}>
        <Trash2 className="size-3.5" />
      </button>
    </li>
  )
}
