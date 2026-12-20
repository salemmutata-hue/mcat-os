import { useRepoQuery } from '@/data/DataProvider'
import type { PickKind } from './contentMap'

export const KIND: Record<PickKind, { label: string; emoji: string; chip: string }> = {
  review: { label: 'Review due', emoji: '🔁', chip: 'bg-tint-5-soft text-tint-5' },
  brain: { label: 'Brain model', emoji: '🧠', chip: 'bg-tint-8-soft text-tint-8' },
  missed: { label: 'Keep missing', emoji: '🎯', chip: 'bg-tint-7-soft text-tint-7' },
  continue: { label: 'In progress', emoji: '▶️', chip: 'bg-tint-6-soft text-tint-6' },
  new: { label: 'Next new topic', emoji: '🆕', chip: 'bg-tint-1-soft text-tint-1' },
}

/** Loads what the recommendation needs. Shared by the dashboard card and the map. */
export function useMapData() {
  return useRepoQuery('content-map', async (r) => {
    const [topics, attempts, mistakes, tasks] = await Promise.all([r.listTopics(), r.listAttempts(), r.listMistakes(), r.listTasks()])
    return { topics, attempts, mistakes, tasks }
  })
}

