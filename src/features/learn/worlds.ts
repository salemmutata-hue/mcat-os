/** Each foundational concept is its own colour world. `tint` is a study tint (src/index.css). */
export interface World {
  concept: number
  name: string
  short: string
  tint: number
  /** Second colour for the hills. */
  tint2: number
  emoji: string
  scene: string[]
}

export const WORLDS: World[] = [
  { concept: 1, name: 'Molecule Meadow', short: 'Biomolecules', tint: 5, tint2: 8, emoji: '🧬', scene: ['🧬', '🌼', '🍞', '🐝'] },
  { concept: 2, name: 'Cell City', short: 'Cells and microbes', tint: 1, tint2: 10, emoji: '🔬', scene: ['🦠', '🏙️', '🧫', '🚚'] },
  { concept: 3, name: 'Body Bay', short: 'Organ systems', tint: 7, tint2: 3, emoji: '🫀', scene: ['🫀', '⛵', '🧠', '🫁'] },
  { concept: 4, name: 'Motion Mountain', short: 'Physics of the body', tint: 4, tint2: 6, emoji: '🏔️', scene: ['🚵', '⚡', '🔭', '🪨'] },
  { concept: 5, name: 'Reaction Reef', short: 'Chemistry', tint: 10, tint2: 5, emoji: '⚗️', scene: ['🧪', '🐠', '🪸', '💧'] },
  { concept: 6, name: 'Sense Forest', short: 'Sensing and thinking', tint: 2, tint2: 9, emoji: '👁️', scene: ['👁️', '🌲', '🦉', '👂'] },
  { concept: 7, name: 'Habit Harbor', short: 'Behavior', tint: 6, tint2: 4, emoji: '🧭', scene: ['🧭', '🐕', '🔔', '⚓'] },
  { concept: 8, name: 'Mirror Town', short: 'Self and others', tint: 3, tint2: 2, emoji: '🪞', scene: ['🪞', '🎭', '🏘️', '💬'] },
  { concept: 9, name: 'Culture Crossing', short: 'Society', tint: 8, tint2: 5, emoji: '🌍', scene: ['🌍', '🚉', '🏛️', '🎪'] },
  { concept: 10, name: 'Ladder Hills', short: 'Inequality', tint: 11, tint2: 6, emoji: '🪜', scene: ['🪜', '⚖️', '🏥', '🏫'] },
]

export const worldOf = (concept: number) => WORLDS.find((w) => w.concept === concept) ?? WORLDS[0]
