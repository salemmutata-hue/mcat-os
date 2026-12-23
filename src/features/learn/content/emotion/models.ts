import type { SortCard } from '../../SortLab'
/** Emotion for the 6C.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const PARTS: SortCard[] = [
  { say: '“That thing could bite me!”', pick: 'Cognitive', why: 'A thought, a judgment.' },
  { say: 'The heart goes from 70 to 105 beats', pick: 'Physiological', why: 'Body from inside, through the autonomic nervous system.' },
  { say: 'Eyes wide, mouth open, a jump back', pick: 'Behavioral', why: 'What others can see: face, voice, posture, acts.' },
  { say: 'Sweaty palms', pick: 'Physiological', why: 'It can be seen, but it isn’t an act: sweat glands follow the sympathetic nerves.' },
  { say: '“She did that on purpose.”', pick: 'Cognitive', why: 'An appraisal. It turns a bump into anger.' },
  { say: 'You slam the door', pick: 'Behavioral', why: 'An act.' },
]
export const FACES = [
  { id: 'fear', face: '😨', sign: 'brows up and together, eyes wide', use: 'Run or freeze. More light and air get in.' },
  { id: 'anger', face: '😠', sign: 'brows down, lips tight', use: 'Defend a boundary. Warns the other before a fight starts.' },
  { id: 'happiness', face: '😄', sign: 'cheeks up, wrinkles by the eyes', use: 'Do it again, and stay together. (AAMC also lists joy separately.)' },
  { id: 'sadness', face: '😢', sign: 'inner brows up, corners of the mouth down', use: 'Slow down, and call for help.' },
  { id: 'disgust', face: '🤢', sign: 'nose wrinkled, upper lip up', use: 'Out with it! Protects from poison and germs.' },
  { id: 'surprise', face: '😲', sign: 'brows high, jaw open, very short', use: 'Stop everything and look.' },
] as const
/** Order of events after "bear" in each theory: column (time) for body, thought and fear. null = not part of it. */
export const THEORIES = [
  { id: 'Common sense', body: 2, mind: null, fear: 1, say: 'I’m afraid, THEREFORE my heart races.' },
  { id: 'James-Lange', body: 1, mind: null, fear: 2, say: 'My heart races, THEREFORE I’m afraid. Each emotion has its own body pattern.' },
  { id: 'Cannon-Bard', body: 1, mind: null, fear: 1, say: 'Both at the same time, side by side. The thalamus sends to cortex and body at once.' },
  { id: 'Schachter-Singer', body: 1, mind: 2, fear: 3, say: 'My heart races, I look for the reason (“a bear!”), and only the LABEL makes it fear. Two factors.' },
  { id: 'Lazarus', body: 2, mind: 1, fear: 2, say: 'First I judge: “dangerous!” Out of that come fear and racing heart.' },
] as const
export const WHOSE: SortCard[] = [
  { say: '“We’re sad because we cry.”', pick: 'James-Lange', why: 'Body first, feeling second.' },
  { say: '“We cry and are sad at the same time.”', pick: 'Cannon-Bard', why: 'Two paths, side by side.' },
  { say: 'After coffee you take your fluttering heart for being in love.', pick: 'Schachter-Singer', why: 'Arousal plus a wrong label: misattribution.' },
  { say: 'The same exam: “chance” for one, “catastrophe” for the other. So one is excited, the other afraid.', pick: 'Lazarus', why: 'The appraisal comes first.' },
  { say: 'Someone who has to hold a pencil between their teeth feels a bit happier.', pick: 'James-Lange', why: 'Face first, feeling second: facial feedback. (The effect is small and debated.)' },
]
export const BRAIN: SortCard[] = [
  { say: 'Sounds the alarm: “Danger!”', pick: 'Amygdala', why: 'Fear above all, and reading threat in faces.' },
  { say: 'Makes the heart race and hormones flow', pick: 'Hypothalamus', why: 'Controls the autonomic nervous system and the pituitary.' },
  { say: '“This is where the dog bit me.”', pick: 'Hippocampus', why: 'New conscious memories, with the place.' },
  { say: '“Calm down, it’s only a film.”', pick: 'Prefrontal cortex', why: 'Reins in and plans. Phineas Gage changed after damage to it.' },
  { say: 'Passes on what eyes and ears report', pick: 'Thalamus', why: 'The switchboard (not smell).' },
]
/** Yerkes-Dodson: performance (0 to 100) by arousal (0 to 10). Typical shape. */
export const perform = (a: number, hard: boolean) => { const best = hard ? 4 : 6.5, w = hard ? 2.4 : 3.6; return 95 * Math.exp(-(((a - best) / w) ** 2)) }
export const ORGANS = [
  { icon: '👁️', t: 'pupils', s: 'wide', p: 'narrow' }, { icon: '👄', t: 'saliva', s: 'dry', p: 'flows' }, { icon: '❤️', t: 'heart', s: 'fast', p: 'slow' }, { icon: '🫁', t: 'airways', s: 'wide', p: 'narrower' }, { icon: '🍝', t: 'gut', s: 'pauses', p: 'works' }, { icon: '✋', t: 'palms', s: 'sweat', p: 'dry' },
] as const
/** Passage: made-up data. Fear after a scary film scene (0 to 10), extra heartbeats, face (0 to 10). */
export const CORD = [{ id: 'no injury', fear: 8.1, hr: 24, face: 7.8 }, { id: 'low injury', fear: 7.9, hr: 21, face: 7.9 }, { id: 'high injury', fear: 7.7, hr: 3, face: 7.6 }] as const
