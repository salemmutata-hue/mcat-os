import { groupOf, type NavItem } from './nav'

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '')

/**
 * Finds pages by name, extra keywords, group and description. Every word you
 * type must appear somewhere; name matches rank first, then keyword, then
 * description. Ties keep menu order.
 */
export function searchPages(query: string, pages: NavItem[]): NavItem[] {
  const words = norm(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const scored = pages.map((item, order) => {
    const label = norm(item.label)
    const keys = norm((item.keywords ?? []).join(' '))
    const group = norm(groupOf(item.path)?.label ?? '')
    const all = `${label} ${keys} ${group} ${norm(item.summary)} ${norm(item.path)}`
    if (!words.every((w) => all.includes(w))) return null
    // A page's other or former name, typed in full, counts as its name.
    let score = (item.keywords ?? []).some((k) => norm(k) === words.join(' ')) ? 5 * words.length : 0
    for (const w of words) {
      if (label.startsWith(w) || label.split(/\s+/).some((x) => x.startsWith(w))) score += 4
      else if (label.includes(w)) score += 3
      else if (keys.includes(w)) score += 2
      else score += 1
    }
    return { item, order, score }
  })
  return scored
    .filter((x): x is { item: NavItem; order: number; score: number } => x !== null)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .map((x) => x.item)
}

export const OPEN_SEARCH_EVENT = 'mcat-os:open-search'

/** Opens the page search from anywhere (menu button, Home, top bar). */
export function openPageSearch() {
  window.dispatchEvent(new Event(OPEN_SEARCH_EVENT))
}
