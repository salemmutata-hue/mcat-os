import type { Resource } from '@/data/types'

/** Study-material publishers recognised from file and folder names. */
export const PUBLISHERS = [
  { id: 'kaplan', name: 'Kaplan', re: /kaplan/i },
  { id: 'uworld', name: 'UWorld', re: /u-?world/i },
  { id: 'examkrackers', name: 'Examkrackers', re: /exam ?krackers|\bek\b/i },
  { id: 'princeton', name: 'Princeton Review', re: /princeton|\btpr\b/i },
  { id: 'blueprint', name: 'Blueprint', re: /blueprint|next ?step/i },
  { id: 'berkeley', name: 'Berkeley Review', re: /berkeley|\btbr\b/i },
  { id: 'aamc', name: 'AAMC', re: /\baamc\b/i },
  { id: 'khan', name: 'Khan Academy', re: /khan/i },
  { id: 'jack_westin', name: 'Jack Westin', re: /jack ?westin/i },
  { id: 'altius', name: 'Altius', re: /altius/i },
  { id: 'anki', name: 'Anki decks', re: /\banki\b|milesdown|pankow|aidan/i },
] as const

export type PublisherId = (typeof PUBLISHERS)[number]['id']

/** Publisher from the title first, then folder names from the deepest up; null when none matches. */
export function guessPublisher(r: Pick<Resource, 'title' | 'folder_path'>): PublisherId | null {
  const folders = (r.folder_path ?? '').split('/').map((f) => f.trim()).filter(Boolean).reverse()
  for (const text of [r.title, ...folders]) {
    const hit = PUBLISHERS.find((p) => p.re.test(text))
    if (hit) return hit.id
  }
  return null
}

export function publisherName(id: PublisherId | null): string {
  return PUBLISHERS.find((p) => p.id === id)?.name ?? 'Other'
}
