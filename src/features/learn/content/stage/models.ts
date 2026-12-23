import type { SortCard } from '../../SortLab'
/** Self-presentation for the 8C.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export const STAGE: SortCard[] = [
  { say: 'The waiter smiles at the table: “With pleasure!”', pick: 'Front stage', why: 'There’s an audience.' },
  { say: 'In the kitchen he rolls his eyes and rubs his feet.', pick: 'Back stage', why: 'No guest can see it.' },
  { say: 'You practice your talk in front of the mirror.', pick: 'Back stage', why: 'Preparing is part of back stage.' },
  { say: 'You tidy up quickly before the video call, but only the corner in view.', pick: 'Back stage', why: 'You’re setting the stage. The call itself is front stage.' },
  { say: 'A doctor in a white coat explains a finding calmly.', pick: 'Front stage', why: 'Costume, props and script.' },
]
export const CHANNELS: SortCard[] = [
  { say: '“I’m fine”, in a flat voice', pick: 'Tone of voice', why: 'Paraverbal: HOW you say it. If the two clash, we believe the tone.' },
  { say: 'Arms crossed, turned half away', pick: 'Posture', why: 'Body language.' },
  { say: 'Someone stands 20 cm away from you in an empty hall', pick: 'Distance', why: 'Personal space. How much differs by culture.' },
  { say: 'Thumbs up', pick: 'Gesture', why: 'An emblem. In some countries it’s an insult!' },
  { say: 'Wrinkles around the eyes while smiling', pick: 'Face', why: 'A real smile reaches the eyes (Duchenne smile).' },
]
export const SIGNALS = [
  { id: 'sound', icon: '🐦', far: 85, fast: 95, lasts: 5, ex: 'Birdsong, alarm calls. Works in the dark, but enemies hear it as well.' },
  { id: 'smell', icon: '🐜', far: 60, fast: 20, lasts: 95, ex: 'Pheromones: an ant trail, a cat marking its tree. Still there when the sender has gone.' },
  { id: 'sight', icon: '🦚', far: 55, fast: 98, lasts: 15, ex: 'A peacock’s tail, a dog’s bared teeth. Needs light and a clear view.' },
  { id: 'touch', icon: '🐒', far: 3, fast: 90, lasts: 5, ex: 'Grooming in monkeys builds alliances. The bees’ dance is followed by touch in the dark hive.' },
] as const
export const WHY: SortCard[] = [
  { say: 'A robin sings at the edge of its garden', pick: 'Territory', why: 'And at the same time it advertises to females.' },
  { say: 'A meerkat whistles, all vanish into the burrow', pick: 'Alarm', why: 'Some species have different calls for eagle and snake.' },
  { say: 'A bee dances: which way, and how far', pick: 'Food', why: 'The waggle dance: angle for direction, length for distance.' },
  { say: 'A firefly flashes in its own rhythm', pick: 'Mate', why: 'Each species has its own code.' },
  { say: 'A wolf rolls onto its back', pick: 'Rank', why: '“You’re the stronger one.” It saves a fight.' },
  { say: 'A bat calls and listens to the echo', pick: 'Itself', why: 'Echolocation: the sender is the receiver.' },
]
/** Passage: made-up data. Recognizing emotions from faces, % right (chance = 17%). */
export const READ = [{ g: 'women', short: 71, long: 84 }, { g: 'men', short: 62, long: 82 }, { g: 'men, promised a reward', short: 69, long: 84 }] as const
