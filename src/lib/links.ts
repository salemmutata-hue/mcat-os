import type { ResourceKind } from '@/data/catalog'

export type LinkProvider = 'google_drive' | 'youtube' | 'web'

interface LinkInfo {
  provider: LinkProvider
  /** Best guess at the resource type from the link alone. */
  kind: ResourceKind
  /** A neutral fallback title when the user gives none (we can't read the file's real name without Google sign-in). */
  label: string
}

function parse(url: string): URL | null {
  try {
    return new URL(url.trim())
  } catch {
    return null
  }
}

/** Describes a link from its address only. Never contacts the site. */
export function describeLink(url: string): LinkInfo {
  const u = parse(url)
  if (!u) return { provider: 'web', kind: 'other', label: 'Link' }
  const host = u.hostname.replace(/^www\./, '').toLowerCase()
  const path = u.pathname.toLowerCase()
  if (host === 'drive.google.com' || host === 'docs.google.com') {
    if (path.includes('/folders/')) return { provider: 'google_drive', kind: 'folder', label: 'Google Drive folder' }
    if (path.startsWith('/presentation/')) return { provider: 'google_drive', kind: 'slides', label: 'Google Slides' }
    if (path.startsWith('/document/')) return { provider: 'google_drive', kind: 'notes', label: 'Google Doc' }
    if (path.startsWith('/spreadsheets/')) return { provider: 'google_drive', kind: 'other', label: 'Google Sheet' }
    if (path.startsWith('/forms/')) return { provider: 'google_drive', kind: 'other', label: 'Google Form' }
    return { provider: 'google_drive', kind: 'other', label: 'Google Drive file' }
  }
  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
    const playlist = path.startsWith('/playlist')
    return { provider: 'youtube', kind: 'video', label: playlist ? 'YouTube playlist' : 'YouTube video' }
  }
  if (path.endsWith('.pdf')) return { provider: 'web', kind: 'pdf', label: `PDF on ${host}` }
  return { provider: 'web', kind: 'other', label: host || 'Link' }
}

export interface ParsedLine {
  title: string
  url: string
  kind: ResourceKind
  /** True when the title came from the user rather than the fallback label. */
  titled: boolean
}

const URL_RE = /https?:\/\/\S+/i

/**
 * Parses pasted text with one resource per line. Each line holds a link and,
 * optionally, a title before or after it ("Kaplan Bio | https://…",
 * "https://… Kaplan Bio" or a tab-separated row copied from a spreadsheet).
 * Lines without a link are returned in `skipped`.
 */
export function parseResourceLines(text: string): { items: ParsedLine[]; skipped: string[] } {
  const items: ParsedLine[] = []
  const skipped: string[] = []
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line) continue
    const m = line.match(URL_RE)
    if (!m) {
      skipped.push(line)
      continue
    }
    const url = m[0].replace(/[),.;]+$/, '')
    const rest = (line.slice(0, m.index) + ' ' + line.slice((m.index ?? 0) + m[0].length))
      .replace(/[\t|]+/g, ' ')
      .replace(/^[\s\-–—:,]+|[\s\-–—:,]+$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim()
    const info = describeLink(url)
    items.push({ url, title: (rest || info.label).slice(0, 200), kind: info.kind, titled: Boolean(rest) })
  }
  return { items, skipped }
}
