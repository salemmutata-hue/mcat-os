/** The classic experiments for the 1C.1 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Griffith 1928: does the mouse die? Live smooth bacteria kill. Live rough ones do once dead smooth ones hand over their DNA. */
export const GRIFFITH = [
  { id: 'liveS', label: 'live smooth', dies: true, say: 'The coat hides the bacteria from the immune system. The mouse dies.' },
  { id: 'liveR', label: 'live rough', dies: false, say: 'Without a coat they are eaten by immune cells. The mouse lives.' },
  { id: 'deadS', label: 'heat-killed smooth', dies: false, say: 'Dead bacteria can’t multiply. The mouse lives.' },
  { id: 'mix', label: 'live rough + dead smooth', dies: true, say: 'Two harmless things, and the mouse dies! In its blood swim LIVE smooth bacteria.' },
]
/** Avery, MacLeod and McCarty 1944: transformation works unless DNA is destroyed. */
export const ENZYMES = [
  { id: 'none', label: 'nothing', cuts: '', works: true },
  { id: 'protease', label: 'protease', cuts: 'protein', works: true },
  { id: 'rnase', label: 'RNase', cuts: 'RNA', works: true },
  { id: 'dnase', label: 'DNase', cuts: 'DNA', works: false },
]
/** Hershey and Chase 1952: where most of each label is after blending and spinning. */
export const whereIs = (isotope: 'P' | 'S') => (isotope === 'P' ? 'pellet' : 'liquid')
/** The passage: colonies that can live with an antibiotic after treatment of the extract. Practice data. */
export const COLONIES = [
  { id: 'No extract', n: 2 }, { id: 'Extract, untreated', n: 412 }, { id: 'Extract + protease', n: 405 },
  { id: 'Extract + RNase', n: 398 }, { id: 'Extract + DNase', n: 3 }, { id: 'Extract + heated DNase', n: 407 },
]
