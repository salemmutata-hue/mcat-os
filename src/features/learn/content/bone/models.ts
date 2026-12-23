import type { SortCard } from '../../SortLab'
/** Skeleton for the 3B.10 lessons. Tested in src/__tests__/learn.test.tsx. */
export const JOBS: SortCard[] = [
  { say: 'Ribs around the heart and lungs', pick: 'Protection', why: 'A cage that can still breathe.' },
  { say: 'The thighbone carries you', pick: 'Support', why: 'Rigid and yet springy.' },
  { say: 'The forearm as a lever', pick: 'Movement', why: 'The joint is the pivot, the muscle pulls.' },
  { say: 'Red marrow in the hip', pick: 'Making blood', why: 'Hematopoiesis: millions of red cells a second.' },
  { say: 'Calcium for a heartbeat when you’ve had no milk', pick: 'Storage', why: 'About 99% of your calcium is in bones and teeth. Fat is stored in yellow marrow.' },
]
export const PARTS = [
  { id: 'epiphysis', say: 'The end. Outside compact, inside spongy bone with red marrow. A cap of cartilage at the joint.' },
  { id: 'growth plate', say: 'Cartilage that keeps dividing and turns to bone. Closes at about 18 (estrogen does it, in both sexes). Then you’re done growing.' },
  { id: 'metaphysis', say: 'The flare between end and shaft.' },
  { id: 'diaphysis', say: 'The shaft: a tube of compact bone. Light, but hard to bend.' },
  { id: 'marrow cavity', say: 'In adults mostly yellow marrow: fat.' },
  { id: 'periosteum', say: 'The skin around the bone: nerves, vessels, new bone cells. That’s why a kick in the shin hurts so much.' },
] as const
export const JOINTS = [
  { id: 'skull seams', move: 0, kind: 'Immovable', say: 'Tough fibers. In a baby they’re still open, so the head fits through at birth.' },
  { id: 'vertebrae', move: 12, kind: 'Slightly movable', say: 'Fibrous cartilage as a shock absorber: the discs.' },
  { id: 'knee', move: 140, kind: 'Freely movable: hinge', say: 'Smooth hyaline cartilage, a capsule, and synovial fluid as oil. A hinge bends one way, like the elbow, up to about 140°.' },
  { id: 'hip', move: 85, kind: 'Freely movable: ball and socket', say: 'A ball in a cup, like the shoulder. It’s drawn in one direction here; yours also swings out, back and in circles.' },
] as const
export const TISSUES: SortCard[] = [
  { say: 'Achilles: from calf muscle to heel bone', pick: 'Tendon', why: 'Muscle to bone. Parallel collagen.' },
  { say: 'Cruciate: from thighbone to shinbone', pick: 'Ligament', why: 'Bone to bone. Holds the knee together.' },
  { say: 'Smooth caps on the joint, and rings in the windpipe', pick: 'Hyaline cartilage', why: 'The most common kind.' },
  { say: 'You bend your ear, and it springs back', pick: 'Elastic cartilage', why: 'With elastin.' },
  { say: 'Disc between two vertebrae', pick: 'Fibrous cartilage', why: 'Lots of collagen, takes pressure.' },
]
export const CELLS: SortCard[] = [
  { say: 'Builds new matrix', pick: 'Osteoblast', why: 'B for build.' },
  { say: 'Dissolves bone with acid and enzymes', pick: 'Osteoclast', why: 'C for chew. A relative of the macrophages, with many nuclei.' },
  { say: 'Sits walled in and senses load', pick: 'Osteocyte', why: 'A former osteoblast, connected by tiny canals.' },
  { say: 'Lives in cartilage', pick: 'Chondrocyte', why: 'No vessels nearby, so it heals slowly.' },
]
/** Blood calcium (mg/dL): who acts, and how strongly (0 to 1). Normal about 8.5 to 10.5. */
export const pth = (ca: number) => 1 / (1 + Math.exp((ca - 9.2) * 2.6))
export const calcitonin = (ca: number) => 1 / (1 + Math.exp((10.6 - ca) * 2.6))
/** Bone mass (% of the peak) by age; `drop`: estrogen falls at 50. Typical shape. */
export const mass = (age: number, drop: boolean) => { const up = 100 / (1 + Math.exp(-(age - 13) / 3.6)), loss = Math.max(0, age - 35) * 0.45, extra = drop ? 14 * (1 - Math.exp(-Math.max(0, age - 50) / 6)) : 0; return up - loss - extra }
/** Passage: made-up data. Osteoclasts per dish after a week. */
export const DISH = [{ id: '1', cells: 'precursors + osteoblasts', add: 'nothing', n: 10 }, { id: '2', cells: 'precursors + osteoblasts', add: 'PTH', n: 62 }, { id: '3', cells: 'precursors alone', add: 'PTH', n: 1 }, { id: '4', cells: 'precursors alone', add: 'RANKL', n: 58 }, { id: '5', cells: 'precursors + osteoblasts', add: 'PTH + trap for RANKL', n: 3 }] as const
