import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AssayTable, CycleSteps, DrugLab, HivSteps, LysogenLab, PrionLab, SuspectLab, TransductionSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2B.6 Viral life cycle: four lessons, in teaching order. */
export const virusCycle: LearnSubtopic = {
  code: '2B.6',
  hook: 'Break in, take over the kitchen, cook a hundred copies of yourself, leave. Or: move in and keep quiet.',
  passages: [
    {
      id: 'assay',
      title: 'Three compounds against a retrovirus',
      text: ['Human T cells are treated with a compound and then infected with a retrovirus. After two days a lab measures viral DNA in the cells, viral DNA in the chromosomes, new particles in the medium, and how many of them infect fresh cells (Table 1).'],
      figure: () => h(AssayTable),
    },
  ],
  lessons: [
    {
      id: '2B.6-1',
      title: 'Six steps of a break-in',
      emoji: '🔑',
      blurb: 'From docking to getting out.',
      covers: [0, 1, 2, 3, 4],
      slides: [
        { kind: 'story', title: 'The heist', emoji: '🏭', text: ['Someone has a **key** to the toy factory. They get in at night, put **their own blueprint** on the belt, and go to sleep.', 'In the morning the machines build only **burglars**. The factory pays for power and material.'] },
        { kind: 'animate', title: 'The way through', visual: CycleSteps, steps: ['**Attachment:** a viral protein fits a **receptor**. That decides which hosts and which tissues it infects.', '**Entry:** enveloped ones **fuse** or are swallowed by **endocytosis**. Naked ones can’t fuse. Phages **inject**.', '**Uncoating.**', '**The host’s tools:** its ribosomes, nucleotides, tRNA, ATP.', '**Self-assembly:** the parts fit together **without a plan from outside**.', '**Release:** **lysis**, cell death, or **budding**.'] },
        { kind: 'teach', title: 'Where the work happens', text: ['**DNA viruses:** mostly in the **nucleus**. **+RNA viruses:** in the **cytoplasm**.', 'Viruses don’t **divide**. They’re built like cars. That’s why their number rises in **jumps**: nothing for a while, then hundreds at once.', '**Budding** gives them the envelope and lets the cell live on for a time.'], remember: 'Built, not divided.' },
        { kind: 'mnemonic', title: 'Six steps', phrase: 'All Evil Uncles Copy And Run', parts: [{ cue: 'All', means: 'Attach' }, { cue: 'Evil', means: 'Enter' }, { cue: 'Uncles', means: 'Uncoat' }, { cue: 'Copy', means: 'Copy and make parts' }, { cue: 'And', means: 'Assemble' }, { cue: 'Run', means: 'Release' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.6-1a', prompt: 'Which virus can enter by fusing with the membrane?', options: ['Only one with an envelope', 'Only a naked one', 'Only a phage', 'Every virus'], answer: 0, why: ['Lipid merges with lipid.', 'It has no lipid.', 'It injects.', 'It takes an envelope.'] } },
      ],
    },
    {
      id: '2B.6-2',
      title: 'Burst or sleep',
      emoji: '😴',
      blurb: 'Lytic, lysogenic, and transduction.',
      covers: [1, 5],
      slides: [
        { kind: 'story', title: 'Robber or sleeper agent', emoji: '🕶️', text: ['One phage **smashes** everything and leaves. The other moves into the attic, says nothing for years, and lets the family pass it on to the children.', 'Until the house catches fire. Then it packs and **runs**.'] },
        { kind: 'explore', title: 'Wake the sleeper', text: 'Let it divide, then turn on the UV light.', visual: () => h(LysogenLab) },
        { kind: 'teach', title: 'Two cycles', text: ['**Lytic:** host DNA is broken down, phages are built, the cell **bursts**. Phages that can only do this are **virulent**.', '**Lysogenic:** the DNA joins the chromosome as a **prophage**, kept quiet by a **repressor**. Phages that can do this are **temperate**.', '**Waking (induction):** UV or chemicals damage the DNA, the phage switches to lytic.', 'Advantage for the host: it’s often **immune** to a second phage of the same kind.'], remember: 'Lytic: burst. Lysogenic: along for the ride.' },
        { kind: 'animate', title: 'Transduction', visual: TransductionSteps, steps: ['Lytic phage: the host’s DNA lies about in **pieces**.', 'When packing, one head catches a piece of **host DNA**.', 'This phage can still **dock and inject**.', 'The recipient doesn’t get a virus but **bacterial genes**, for example for resistance.'] },
        { kind: 'teach', title: 'Generalized or specialized', text: ['**Generalized:** **any** gene, by chance, in the lytic cycle.', '**Specialized:** a **prophage** cuts itself out sloppily and takes its **neighbors** along. So always the same genes.'], remember: 'General: anything. Special: the neighbors.' },
        { kind: 'mnemonic', title: 'Two cycles', phrase: 'Lytic splits it, lysogenic sits', parts: [{ cue: 'splits it', means: 'Bursts the cell' }, { cue: 'sits', means: 'Stays in the genome' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.6-2a', prompt: 'You find a bacterium that has a phage’s DNA in its chromosome and divides normally. This is', options: ['lysogenic', 'lytic', 'transformation', 'a viroid'], answer: 0, why: ['The prophage sleeps.', 'Then it would soon burst.', 'That would be naked DNA.', 'That’s RNA in plants.'] } },
      ],
    },
    {
      id: '2B.6-3',
      title: 'HIV: writing backwards',
      emoji: '🎗️',
      blurb: 'The retrovirus life cycle, and where drugs step in.',
      covers: [6],
      slides: [
        { kind: 'story', title: 'From a death sentence to a pill', emoji: '💊', text: ['In 1990, the diagnosis was nearly always fatal. Today someone who takes treatment every day can grow old, and pass the virus to **no one** through sex while it can’t be detected.', 'It works because people understood **every step** of the virus. Here they are.'] },
        { kind: 'animate', title: 'Six steps', visual: HivSteps, steps: ['**gp120** on the virus binds **CD4** on **helper T cells**, plus a **co-receptor** (CCR5 or CXCR4).', '**Fusion.** Two copies of **+RNA** and the enzymes come in.', '**Reverse transcriptase:** RNA → DNA. It makes many mistakes, so the virus changes fast.', '**Integrase:** the DNA goes into the nucleus and becomes a **provirus**.', '**The cell’s own RNA polymerase II** makes mRNA and new genomes.', '**Budding.** Then **protease** cuts the long proteins: only now is it infectious.'] },
        { kind: 'explore', title: 'Stop it', text: 'Which drug stops which step?', visual: () => h(DrugLab) },
        { kind: 'teach', title: 'Why it’s so hard to beat', text: ['It hits the **helper T cells**, the coordinators of the defense (**3B**). When they’re gone, other infections win: **AIDS**.', '**Provirus:** sleeps in long-lived cells, out of reach of these drugs.', '**Many mistakes in copying:** resistance to one drug comes quickly. So people take **several at once**.'], remember: 'Hidden, changeable, and at the control center.' },
        { kind: 'mnemonic', title: 'Three enzymes', phrase: 'Rewrite, Insert, Prune', parts: [{ cue: 'Rewrite', means: 'Reverse transcriptase' }, { cue: 'Insert', means: 'Integrase' }, { cue: 'Prune', means: 'Protease' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.6-3a', prompt: 'Some people have a CCR5 that doesn’t reach the cell surface. Many HIV strains hardly infect them. Why?', options: ['The co-receptor for entry is missing', 'Reverse transcriptase is missing', 'Their DNA can’t be cut', 'They have no T cells'], answer: 0, why: ['CD4 alone isn’t enough.', 'The virus brings that.', 'It’s not about that.', 'They do.'] } },
      ],
    },
    {
      id: '2B.6-4',
      title: 'Even less than a virus',
      emoji: '🌀',
      blurb: 'Prions and viroids.',
      covers: [7],
      slides: [
        { kind: 'story', title: 'One bent paper clip', emoji: '📎', text: ['Imagine a box of paper clips where **one** is bent. Every clip it touches **bends too**. In the end the box is one big tangle.', 'Nothing was added. No plan, no genes. That’s a **prion**.'] },
        { kind: 'explore', title: 'Contagious folding', text: 'Let time pass.', visual: () => h(PrionLab) },
        { kind: 'teach', title: 'Prions', text: ['**Only protein.** A normal protein of our nerve cells, **folded wrong**: **α-helix becomes β-sheet**.', 'It makes healthy copies fold over as well. They **clump**, nerve cells die.', '**Diseases:** Creutzfeldt-Jakob, mad cow disease, kuru. They begin after **years**.', 'Boiling, UV and DNase hardly help: there’s **no genome** to hit.'], remember: 'A shape that spreads.' },
        { kind: 'teach', title: 'Viroids', text: ['**Only RNA:** a tiny, naked **ring**. No capsid, **no protein** encoded.', 'Mostly in **plants** (potatoes!). They interfere with the plant’s genes.', '**Hepatitis D** resembles them, but needs **hepatitis B** for its coat.'], remember: 'Prion: protein without RNA. Viroid: RNA without protein.' },
        { kind: 'explore', title: 'Line-up', text: 'Compare the four suspects.', visual: () => h(SuspectLab) },
        { kind: 'bubbles', title: 'Who has a genome?', rounds: [{ target: 'Tap everything that contains NUCLEIC ACID', hits: ['Phage', 'Viroid', 'HIV', 'Bacterium', 'Plasmid'], misses: ['Prion', 'Empty capsid', 'Lysozyme'], lesson: 'Only the prion infects without a genome.' }] },
        { kind: 'mnemonic', title: 'Prion and viroid', phrase: 'PRotein is a PRion, viROID has RNA in a ring', parts: [{ cue: 'PR', means: 'Protein only' }, { cue: 'ring', means: 'Circular RNA only' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.6-4a', prompt: 'Mice that lack the gene for the normal prion protein are injected with prions. What do you expect?', options: ['They stay healthy', 'They get sick faster', 'They make the protein from the prion’s DNA', 'They pass it on as a virus'], answer: 0, why: ['There’s nothing to misfold.', 'They lack the raw material.', 'It has none.', 'It’s no virus.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Life cycle', sources: [], note: 'Needs a specific host cell.' },
    { id: 1, parent: 0, label: 'Six steps', sources: [], note: 'Attach to release.' },
    { id: 2, parent: 0, label: 'Lytic', sources: [], note: 'Builds and bursts.' },
    { id: 3, parent: 0, label: 'Lysogenic', sources: [], note: 'Sleeps as a prophage.' },
    { id: 4, parent: 2, label: 'Transduction', sources: [], note: 'Host genes packed by mistake.' },
    { id: 5, parent: 0, label: 'Retrovirus', sources: [], note: 'RNA to DNA, then built in.' },
    { id: 6, parent: 0, label: 'Prion', sources: [], note: 'Only protein.' },
    { id: 7, parent: 0, label: 'Viroid', sources: [], note: 'Only RNA.' },
  ],
  connections: [
    { code: '2B.5', label: 'Virus structure', why: 'Envelope and genome decide the route.' },
    { code: '2B.4', label: 'Bacterial genetics', why: 'Transduction is one of three routes.' },
    { code: '1B.5', label: 'Transcription', why: 'The provirus uses RNA polymerase II.' },
    { code: '1A.2', label: 'Protein structure', why: 'Prions: same sequence, different fold.' },
    { code: '3B.4', label: 'Immune system', why: 'What HIV switches off.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2B.', 'Written with a point list from your Kaplan Biology (chapter 1), Princeton Biology and UWorld Biology books, your question sets and your own lytic cycle notes. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The drug classes, CXCR4, what treatment achieves today, prion diseases by name and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
