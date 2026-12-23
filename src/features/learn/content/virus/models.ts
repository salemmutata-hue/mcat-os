/** Virus structure helpers for the 2B.5 lessons. Tested in src/__tests__/learn.test.tsx. */
export const SIZES = [
  { at: 0.03, name: 'poliovirus', icon: '⚽' }, { at: 0.1, name: 'influenza virus or HIV', icon: '🦠' }, { at: 2, name: 'E. coli', icon: '💊' }, { at: 8, name: 'red blood cell', icon: '🔴' }, { at: 20, name: 'a typical animal cell', icon: '🍳' }, { at: 100, name: 'a human egg cell', icon: '🥚' },
] as const
/** The simplest tool that shows something of this size in micrometres. */
export const tool = (um: number) => (um < 0.2 ? 'electron microscope' : um < 100 ? 'light microscope' : 'your eye, just barely')
/** The named thing closest to a size, on a log scale. */
export const nearest = (um: number) => [...SIZES].sort((a, b) => Math.abs(Math.log(a.at / um)) - Math.abs(Math.log(b.at / um)))[0]
export type Coat = 'enveloped' | 'naked'
export const STRESS = [{ id: 'soap', label: 'soap' }, { id: 'drying', label: 'drying out' }, { id: 'stomach acid', label: 'stomach acid' }] as const
/** Rule of thumb: the lipid envelope is the weak spot. */
export const survives = (coat: Coat) => coat === 'naked'
export const GENOMES = [
  { id: 'DNA', ex: 'herpesvirus', where: 'nucleus', brings: 'usually nothing extra', path: ['DNA', 'mRNA', 'protein'], why: 'The host’s own enzymes can read and copy DNA.' },
  { id: '+RNA', ex: 'poliovirus, coronavirus', where: 'cytoplasm', brings: 'nothing extra', path: ['+RNA', 'protein'], why: 'It already is mRNA. Among the first proteins it has made is its own RNA copier.' },
  { id: '−RNA', ex: 'rabies virus', where: 'cytoplasm', brings: 'an RNA copier', path: ['−RNA', '+RNA', 'protein'], why: 'It’s the mirror image of mRNA. The host has nothing to copy RNA from RNA, so the virus has to bring it along.' },
  { id: 'retrovirus', ex: 'HIV', where: 'nucleus', brings: 'reverse transcriptase', path: ['+RNA', 'DNA', 'mRNA', 'protein'], why: 'It is +RNA, but takes the detour through DNA. And no host cell enzyme does that job for it.' },
] as const
/** Passage: three agents, practice data. Percent of infectivity left. */
export const AGENTS = [{ id: '1', filter: 100, soap: 2, dnase: 100, copier: 'yes' }, { id: '2', filter: 98, soap: 97, dnase: 100, copier: 'no' }, { id: '3', filter: 0, soap: 5, dnase: 100, copier: 'no' }] as const
