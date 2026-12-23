import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CoilLab, GenomeLab, LadderGel, OpenSteps, PartsLab, ZoomLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.7 Eukaryotic chromosome organization: two lessons, in teaching order. */
export const chromosomes: LearnSubtopic = {
  code: '1B.7',
  hook: 'Two meters of thread in a ball you can’t see, and every page can still be found.',
  passages: [
    {
      id: 'ladder',
      title: 'Cutting chromatin',
      text: ['Researchers treat DNA with an enzyme that cuts wherever it can reach DNA, no matter the sequence. Then they remove all protein and separate the pieces on a gel (Figure 1).', 'With another such enzyme they look at one gene, that for globin. In cells that will become red blood cells, it is destroyed quickly, in brain cells only slowly.'],
      figure: () => h(LadderGel),
    },
  ],
  lessons: [
    {
      id: '1B.7-1',
      title: 'Two meters in a speck',
      emoji: '🧶',
      blurb: 'Histones, nucleosomes and supercoils.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'The thread in the tennis ball', emoji: '🎾', text: ['If the nucleus were as big as a **tennis ball**, your DNA would be a thread of about **20 kilometers**. It has to go in, without knots, and be found again at any place.', 'What would you do? Wind it on **spools**. That’s exactly what cells do.'] },
        { kind: 'teach', title: 'The spool: the nucleosome', text: ['The spools are **histones**. Two each of **H2A, H2B, H3, H4** make a core of **eight**.', 'About **147 base pairs** go around it, almost two turns.', '**H1** isn’t in the core. It sits on the **linker** and closes the spool.', 'Histones are full of **Lys** and **Arg** (plus). DNA’s phosphate is minus. That holds, without caring about the sequence.', 'DNA + proteins = **chromatin**.'], remember: 'H1 is on the outside, alone.' },
        { kind: 'explore', title: 'Zoom out', text: 'From the helix to the X you know from pictures.', visual: () => h(ZoomLab) },
        { kind: 'check', question: { id: '1B.7-1a', prompt: 'A lot of salt is added to chromatin and the histones fall off. Which bond has it weakened?', options: ['Ionic attraction between Lys/Arg and phosphate', 'Hydrogen bonds between A and T', 'Phosphodiester bonds', 'Peptide bonds'], answer: 0, why: ['Salt ions shield the charges.', 'The helix is even steadier in salt.', 'Salt doesn’t cut the backbone.', 'The proteins stay whole.'] } },
        { kind: 'story', title: 'The telephone cord', emoji: '☎️', text: ['Old telephones had a curly cord. Turn the receiver a few times, and the cord curls **around itself**. It is a coil of a coil: a **supercoil**.', 'DNA does this whenever it is over- or underwound and can’t spin freely.'] },
        { kind: 'explore', title: 'Twist the ring', text: 'Take turns out, or put more in.', visual: () => h(CoilLab) },
        { kind: 'teach', title: 'Supercoils, sorted', text: ['**Negative** = underwound: opens easily. This is how cells keep DNA.', '**Positive** = overwound: arises **ahead** of helicase and polymerase.', '**Topoisomerases** cut, let turns out, and close again. Bacteria have **gyrase**, which puts in negative supercoils using ATP.', '**Bacteria:** mostly one **circular** chromosome, in the cytoplasm, supercoiled, **no true histones**, no telomeres. (Archaea are different: they do have histones.)', '**Eukaryotes:** several **linear** ones, on histones.'], remember: 'Underwound opens, overwound blocks.' },
        { kind: 'mnemonic', title: 'Which histone is alone?', phrase: 'Two pairs of twins hug the spool, H1 holds the door', parts: [{ cue: 'Two pairs of twins', means: 'H2A, H2B, H3, H4, twice each' }, { cue: 'holds the door', means: 'H1 closes the nucleosome at the linker' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.7-1b', prompt: 'When are chromosomes most tightly packed?', options: ['In metaphase of cell division', 'While genes are being read', 'During DNA copying', 'Always the same'], answer: 0, why: ['For moving without tearing.', 'For that they have to be open.', 'For that too.', 'It changes with the cell cycle.'] } },
      ],
    },
    {
      id: '1B.7-2',
      title: 'Loud, quiet and repeated',
      emoji: '📚',
      blurb: 'Euchromatin, heterochromatin, repeats, ends and waist.',
      covers: [1, 3, 4],
      slides: [
        { kind: 'story', title: 'The library with a cellar', emoji: '🗄️', text: ['Upstairs, books lie **open on tables**: anyone can read. In the cellar they stand **pressed together in crates**, there but silent.', 'Every cell has the same books. A liver cell only has different ones on the table than a brain cell.'] },
        { kind: 'animate', title: 'Open and closed', visual: OpenSteps, steps: ['**Euchromatin**: beads far apart. Light under the microscope. Genes can be read.', '**Heterochromatin**: pressed together. Dark. Mostly silent.', '**Constitutive**: dense in every cell. Centromeres and telomeres.', '**Facultative**: dense only in some. Example: in cells with two X chromosomes one of them is shut down, the **Barr body**.'] },
        { kind: 'mnemonic', title: 'Which one is open?', phrase: 'EUchromatin: YOU can read it. HETEROchromatin: HIDDEN', parts: [{ cue: 'EU / YOU', means: 'Loose, light, active' }, { cue: 'HETERO / HIDDEN', means: 'Dense, dark, silent' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.7-2a', prompt: 'You compare the insulin gene in a cell of the pancreas that makes insulin, and in a skin cell. What do you expect?', options: ['Open in the pancreas, dense in the skin', 'Missing in the skin', 'Dense in both', 'Different letters in each'], answer: 0, why: ['Same DNA, different packing.', 'Nearly all cells have all genes.', 'Then no insulin would be made.', 'The sequence is the same.'] } },
        { kind: 'explore', title: 'What is it made of?', text: 'Tap the parts of the human genome.', visual: () => h(GenomeLab) },
        { kind: 'teach', title: 'Once or a million times', text: ['**Single copy:** once per chromosome set. Most genes.', '**Moderately repetitive:** scattered jumping genes, but also genes needed in bulk, such as those for **rRNA**.', '**Highly repetitive:** short pieces in long rows, for example at centromeres. Rarely transcribed.', '**Experiment:** melt DNA and let it cool. Highly repetitive DNA finds a partner **fastest**, because there are so many. Single copy DNA takes **longest**.'], remember: 'Many copies, fast reunion.' },
        { kind: 'explore', title: 'Ends and waist', text: 'Tap the parts of a chromosome.', visual: () => h(PartsLab) },
        { kind: 'match', title: 'Place and task', intro: 'Match them.', pairs: [['Telomere', 'Protects the end'], ['Centromere', 'DNA of the waist'], ['Kinetochore', 'Protein plate for the spindle'], ['Barr body', 'Shut-down X']] },
        { kind: 'check', question: { id: '1B.7-2b', prompt: 'Melted DNA is cooled. Which part pairs up first?', options: ['Highly repetitive DNA', 'Single copy genes', 'All at once', 'None'], answer: 0, why: ['A fitting partner is always near.', 'They must search the longest.', 'Copy number matters.', 'Cooling lets strands pair.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Chromosome', sources: [], note: 'DNA plus protein: chromatin.' },
    { id: 1, parent: 0, label: 'Nucleosome', sources: [], note: '8 histones, 147 base pairs, H1 outside.' },
    { id: 2, parent: 0, label: 'Supercoils', sources: [], note: 'Negative opens. Topoisomerase, gyrase.' },
    { id: 3, parent: 0, label: 'Euchromatin', sources: [], note: 'Loose, active.' },
    { id: 4, parent: 0, label: 'Heterochromatin', sources: [], note: 'Dense, silent. Constitutive or facultative.' },
    { id: 5, parent: 4, label: 'Centromere, telomere', sources: [], note: 'Waist and ends. Repetitive.' },
    { id: 6, parent: 0, label: 'Repeats', sources: [], note: 'Pair up fastest after melting.' },
  ],
  connections: [
    { code: '1B.2', label: 'Replication', why: 'Telomeres and topoisomerase.' },
    { code: '1B.9', label: 'Control in eukaryotes', why: 'How chromatin is opened and closed.' },
    { code: '2C.1', label: 'Mitosis', why: 'Centromere, kinetochore and spindle.' },
    { code: '5D.2', label: 'Amino acids', why: 'The plus charge of Lys and Arg.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope and key rules follow a point list made from your McGraw-Hill Biology pp. 267–282, Kaplan Biology p. 211, your class slides and your molecular biology question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The shares of the genome, repeat classes and their reunion speed, supercoil signs, gyrase, the 30 nm debate and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage is a simplified version of classic experiments.'],
}
