/** Gene control in eukaryotes for the 1B.9 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Which activators each gene needs. Invented names, real principle. */
export const GENES = [
  { id: 'liver', name: 'Liver gene', needs: ['A', 'B'] },
  { id: 'lens', name: 'Eye lens gene', needs: ['B', 'C'] },
  { id: 'house', name: 'Housekeeping gene', needs: [] as string[] },
]
export const isOn = (needs: string[], present: string[]) => needs.every((n) => present.includes(n))

/** How readable a gene is. Schematic, in percent. */
export const reading = (acetyl: boolean, methyl: boolean) => (methyl ? 3 : acetyl ? 100 : 15)

/** Growth signals: one altered gas allele is enough, the brake fails only when both alleles are lost. */
export function growth(gasAltered: number, brakesLost: number) {
  const gas = gasAltered >= 1
  const noBrake = brakesLost >= 2
  return { gas, noBrake, speed: 1 + (gas ? 1 : 0) + (noBrake ? 1 : 0), say: gas && noBrake ? 'racing' : gas ? 'too fast: gas stuck' : noBrake ? 'too fast: no brake' : 'under control' }
}

/** The passage. mRNA of gene T, percent of healthy cells. */
export const TUMOR = [
  { id: 'Healthy cells', mrna: 100 },
  { id: 'Tumor', mrna: 4 },
  { id: 'Tumor + drug D (blocks DNA methylation)', mrna: 78 },
  { id: 'Tumor + drug H (blocks HDAC)', mrna: 22 },
]
