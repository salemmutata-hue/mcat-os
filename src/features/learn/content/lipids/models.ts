/** Lipid data and small calculations used by the 5D.5 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

/** Melting points of fatty acids in °C, rounded to whole degrees from standard tables. `kinks` are cis double bonds. */
export interface FattyAcid { id: string; name: string; code: string; carbons: number; kinks: number; trans?: boolean; melts: number; from: string }
export const FATTY: FattyAcid[] = [
  { id: 'lauric', name: 'Lauric acid', code: '12:0', carbons: 12, kinks: 0, melts: 44, from: 'coconut oil' },
  { id: 'palmitic', name: 'Palmitic acid', code: '16:0', carbons: 16, kinks: 0, melts: 63, from: 'palm oil, butter' },
  { id: 'stearic', name: 'Stearic acid', code: '18:0', carbons: 18, kinks: 0, melts: 69, from: 'beef fat, cocoa butter' },
  { id: 'elaidic', name: 'Elaidic acid', code: '18:1 trans', carbons: 18, kinks: 0, trans: true, melts: 45, from: 'partly hydrogenated oil' },
  { id: 'oleic', name: 'Oleic acid', code: '18:1 cis', carbons: 18, kinks: 1, melts: 13, from: 'olive oil' },
  { id: 'linoleic', name: 'Linoleic acid', code: '18:2', carbons: 18, kinks: 2, melts: -5, from: 'sunflower oil' },
  { id: 'linolenic', name: 'α-Linolenic acid', code: '18:3', carbons: 18, kinks: 3, melts: -11, from: 'linseed, walnuts' },
]

/** One triacylglycerol takes three hydroxides. If base runs short, only that many ester bonds are cut. */
export function saponify(fat: number, base: number) {
  const soap = Math.min(3 * fat, base)
  return { soap, baseLeft: base - soap, estersLeft: 3 * fat - soap }
}

export type Backbone = 'glycerol' | 'sphingosine'
export type Head = 'acid' | 'none' | 'pc' | 'sugar' | 'oligo'
export interface Built { name: string; group: string; tails: string; note: string }
export const BUILDS: Record<string, Built> = {
  'glycerol-acid': { name: 'Triacylglycerol', group: 'Storage fat', tails: '3 fatty acids, 3 esters', note: 'No head at all, so it can’t build a membrane. It gathers in drops.' },
  'glycerol-none': { name: 'Diacylglycerol', group: 'Signal', tails: '2 fatty acids, 2 esters', note: 'A messenger inside the membrane.' },
  'glycerol-pc': { name: 'Phosphatidylcholine', group: 'Phospholipid', tails: '2 fatty acids, 2 esters', note: 'Also called lecithin. The most common membrane lipid in animals.' },
  'glycerol-sugar': { name: 'Glyceroglycolipid', group: 'Glycolipid', tails: '2 fatty acids, 2 esters', note: 'Rare in animals, but the main membrane lipid in chloroplasts.' },
  'sphingosine-none': { name: 'Ceramide', group: 'Sphingolipid', tails: '1 fatty acid by an amide, plus the tail of sphingosine', note: 'The parent of all sphingolipids.' },
  'sphingosine-pc': { name: 'Sphingomyelin', group: 'Sphingolipid and phospholipid', tails: '1 fatty acid by an amide, plus the tail of sphingosine', note: 'Common in the myelin around nerves.' },
  'sphingosine-sugar': { name: 'Cerebroside', group: 'Sphingolipid and glycolipid', tails: '1 fatty acid by an amide, plus the tail of sphingosine', note: 'One sugar, no phosphate.' },
  'sphingosine-oligo': { name: 'Ganglioside', group: 'Sphingolipid and glycolipid', tails: '1 fatty acid by an amide, plus the tail of sphingosine', note: 'Several sugars with sialic acid. Tay-Sachs disease is a failure to break one down.' },
}
export const build = (b: Backbone, head: Head): Built | undefined => BUILDS[`${b}-${head}`]

/** Isoprene units and carbons: one terpene unit is two isoprenes. */
export const terpeneCarbons = (units: number) => units * 10
