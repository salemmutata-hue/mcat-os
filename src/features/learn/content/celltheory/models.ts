/** Cell theory helpers for the 2B.1 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Pasteur's broth: is it cloudy after some days? Boiled broth stays clear until dust from the air can fall in. */
export const cloudy = (boiled: boolean, neck: 'swan' | 'open', days: number) => days >= 2 && (!boiled || neck === 'open')
export const TENETS = ['All life is made of cells', 'The cell is the basic working unit', 'Cells come only from cells', 'Cells carry DNA and pass it on'] as const
export const CASES: { what: string; breaks: number[]; why: string }[] = [
  { what: 'A yeast cell', breaks: [], why: 'One cell, alive, divides, has DNA. It fits everything.' },
  { what: 'A flu virus', breaks: [0, 1, 2, 3], why: 'Not a cell, does nothing on its own, is assembled in a host, and carries RNA.' },
  { what: 'A human red blood cell', breaks: [3], why: 'Made from a cell and working, but a mature one has thrown out its DNA. It can’t pass it on.' },
  { what: 'A bacterium', breaks: [], why: 'No nucleus, but cell theory never asked for one.' },
]
/** Passage: broth study. Practice data. */
export const FLASKS = [{ id: '1', how: 'boiled, open', result: 'cloudy on day 2' }, { id: '2', how: 'boiled, swan neck', result: 'clear on day 30' }, { id: '3', how: 'boiled, swan neck, tipped on day 10', result: 'cloudy on day 12' }, { id: '4', how: 'not boiled, swan neck', result: 'cloudy on day 2' }] as const
