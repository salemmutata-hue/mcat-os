import type { SortCard } from '../../SortLab'
/** Social behavior for the 8C.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const LIKING: SortCard[] = [
  { say: 'You become friends with the person next door, not with the one three floors up.', pick: 'Nearness', why: 'Proximity: you simply meet more often.' },
  { say: 'You hated the song. After the tenth time you’re humming it.', pick: 'Repetition', why: 'Mere exposure effect: the familiar pleases.' },
  { say: '“You love old maps, too?!”', pick: 'Similarity', why: 'Like and like. Opposites attract more rarely than one thinks.' },
  { say: 'You hear that someone likes you, and suddenly find them nice.', pick: 'Being liked', why: 'Reciprocity.' },
  { say: 'You think a stranger with a symmetrical face is kind.', pick: 'Looks', why: 'Halo effect (8B.1).' },
]
export const STYLES: SortCard[] = [
  { say: 'Plays, cries when Mom goes, is glad and calm when she’s back', pick: 'Secure', why: 'The caregiver is a safe base. Usually through reliable, warm care.' },
  { say: 'Hardly notices when Mom goes, and turns away when she returns', pick: 'Avoidant', why: 'Outwardly cool; heartbeats show stress. Often comfort was refused.' },
  { say: 'Clings, cries bitterly, and on her return wants to be held AND hits', pick: 'Ambivalent', why: 'Also called resistant. Care was often unpredictable.' },
  { say: 'Freezes, rocks, goes toward her with its face turned away', pick: 'Disorganized', why: 'No plan. Sometimes the caregiver is a source of fear.' },
]
export const SUPPORT: SortCard[] = [
  { say: '“I’m here. Come, have a cry.”', pick: 'Emotional', why: 'Comfort, listening.' },
  { say: 'A neighbor lends you their car.', pick: 'Tangible', why: 'Things, money, a hand.' },
  { say: '“This doctor specializes in that.”', pick: 'Informational', why: 'Advice and facts.' },
  { say: '“You’ve already mastered much worse.”', pick: 'Esteem', why: 'Strengthens the belief in yourself.' },
  { say: 'Someone goes for a walk with you. No talk about it.', pick: 'Companionship', why: 'Belonging.' },
]
/** Bystanders: chance (%) that one given person helps, and that anybody does. Simple model. */
export const one = (n: number) => 80 / n ** 0.95
export const anyone = (n: number) => 100 * (1 - (1 - one(n) / 100) ** n)
/** Foraging: gain per minute (kJ) with travel and feeding time. */
export const rate = (gain: number, cost: number, min: number) => (gain - cost) / min
export const NEAR = { gain: 60, cost: 10, min: 5 }
export const far = (walk: number) => ({ gain: 160, cost: 10 + 2 * walk, min: 8 + walk })
export const MATES: SortCard[] = [
  { say: 'Large toads mate with large ones, small with small', pick: 'Assortative', why: 'Like with like. More homozygotes.' },
  { say: 'Mice prefer partners whose immune genes (MHC) SMELL different', pick: 'Disassortative', why: 'Different with different. The young get a varied defense.' },
  { say: 'Sea urchins release eggs and sperm into the water', pick: 'Random', why: 'Who meets whom is chance.' },
  { say: 'A peahen compares twelve tails and takes one', pick: 'Mate choice', why: 'Sexual selection. Often the sex that invests more is choosier.' },
  { say: 'Two stags fight, the winner gets the herd', pick: 'Competition', why: 'Sexual selection as well, but among rivals.' },
]
/** Hawk and dove: payoffs when a share p (0 to 1) are hawks. Prize 50, injury 100. */
export const PRIZE = 50, HURT = 100
export const hawk = (p: number) => (p * (PRIZE - HURT)) / 2 + (1 - p) * PRIZE
export const dove = (p: number) => ((1 - p) * PRIZE) / 2
export const KIN = [{ id: 'own child', r: 0.5 }, { id: 'full sibling', r: 0.5 }, { id: 'niece or nephew', r: 0.25 }, { id: 'cousin', r: 0.125 }, { id: 'stranger', r: 0 }] as const
export const helps = (r: number, b: number, c: number) => r * b > c
/** Passage: made-up data. Alarm calls per 100 visits by a predator, and callers caught (%). */
export const CALLS = [{ id: 'females with sisters and daughters nearby', n: 42, caught: 8 }, { id: 'females without relatives nearby', n: 14, caught: 8 }, { id: 'males that had moved in from elsewhere', n: 7, caught: 9 }] as const
