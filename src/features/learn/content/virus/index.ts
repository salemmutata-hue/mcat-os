import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AgentTable, CoatLab, GenomeLab, PhageSteps, SizeLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2B.5 Virus structure: three lessons, in teaching order. */
export const virusStructure: LearnSubtopic = {
  code: '2B.5',
  hook: 'A letter in an envelope. It can’t do anything. Until somebody opens it.',
  passages: [
    {
      id: 'agents',
      title: 'Three infectious liquids',
      text: ['Three patients each have a different infection. The lab purifies the agent, treats samples and tests how much infectivity is left (Table 1). In addition it checks whether the purified particles contain an enzyme that copies RNA from RNA.'],
      figure: () => h(AgentTable),
    },
  ],
  lessons: [
    {
      id: '2B.5-1',
      title: 'A letter, not a creature',
      emoji: '✉️',
      blurb: 'What a virus consists of, what it lacks, and how small it is.',
      covers: [0, 1, 4],
      slides: [
        { kind: 'story', title: 'The chain letter', emoji: '📨', text: ['“Copy this letter 100 times and send it on.” The letter has no hands, no ink, no printer. **You** have those.', 'A virus is this letter: **instructions** in a wrapper.'] },
        { kind: 'teach', title: 'What’s in it, what’s not', text: ['**Always:** a **genome** (DNA **or** RNA) and a protein coat, the **capsid**, made of many equal pieces.', '**Sometimes:** a lipid **envelope** with viral proteins.', '**Never:** nucleus, organelles, **ribosomes**, metabolism of its own.', 'So it’s an **obligate intracellular parasite**: outside a cell it does nothing.'], remember: 'Text and wrapper, nothing else.' },
        { kind: 'explore', title: 'How small is small?', text: 'Slide from the virus to the egg cell.', visual: () => h(SizeLab) },
        { kind: 'teach', title: 'Sizes for the exam', text: ['**Virus:** 0.02 to 0.3 µm. **Bacterium:** 1 to 10 µm. **Animal cell:** 10 to 100 µm.', 'A light microscope ends at about **0.2 µm**: it takes an electron microscope for most viruses.', 'A **0.2 µm filter** holds back bacteria and lets most viruses through. That’s how they were discovered.'], remember: 'Virus : bacterium : cell, about 1 : 10 : 100.' },
        { kind: 'mnemonic', title: 'Virus', phrase: 'Bad news wrapped in protein', parts: [{ cue: 'bad news', means: 'The genome, DNA or RNA' }, { cue: 'wrapped in protein', means: 'The capsid' }], note: 'After a well-known saying by Peter Medawar.' },
        { kind: 'check', question: { id: '2B.5-1a', prompt: 'An extract makes plants sick even after passing a filter that holds back all bacteria. What does it suggest?', options: ['The agent is smaller than bacteria', 'The agent is a fungus', 'The filter made it', 'The agent has large ribosomes'], answer: 0, why: ['That’s how the tobacco mosaic virus was found.', 'Fungi are larger than bacteria.', 'No.', 'Nothing shows that.'] } },
      ],
    },
    {
      id: '2B.5-2',
      title: 'Lunar lander and soap bubble',
      emoji: '🛸',
      blurb: 'Phages, naked and enveloped viruses.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'The landing', emoji: '🌕', text: ['Six thin legs touch down. A tube lowers. Then a jerk, and the cargo shoots into the ground.', 'It’s not a moon lander. It’s a **bacteriophage** on an E. coli, 200 nanometers tall.'] },
        { kind: 'animate', title: 'How a phage injects', visual: PhageSteps, steps: ['**Head (capsid)** with double-stranded DNA.', '**Tail fibers** recognize a molecule on the surface: only the right host.', 'The **tail sheath** contracts and pushes the tube through wall and membrane.', 'Only the **genome** goes in. The empty coat stays **outside** (Hershey and Chase, **1C.1**).'] },
        { kind: 'explore', title: 'Which one survives?', text: 'Choose a virus and a treatment.', visual: () => h(CoatLab) },
        { kind: 'teach', title: 'Enveloped or naked', text: ['**Enveloped** (influenza, HIV, coronavirus): lipid from the host. **Sensitive** to soap, drying, acid. Often passed on by droplets, blood or sex.', '**Naked** (norovirus, polio): only protein. **Tough**, survives on door handles and in the stomach. Often fecal to oral.', 'Many antibodies bind to **surface proteins**: in the envelope or on the capsid.'], remember: 'The envelope sounds strong and is the weak spot.' },
        { kind: 'mnemonic', title: 'Envelope', phrase: 'The one in the fancy coat catches cold', parts: [{ cue: 'fancy coat', means: 'Lipid envelope' }, { cue: 'catches cold', means: 'Easier to destroy' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.5-2a', prompt: 'A phage’s tail fibers are changed by a mutation. What’s most likely?', options: ['It no longer recognizes its host', 'It has no genome', 'It infects humans', 'It loses its envelope'], answer: 0, why: ['The fibers are the key.', 'It’s in the head.', 'Our cells don’t have the lock.', 'This phage has none.'] } },
      ],
    },
    {
      id: '2B.5-3',
      title: 'Four ways to write a genome',
      emoji: '📜',
      blurb: 'DNA, +RNA, −RNA and retro.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Four spies with an order', emoji: '🕵️', text: ['All four want your kitchen to cook **their** dish.', 'One brings the **master book** (DNA). One a finished **order slip** (+RNA). One the slip in **mirror writing** (−RNA), plus a mirror. The fourth brings a slip and **sews** it into your master book (retro).'] },
        { kind: 'explore', title: 'Where to, and with what?', text: 'Choose a genome.', visual: () => h(GenomeLab) },
        { kind: 'teach', title: 'The logic behind it', text: ['Ribosomes read only **mRNA**, that is **+RNA**. So every virus has to get there.', '**DNA:** the host does it, mostly in the **nucleus**.', '**+RNA:** is ready. It needs an RNA copier for new genomes, but has it **made** after entry.', '**−RNA:** must **bring along** its **RNA-dependent RNA polymerase**.', '**Retro:** two copies of +RNA, brings **reverse transcriptase**.'], remember: 'What the host can’t do, the virus has to bring or have made.' },
        { kind: 'match', title: 'Genome and trick', intro: 'Match them.', pairs: [['−RNA', 'Brings an RNA copier'], ['+RNA', 'Goes straight to the ribosome'], ['Retrovirus', 'Writes itself into DNA'], ['DNA virus', 'Uses the host’s RNA polymerase in the nucleus']] },
        { kind: 'mnemonic', title: 'Plus and minus', phrase: 'Plus is plug and play, minus needs a machine', parts: [{ cue: 'plug and play', means: '+RNA is mRNA' }, { cue: 'a machine', means: '−RNA brings its polymerase' }], note: HOOK_NOTE },
        { kind: 'teach', title: 'Why RNA viruses change so fast', text: ['RNA copiers mostly **don’t proofread**. Every round brings errors, and so new variants.', 'If two influenza strains meet in one cell, they can also **swap whole pieces** of the genome.', 'That’s why there’s a new flu shot every year.'], remember: 'Hasty copying, new variants.' },
        { kind: 'check', question: { id: '2B.5-3a', prompt: 'Which virus needs an enzyme in the particle although its genome is +RNA?', options: ['HIV', 'poliovirus', 'coronavirus', 'herpesvirus'], answer: 0, why: ['A retrovirus: it goes by way of DNA.', 'Its RNA is translated at once.', 'Its RNA is translated at once.', 'It has DNA.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Virus', sources: [], note: 'Instructions in a wrapper.' },
    { id: 1, parent: 0, label: 'Capsid', sources: [], note: 'Protein, always there.' },
    { id: 2, parent: 0, label: 'Envelope', sources: [], note: 'Lipid from the host, the weak spot.' },
    { id: 3, parent: 0, label: 'Genome', sources: [], note: 'DNA or RNA.' },
    { id: 4, parent: 3, label: '+RNA', sources: [], note: 'Is mRNA.' },
    { id: 5, parent: 3, label: '−RNA', sources: [], note: 'Brings its copier.' },
    { id: 6, parent: 3, label: 'Retro', sources: [], note: 'RNA to DNA.' },
    { id: 7, parent: 0, label: 'Phage', sources: [], note: 'Head, tail, fibers.' },
    { id: 8, parent: 0, label: 'Size', sources: [], note: 'About a tenth of a bacterium.' },
  ],
  connections: [
    { code: '2B.6', label: 'Viral life cycle', why: 'What happens when the letter is opened.' },
    { code: '2B.1', label: 'Cell theory', why: 'Why a virus doesn’t count as alive.' },
    { code: '1C.1', label: 'Hershey and Chase', why: 'A phage proved that genes are DNA.' },
    { code: '2A.1', label: 'Membrane', why: 'What the envelope is made of.' },
    { code: '3B.4', label: 'Immune system', why: 'How the body recognizes the wrapper.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2B.', 'Written with a point list from your Kaplan Biology (chapter 1), Princeton Biology and UWorld Biology books and your cell biology question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'How each virus is passed on, missing proofreading, the yearly flu shot, the filter story and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the noted saying) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
