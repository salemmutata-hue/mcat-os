import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ChargeSteps, CostLab, CycleLab, DrugLab, ExtractTable, PtmLab, SignalSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.6 Translation: three lessons, in teaching order. */
export const translation: LearnSubtopic = {
  code: '1B.6',
  hook: 'A machine made of RNA reads letters and spits out a chain that folds itself into muscle, hair and hormones.',
  passages: [
    {
      id: 'extract',
      title: 'Substance X',
      text: ['Soil fungi make a substance X that kills bacteria. Researchers add it to extracts with ribosomes of different origin and measure how much protein is still made (Table 1).'],
      figure: () => h(ExtractTable),
    },
  ],
  lessons: [
    {
      id: '1B.6-1',
      title: 'The kitchen crew',
      emoji: '👩‍🍳',
      blurb: 'mRNA, tRNA, rRNA and the ribosome.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The interpreter', emoji: '🗣️', text: ['One person speaks only “letters”, the other only “amino acid”. They need an **interpreter** who knows both.', 'That’s **tRNA**: at one end it reads three letters, at the other it holds the matching amino acid. But who makes sure that it holds the **right** one? There’s a strict examiner for that.'] },
        { kind: 'teach', title: 'Three RNAs, three jobs', text: ['• **mRNA:** the recipe', '• **tRNA:** the interpreter. The amino acid hangs on its **3′ end** (always …CCA), the **anticodon** is at the opposite end.', '• **rRNA:** frame and heart of the ribosome', 'The **ribosome** has a small subunit (reads) and a large one (links).', '**Bacteria:** 30S + 50S = **70S**. **We:** 40S + 60S = **80S**. S measures how fast something sinks, which depends on shape too, so the numbers don’t add up.'], remember: 'Small reads, large links.' },
        { kind: 'animate', title: 'Charging the tRNA', visual: ChargeSteps, steps: ['For each amino acid there’s an **aminoacyl-tRNA synthetase**. It takes the amino acid and **ATP**.', 'ATP → **AMP**: two high-energy bonds. The amino acid is now activated.', 'Only the tRNA that fits is let in.', 'The amino acid moves to its 3′ end. **The energy for the later peptide bond is stored here.**'] },
        { kind: 'teach', title: 'The real guardians', text: ['The ribosome only checks whether codon and anticodon fit. **What** hangs on the tRNA it doesn’t see.', 'So the truth of the code depends on the **synthetases**. Many have a second pocket that throws out wrong amino acids: **proofreading**.', '**Three places** of the ribosome:', '• **A**: Arrival', '• **P**: Peptide', '• **E**: Exit'], remember: 'APE: Arrive, Peptide, Exit.' },
        { kind: 'check', question: { id: '1B.6-1a', prompt: 'A chemist turns the Cys on a finished tRNA into Ala. What does the ribosome put in at a Cys codon?', options: ['Ala', 'Cys', 'Nothing', 'Stop'], answer: 0, why: ['It trusts the anticodon. The experiment was really done.', 'It isn’t there any more.', 'The anticodon fits.', 'The codon isn’t a stop.'] } },
        { kind: 'explore', title: 'Where antibiotics strike', text: 'Four medicines, four places.', visual: () => h(DrugLab) },
        { kind: 'mnemonic', title: 'Odd or even?', phrase: 'EUkaryotes are EVen: 40, 60, 80. PrOkaryotes are Odd: 30, 50, 70', parts: [{ cue: 'Even', means: 'Eukaryotes: 40S, 60S, 80S' }, { cue: 'Odd', means: 'Prokaryotes: 30S, 50S, 70S' }], note: 'A classic student mnemonic.' },
        { kind: 'check', question: { id: '1B.6-1b', prompt: 'Which end of the tRNA carries the amino acid?', options: ['The 3′ end', 'The 5′ end', 'The anticodon', 'The middle'], answer: 0, why: ['…CCA-3′.', 'It is close by, but bare.', 'It reads the codon.', 'It holds the shape.'] } },
      ],
    },
    {
      id: '1B.6-2',
      title: 'Start, go, stop',
      emoji: '🎡',
      blurb: 'Drive the ribosome yourself, codon by codon.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'The assembly line', emoji: '🏭', text: ['In a cell of the bacterium E. coli thousands of ribosomes work, each linking about **20 amino acids per second**. On one mRNA there are often many at once, like pearls on a string: a **polysome**.', 'Each does the same three moves again and again. If you can do them once, you can do them a thousand times.'] },
        { kind: 'teach', title: 'Finding the start', text: ['**Bacteria:** the 30S subunit pairs with the **Shine-Dalgarno sequence** just before AUG. The first amino acid is **formyl-Met** (fMet).', '**Eukaryotes:** the 40S subunit binds at the **5′ cap** and **scans** to the first AUG. First amino acid: **Met**.', '**Initiation factors** (IF, eIF) and **GTP** help. Then the large subunit closes.', 'The first tRNA goes straight to **P**.'], remember: 'Bacteria: by address. We: from the cap, looking.' },
        { kind: 'explore', title: 'Drive the ribosome', text: 'Tap “Go on” and watch A, P and E. When does the chain jump?', visual: () => h(CycleLab) },
        { kind: 'teach', title: 'The three moves', text: ['**1. In:** tRNA enters at **A** (EF-Tu, **GTP**).', '**2. Bond:** the chain moves from the tRNA in **P** onto the amino acid in **A**. Done by **rRNA**, no extra energy.', '**3. On:** one codon further (EF-G, **GTP**). A → P → E.', '**Stop:** a **release factor** at A, **water** frees the chain, the subunits part.', 'mRNA is read **5′ → 3′**, the protein grows **N → C**.'], remember: 'In, bond, on.' },
        { kind: 'check', question: { id: '1B.6-2a', prompt: 'Just after the peptide bond, before moving on: where is the growing chain?', options: ['On the tRNA in the A site', 'On the tRNA in the P site', 'On the tRNA in the E site', 'On the mRNA'], answer: 0, why: ['The chain jumps onto the newcomer.', 'It is empty now.', 'Empty tRNA leaves there.', 'It hangs only on tRNA.'] } },
        { kind: 'explore', title: 'What does a protein cost?', text: 'Choose a length.', visual: () => h(CostLab) },
        { kind: 'match', title: 'Who is it?', intro: 'Match factor and job.', pairs: [['EF-Tu', 'Brings tRNA to A'], ['EF-G', 'Moves the ribosome on'], ['Release factor', 'Recognizes stop'], ['Shine-Dalgarno', 'Start address in bacteria']] },
        { kind: 'mnemonic', title: 'A, P, E', phrase: 'Tu brings you TO the A, G lets you GO', parts: [{ cue: 'TO', means: 'EF-Tu: tRNA into the A site' }, { cue: 'GO', means: 'EF-G: on by one codon' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.6-2b', prompt: 'Each step of the ribosome moves it by how many letters?', options: ['3', '1', '9', '64'], answer: 0, why: ['One codon.', 'Then the frame would slip.', 'Three sites cover 9 letters, but it moves only 3.', 'That is the number of codons.'] } },
      ],
    },
    {
      id: '1B.6-3',
      title: 'After the chain',
      emoji: '🎁',
      blurb: 'Folding, sending, decorating, throwing away.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'The unpacked furniture', emoji: '🪑', text: ['The box has arrived, all parts are there. But a pile of boards isn’t a chair yet. It has to be **folded together**, perhaps **painted**, perhaps something must be **sawn off**, and it has to reach the **right room**.', 'So it is with a fresh protein.'] },
        { kind: 'teach', title: 'Folding', text: ['The sequence holds the plan of the shape (**Anfinsen**, see **1A.2**).', 'In the crowded cell, however, fresh chains stick to each other. **Chaperones** (heat shock proteins) keep them apart until they’ve folded, using ATP.', 'What remains misfolded gets **ubiquitin** and goes to the **proteasome**.'], remember: 'Chaperones don’t know the shape. They only prevent bad company.' },
        { kind: 'animate', title: 'The address: signal peptide', visual: SignalSteps, steps: ['For proteins to be sent out, the chain begins with a **greasy signal sequence**.', 'The **SRP** (RNA plus protein) grabs it and pauses translation.', 'It docks at the **rough ER**. The chain is threaded in while it’s being made.', 'A peptidase cuts the signal off. On it goes to the **Golgi** (**2A.2**).'] },
        { kind: 'check', question: { id: '1B.6-3a', prompt: 'Which protein is made on FREE ribosomes?', options: ['An enzyme of glycolysis', 'Insulin', 'An antibody', 'An ion channel of the plasma membrane'], answer: 0, why: ['It stays in the cytosol.', 'It is secreted: via the ER.', 'It is secreted: via the ER.', 'Membrane proteins go via the ER.'] } },
        { kind: 'explore', title: 'Decorate a protein', text: 'Six changes. What does each do?', visual: () => h(PtmLab) },
        { kind: 'teach', title: 'Post-translational modification', text: ['Changes **after** translation. So a cell gets far more kinds of protein than genes.', '**Reversible** (a switch): phosphate, acetyl, methyl.', '**One-way:** cutting. Good for enzymes that are dangerous too early (**zymogens**) and for hormones.', '**Bacteria** can’t attach our sugars. That’s why some medicines have to be made in mammalian cells.'], remember: 'Phosphate switches, ubiquitin condemns, sugar shows, cutting awakens.' },
        { kind: 'mnemonic', title: 'Post-translational jobs', phrase: 'Proud Geese Love Unusual Cut Sweaters', parts: [{ cue: 'Proud Geese', means: 'Phosphate, Glycan (sugar)' }, { cue: 'Love Unusual', means: 'Lipid, Ubiquitin' }, { cue: 'Cut Sweaters', means: 'Cutting, S–S bridge' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.6-3b', prompt: 'A patient’s proinsulin is not cut. What do you expect in the blood?', options: ['Much proinsulin, little active insulin', 'Much insulin', 'No C-peptide and no proinsulin', 'High ubiquitin'], answer: 0, why: ['It hardly works uncut, so blood sugar rises.', 'It has to be cut first.', 'Proinsulin is there. C-peptide is missing.', 'It has nothing to do with it.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Translation', sources: [], note: 'From letters to amino acids.' },
    { id: 1, parent: 0, label: 'tRNA', sources: [], note: 'Synthetase, ATP → AMP. 3′ end.' },
    { id: 2, parent: 0, label: 'Ribosome', sources: [], note: '70S, 80S. rRNA links.' },
    { id: 3, parent: 2, label: 'A, P, E', sources: [], note: 'In, bond, on. First tRNA at P.' },
    { id: 4, parent: 0, label: 'Start and stop', sources: [], note: 'Shine-Dalgarno or cap. Release factor.' },
    { id: 5, parent: 0, label: 'Energy', sources: [], note: '4 bonds per amino acid.' },
    { id: 6, parent: 0, label: 'Afterward', sources: [], note: 'Folding, SRP, phosphate, sugar, cutting.' },
  ],
  connections: [
    { code: '1B.4', label: 'Genetic code', why: 'The dictionary.' },
    { code: '1A.2', label: 'Protein structure', why: 'How the chain folds.' },
    { code: '2A.2', label: 'Membrane-bound organelles', why: 'ER and Golgi.' },
    { code: '1A.5', label: 'Control of enzyme activity', why: 'Phosphate and zymogens.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope and key rules follow a point list made from your class slides (chapter 31), Examkrackers Biology pp. 38–41, your ReKap notes, 300 High-Yield questions and your molecular biology question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Targets of the four antibiotics, the Cys-to-Ala tRNA experiment, ubiquitin, sites of modification and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
