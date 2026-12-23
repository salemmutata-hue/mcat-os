import type { SortCard } from '../../SortLab'
/** Immune system for the 3B.4 lessons. Tested in src/__tests__/learn.test.tsx. */
export const ARMS: SortCard[] = [
  { say: 'Skin, mucus, stomach acid', pick: 'Innate', why: 'Keeps everyone out, no matter who.' },
  { say: 'A neutrophil eats bacteria in a splinter wound', pick: 'Innate', why: 'Within minutes to hours. Pus is mostly dead neutrophils.' },
  { say: 'Antibodies against the measles virus only', pick: 'Adaptive', why: 'Made to measure, by plasma cells.' },
  { say: 'Holes in the membrane by complement', pick: 'Innate', why: 'About 30 plasma proteins that switch each other on.' },
  { say: 'After the vaccination you no longer get ill', pick: 'Adaptive', why: 'Memory.' },
]
export const STAFF: SortCard[] = [
  { say: 'Eats germs and debris in the tissue and shows the pieces on MHC II.', pick: 'Macrophage', why: 'Comes from a monocyte.' },
  { say: 'The first and most numerous at the wound. Eats and dies.', pick: 'Neutrophil', why: 'More than half of all white cells.' },
  { say: 'Carries what it found from the skin to the lymph node.', pick: 'Dendritic cell', why: 'The best presenter: it starts the adaptive arm.' },
  { say: 'Releases histamine: wide, leaky vessels.', pick: 'Mast cell', why: 'Useful with a wound, a nuisance with pollen.' },
  { say: 'Kills body cells that show NO MHC I.', pick: 'Natural killer cell', why: 'Viruses and tumors like to hide it. That takes the brake off. An alarm sign on the cell is needed as well, so red cells, which have no MHC I, are left alone.' },
]
/** Which T cell reads what is shown, and what happens. */
export const CASES = [
  { id: 'liver cell with a virus', mhc: 'MHC I', t: 'CD8', name: 'cytotoxic T cell', end: 'Perforin and granzymes: the cell is driven into apoptosis.' },
  { id: 'macrophage that ate a bacterium', mhc: 'MHC II', t: 'CD4', name: 'helper T cell', end: 'Cytokines: macrophages get hungrier, B cells and CD8 cells get going. Like every cell with a nucleus, a macrophage also has MHC I.' },
  { id: 'B cell that swallowed its antigen', mhc: 'MHC II', t: 'CD4', name: 'helper T cell', end: 'The go-ahead: the B cell divides and becomes plasma and memory cells.' },
  { id: 'healthy muscle cell', mhc: 'MHC I', t: 'none', name: 'nobody', end: 'It shows only its own pieces. The T cells that would react were weeded out in the thymus.' },
  { id: 'red blood cell', mhc: 'none', t: 'none', name: 'nobody', end: 'No nucleus, no MHC I. That’s why malaria parasites like hiding here.' },
] as const
/** Clones after n divisions. */
export const clones = (div: number) => 2 ** div
/** Antibody level (relative) by day; second contact is faster, higher, lasts longer. */
export const answer = (day: number, second: boolean) => { const lag = second ? 2 : 7, top = second ? 100 : 12, up = second ? 2 : 3, down = second ? 60 : 14, t = day - lag; return t <= 0 ? 0 : top * (1 - Math.exp(-t / up)) * Math.exp(-Math.max(0, t - 7) / down) }
export const PARTS = [
  { id: 'tip', line: 'Variable region: differs in every B cell. Two identical grips per antibody.' },
  { id: 'heavy', line: 'Two heavy chains, the long inner ones. They decide the class (IgG, IgA …).' },
  { id: 'light', line: 'Two light chains outside on the arms.' },
  { id: 'bridge', line: 'Disulfide bridges between cysteines hold the four chains together.' },
  { id: 'stem', line: 'Constant region (Fc). Macrophages hold on here, complement as well.' },
] as const
export const CLASSES: SortCard[] = [
  { say: 'The first one in a new infection, five in a star.', pick: 'IgM', why: 'Ten grips, great at clumping.' },
  { say: 'The most common in the blood. Crosses the placenta.', pick: 'IgG', why: 'Protects the baby for the first months.' },
  { say: 'In breast milk, tears, saliva and mucus.', pick: 'IgA', why: 'Guards the entrances, in pairs.' },
  { say: 'On mast cells. Hay fever and worms.', pick: 'IgE', why: 'Pollen links two of them, histamine shoots out.' },
  { say: 'Hardly any in the blood. Sits as a receptor on B cells that haven’t met their antigen yet.', pick: 'IgD', why: 'Next to IgM on the surface. It waits.' },
]
export const joined = (v: number, d: number, j: number) => v * d * j
/** Passage: made-up data. Virus killing (%) by T cells from mouse type a or b on target cells. */
export const LYSIS = [{ id: 'cells of type a, infected with virus 1', kill: 76 }, { id: 'cells of type a, not infected', kill: 3 }, { id: 'cells of type b, infected with virus 1', kill: 4 }, { id: 'cells of type a, infected with virus 2', kill: 5 }] as const
