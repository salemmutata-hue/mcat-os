import type { SortCard } from '../../SortLab'
/** Memory for the 6B.4 lessons. Tested in src/__tests__/learn.test.tsx. */
export const LETTERS = 'FBICIANBAUSA'
export const GROUPS = ['FBI', 'CIA', 'NBA', 'USA'] as const
export const WORDS = ['ladder', 'honey', 'violin', 'cactus', 'button', 'glacier', 'pepper', 'lantern', 'sofa', 'eagle', 'ticket', 'marble'] as const
/** Typical chance of recall by place in a list of 12 (percent): early words rehearsed, late words still in working memory. */
export const recall = (pos: number, delayed: boolean) => Math.round(28 + 45 * Math.exp(-(pos - 1) / 1.6) + (delayed ? 0 : 62 * Math.exp(-(12 - pos) / 1.7)))
export const hits = (text: string) => { const t = text.toLowerCase().split(/[^a-z]+/); return WORDS.map((w) => t.includes(w)) }
/** Forgetting with reviews on given days. Each spaced review slows the forgetting; one right after another hardly does. */
export const keep = (day: number, reviews: readonly number[]) => { let s = 2.5, last = 0; for (const r of reviews) { if (r > day) break; s *= 1 + Math.max(0.2, Math.min(1.6, (r - last) * 0.8)); last = r } return Math.round(15 + 85 * Math.exp(-(day - last) / s)) }
export const PLANS = { none: [], crammed: [0.1, 0.2, 0.3], spaced: [1, 4, 11] } as const
/** Rounds saved when learning again (percent). */
export const savings = (first: number, again: number) => Math.round(((first - again) / first) * 100)
/** Loftus and Palmer 1974: verb in the question, mean speed estimated (mph). */
export const VERBS = [{ id: 'smashed into', mph: 40.5 }, { id: 'collided with', mph: 39.3 }, { id: 'bumped into', mph: 38.1 }, { id: 'hit', mph: 34 }, { id: 'contacted', mph: 31.8 }] as const
/** Second experiment, a week later: “Did you see broken glass?” There was none. Percent yes. */
export const GLASS = { smashed: 32, hit: 14 } as const
export const TYPES: SortCard[] = [
  { say: 'Your last birthday: the cake, the rain.', pick: 'Episodic', why: 'An event with time and place. Explicit.' },
  { say: 'Paris is the capital of France.', pick: 'Semantic', why: 'A fact without a scene. Explicit.' },
  { say: 'Riding a bike after ten years.', pick: 'Procedural', why: 'The body knows it. Implicit.' },
  { say: 'You read “bread” and then recognize “butter” faster.', pick: 'Priming', why: 'One thing paves the way for another, without your noticing. Implicit.' },
]
export const FETCH: SortCard[] = [
  { say: 'An essay question on a blank page.', pick: 'Free recall', why: 'Without help. The hardest.' },
  { say: '“It starts with M…”', pick: 'Cued recall', why: 'A hint helps.' },
  { say: 'Multiple choice.', pick: 'Recognition', why: 'The answer is in front of you.' },
  { say: 'The Spanish from school comes back in half the time.', pick: 'Relearning', why: 'Traces remained: savings.' },
]
export const DUEL: SortCard[] = [
  { say: 'You type the OLD password into the new account.', pick: 'Proactive', why: 'The old one blocks the new one.' },
  { say: 'Since the new phone number, you can’t recall the last one.', pick: 'Retroactive', why: 'The new one blocks the old one.' },
  { say: 'You call the new teammate by the former one’s name.', pick: 'Proactive', why: 'Old blocks new.' },
  { say: 'You learned Spanish first, then Italian. Now your Spanish words come out Italian.', pick: 'Retroactive', why: 'What you learned later disturbs what you learned earlier.' },
]
/** Which years are missing. Injury in year 10 of 20. */
export const LOSS = [
  { id: 'retrograde', from: 7, to: 10, line: 'The past is gone, most of all the time shortly before. New things still stick.' },
  { id: 'anterograde', from: 10, to: 20, line: 'Nothing new sticks. The patient H.M., whose hippocampi were removed, greeted his doctor as a stranger every day. But his hand learned to draw in a mirror: procedural memory lies elsewhere.' },
  { id: 'Korsakoff', from: 6, to: 20, line: 'Thiamine (B1) is missing, often with alcohol. Both directions, and gaps are filled with made-up stories the person believes: confabulation.' },
] as const
/** Network: word and its neighbors. */
export const NET = [['fire truck', 260, 120, [1, 2, 3]], ['red', 150, 62, [0, 4, 5]], ['fire', 368, 58, [0, 6]], ['siren', 330, 196, [0, 7]], ['apple', 60, 118, [1, 8]], ['rose', 78, 30, [1]], ['hot', 460, 104, [2]], ['police', 446, 206, [3]], ['pear', 116, 200, [4]]] as const
export const glow = (from: number) => { const d = NET.map(() => 9); d[from] = 0; for (let k = 0; k < 3; k++) NET.forEach((n, i) => { if (d[i] === k) for (const j of n[3]) d[j] = Math.min(d[j], k + 1) }); return d.map((x) => [100, 60, 25, 8][x] ?? 0) }
/** Passage: made-up data. Words recalled out of 30, learned and tested with or without the smell of coffee. */
export const ROOM = [{ id: 'learned with the smell', same: 21, other: 14 }, { id: 'learned without the smell', same: 20, other: 15 }] as const
