import type { Resource } from '@/data/types'

/**
 * Finds resources that are probably the same material. Reasons, strongest
 * first:
 *  - identical: same file fingerprint (checksum) — definitely the same file.
 *  - same_link: the same Drive file or web page saved twice.
 *  - same_size_name: same file size and the same name once copies markers
 *    like "(1)" or "Copy of" are removed — almost certainly the same file.
 *  - similar_name: same cleaned-up name but nothing else to confirm it —
 *    worth a look, may be different editions.
 * Nothing here reads file contents.
 */
export type DuplicateReason = 'identical' | 'same_link' | 'same_size_name' | 'similar_name'

export interface DuplicateGroup {
  reason: DuplicateReason
  items: Resource[]
}

export const REASON_LABEL: Record<DuplicateReason, string> = {
  identical: 'Identical files',
  same_link: 'Same link saved twice',
  same_size_name: 'Same name and size',
  similar_name: 'Similar names (check these)',
}

const STRENGTH: Record<DuplicateReason, number> = { identical: 3, same_link: 2, same_size_name: 1, similar_name: 0 }

/** Lowercases and strips extensions, copy markers and punctuation. */
export function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/\.(pdf|docx?|pptx?|xlsx?|txt|epub|zip|apkg|mp4|mov|m4a|mp3)$/i, '')
    .replace(/^copy of\s+/i, '')
    .replace(/\s*\((\d+|copy)\)\s*$/i, '')
    .replace(/\s*-\s*copy$/i, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

/** A comparable key for a link: the Drive file id when there is one, else the URL without tracking bits. */
export function linkKey(url: string | null): string | null {
  if (!url) return null
  const drive = url.match(/drive\.google\.com\/(?:file\/d|drive\/(?:u\/\d+\/)?folders)\/([\w-]{10,})/) ?? url.match(/docs\.google\.com\/\w+\/d\/([\w-]{10,})/) ?? url.match(/[?&]id=([\w-]{10,})/)
  if (drive) return `gdrive:${drive[1]}`
  try {
    const u = new URL(url)
    u.hash = ''
    for (const p of [...u.searchParams.keys()]) if (/^(usp|utm_|si$|feature$)/.test(p)) u.searchParams.delete(p)
    return `${u.hostname.replace(/^www\./, '')}${u.pathname.replace(/\/$/, '')}${u.search}`.toLowerCase()
  } catch {
    return url.trim().toLowerCase()
  }
}

export function findDuplicateGroups(resources: Resource[]): DuplicateGroup[] {
  const parent = new Map<string, string>()
  const strength = new Map<string, number>()
  const find = (id: string): string => {
    const p = parent.get(id) ?? id
    if (p === id) return id
    const root = find(p)
    parent.set(id, root)
    return root
  }
  const union = (ids: string[], reason: DuplicateReason) => {
    if (ids.length < 2) return
    const [first, ...rest] = ids
    for (const id of rest) {
      const a = find(first)
      const b = find(id)
      const s = Math.max(strength.get(a) ?? -1, strength.get(b) ?? -1, STRENGTH[reason])
      if (a !== b) parent.set(b, a)
      strength.set(find(first), s)
    }
    // Make sure a pair already joined by a weaker reason is upgraded.
    const root = find(first)
    strength.set(root, Math.max(strength.get(root) ?? -1, STRENGTH[reason]))
  }
  const bucket = (key: (r: Resource) => string | null, reason: DuplicateReason) => {
    const map = new Map<string, string[]>()
    for (const r of resources) {
      const k = key(r)
      if (!k) continue
      map.set(k, [...(map.get(k) ?? []), r.id])
    }
    for (const ids of map.values()) union(ids, reason)
  }

  bucket((r) => r.checksum, 'identical')
  bucket((r) => linkKey(r.url), 'same_link')
  bucket((r) => (r.size_bytes ? `${r.size_bytes}|${normalizeName(r.title)}` : null), 'same_size_name')
  bucket((r) => {
    const n = normalizeName(r.title)
    // Very short or generic names ("notes", "mcat") match too much to be useful.
    return n.length >= 6 && n.split(' ').length >= 2 ? n : null
  }, 'similar_name')

  const groups = new Map<string, Resource[]>()
  for (const r of resources) {
    const root = find(r.id)
    if (root === r.id && !strength.has(root)) continue
    groups.set(root, [...(groups.get(root) ?? []), r])
  }
  const reasons = Object.entries(STRENGTH) as [DuplicateReason, number][]
  return [...groups.entries()]
    .filter(([, items]) => items.length > 1)
    .map(([root, items]) => ({ reason: reasons.find(([, s]) => s === strength.get(root))![0], items: items.sort((a, b) => a.created_at.localeCompare(b.created_at)) }))
    .sort((a, b) => STRENGTH[b.reason] - STRENGTH[a.reason] || a.items[0].title.localeCompare(b.items[0].title))
}
