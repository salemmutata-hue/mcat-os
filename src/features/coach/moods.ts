/** The five faces, rough → great, each with its own colour. */
export const MOODS = [
  { value: 1, emoji: '😫', label: 'Rough', tint: 4 },
  { value: 2, emoji: '😕', label: 'Meh', tint: 6 },
  { value: 3, emoji: '😐', label: 'Okay', tint: 1 },
  { value: 4, emoji: '🙂', label: 'Good', tint: 5 },
  { value: 5, emoji: '🤩', label: 'Great', tint: 2 },
] as const

export const moodOf = (v: number | null) => MOODS.find((m) => m.value === v) ?? null
