/** Video library logic: sorting into AAMC areas, grouping, filters and planner tasks. */
import { withAiRetry } from '@/data/aiRetry'
import { EXAM_SECTIONS } from '@/data/catalog'
import { ALL_CATEGORY_CODES, CONTENT_CATEGORIES, CARS_SKILLS, sectionOfCategory, type SectionId } from '@/data/curriculum'
import type { Repository } from '@/data/repository'
import type { NewFlashcard, NewStudyTask, SectionText, Video, VideoNotes } from '@/data/types'
import { watchUrl } from '@/lib/youtube'

/** Videos sent to the AI per call (the tagging action takes up to 40). */
export const SORT_BATCH = 40

/** What the AI sees for one video: only YouTube's own title, channel, playlist and description. */
export function videoSortText(v: Pick<Video, 'title' | 'channel' | 'playlist_title' | 'description'>): string {
  return [
    `YouTube video title: ${v.title}`,
    v.channel ? `Channel: ${v.channel}` : '',
    v.playlist_title ? `Playlist: ${v.playlist_title}` : '',
    v.description ? `Description: ${v.description.slice(0, 800)}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

/**
 * Asks the AI which AAMC areas each video teaches (from its title and
 * description; videos aren't watched or transcribed) and saves them, marked
 * as an AI guess. Videos you've already sorted are never sent.
 */
export async function sortVideos(
  repo: Pick<Repository, 'tagSections' | 'updateVideo'>,
  videos: Video[],
  opts: { onProgress?: (done: number, total: number) => void; onStep?: (label: string) => void; sleep?: (ms: number) => Promise<void> } = {},
): Promise<{ sorted: number; none: number }> {
  const todo = videos.filter((v) => v.category_codes.length === 0 && v.tag_source !== 'you')
  let sorted = 0
  let none = 0
  for (let i = 0; i < todo.length; i += SORT_BATCH) {
    const batch = todo.slice(i, i + SORT_BATCH)
    const sections: SectionText[] = batch.map((v, j) => ({ start_page: j + 1, end_page: j + 1, text: videoSortText(v) }))
    const r = await withAiRetry(() => repo.tagSections(sections), { sleep: opts.sleep, onStep: opts.onStep })
    for (const [j, v] of batch.entries()) {
      const codes = (r.sections.find((s) => s.index === j)?.codes ?? []).filter((c) => ALL_CATEGORY_CODES.includes(c)).slice(0, 3)
      if (codes.length === 0) {
        none++
        continue
      }
      await repo.updateVideo(v.id, { category_codes: codes, tag_source: 'ai' })
      sorted++
    }
    opts.onProgress?.(Math.min(i + SORT_BATCH, todo.length), todo.length)
  }
  return { sorted, none }
}

export interface VideoFilter {
  section: SectionId | 'all' | 'unsorted'
  channel: string
  query: string
  hideWatched: boolean
}

export const NO_FILTER: VideoFilter = { section: 'all', channel: '', query: '', hideWatched: false }

export function filterVideos(videos: Video[], f: VideoFilter): Video[] {
  const q = f.query.trim().toLowerCase()
  return videos.filter((v) => {
    if (f.hideWatched && v.watched_at) return false
    if (f.channel && v.channel !== f.channel) return false
    if (f.section === 'unsorted' && v.category_codes.length > 0) return false
    if (f.section !== 'all' && f.section !== 'unsorted' && !v.category_codes.some((c) => sectionOfCategory(c) === f.section)) return false
    if (q && !`${v.title} ${v.channel ?? ''} ${v.playlist_title ?? ''}`.toLowerCase().includes(q)) return false
    return true
  })
}

export interface AreaGroup {
  code: string
  title: string
  section: SectionId
  videos: Video[]
  minutes: number
  watched: number
}

/** Videos grouped by AAMC area in outline order (a video in two areas shows in both). */
export function groupByArea(videos: Video[], section?: SectionId | 'all' | 'unsorted'): AreaGroup[] {
  const areas = [...CONTENT_CATEGORIES.map((c) => ({ code: c.code, title: c.title })), ...CARS_SKILLS.map((s) => ({ code: s.code, title: s.title }))]
  const order = EXAM_SECTIONS.map((s) => s.id as SectionId)
  const groups: AreaGroup[] = []
  for (const a of areas) {
    const sec = sectionOfCategory(a.code)
    if (!sec) continue
    if (section && section !== 'all' && section !== 'unsorted' && sec !== section) continue
    const list = videos.filter((v) => v.category_codes.includes(a.code))
    if (list.length === 0) continue
    groups.push({ code: a.code, title: a.title, section: sec, videos: list, minutes: Math.round(list.reduce((n, v) => n + (v.duration_s ?? 0), 0) / 60), watched: list.filter((v) => v.watched_at).length })
  }
  return groups.sort((x, y) => order.indexOf(x.section) - order.indexOf(y.section))
}

/** Videos that teach any of these AAMC areas (for topic pages and the outline). */
export function videosForCodes(videos: Video[], codes: string[]): Video[] {
  const want = new Set(codes)
  return videos.filter((v) => v.category_codes.some((c) => want.has(c)))
}

/** Video count per AAMC area. */
export function videoCounts(videos: Video[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const v of videos) for (const c of v.category_codes) m.set(c, (m.get(c) ?? 0) + 1)
  return m
}

export function channelsOf(videos: Video[]): string[] {
  return [...new Set(videos.map((v) => v.channel).filter((c): c is string => Boolean(c)))].sort((a, b) => a.localeCompare(b))
}

/** A planner task to watch a video, sized to its real length (rounded up to 5 min, plus 5 for notes). */
export function watchTask(v: Video, date: string): NewStudyTask {
  const minutes = v.duration_s ? Math.min(1440, Math.ceil(v.duration_s / 300) * 5 + 5) : null
  return {
    title: `Watch: ${v.title}`.slice(0, 200),
    task_type: 'video',
    scheduled_date: date,
    estimated_minutes: minutes,
    topic_id: v.topic_id,
    resource_note: watchUrl(v.youtube_id),
    notes: `From your video library${v.channel ? ` (${v.channel})` : ''}. Open: /videos?play=${v.youtube_id}`,
  }
}

/** Deck name for cards made from a video: "Videos::<playlist or channel>". */
export function videoDeck(v: Video): string {
  const name = (v.playlist_title || v.channel || 'Lectures').replace(/::/g, ':').trim().slice(0, 80)
  return `Videos::${name}`
}

/**
 * Flashcards from a video's AI notes: one per term, and (if asked) one per
 * quiz question. Each card names the video it came from.
 */
export function notesToCards(v: Video, notes: VideoNotes, opts: { questions?: boolean } = {}): NewFlashcard[] {
  const base = { deck: videoDeck(v), category_code: v.category_codes[0] ?? null, topic_id: v.topic_id, source: 'ai' as const, source_ref: `video:${v.youtube_id}` }
  const extra = `AI card from the video "${v.title.slice(0, 150)}".`
  const cards: NewFlashcard[] = notes.terms.map((t) => ({ ...base, front: t.term, back: t.definition, extra }))
  if (opts.questions) {
    for (const q of notes.questions) {
      const letters = 'ABCD'
      cards.push({
        ...base,
        front: `${q.stem}\n\n${q.options.map((o, i) => `${letters[i]}. ${o}`).join('\n')}`,
        back: `${letters[q.answer]}. ${q.options[q.answer]}\n\n${q.explanation}`,
        extra,
      })
    }
  }
  return cards
}

/** 75 → "1:15", 3725 → "1:02:05". */
export function formatTime(s: number): string {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(Math.floor(s % 60)).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}
