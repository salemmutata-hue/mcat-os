import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AminoDeck, DisulfideSteps, PeptideBondSteps, PeptideLab, ZwitterSteps } from '../aminoacids/visuals'
import { CornSteps, DigestLab, FrogTable, SwapLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1A.1 Amino acids, the biology side. 5D.2 teaches the chemistry in full; this one refreshes it and puts it to work. */
export const amino1a: LearnSubtopic = {
  code: '1A.1',
  hook: 'One wrong bead in a chain of 146 can bend a red blood cell into a sickle. Time to know your beads by heart.',
  passages: [
    {
      id: 'frog',
      title: 'A peptide from a frog',
      text: ['Frogs protect their skin with small peptides that kill bacteria. Researchers purified a new one, peptide P. It has eight amino acids, all different.', 'They cut it with two enzymes, separately, and read the pieces. They also noticed that P changed when it was left in air (Table 1).'],
      figure: () => h(FrogTable),
    },
  ],
  lessons: [
    {
      id: '1A.1-1',
      title: 'Know your beads',
      emoji: '🧿',
      blurb: 'Shape, families and what a swap can do.',
      covers: [0, 1, 3, 4, 5],
      slides: [
        { kind: 'story', title: 'One letter wrong', emoji: '🩸', text: ['In 1949 Linus Pauling showed that the hemoglobin of people with **sickle cell disease** moves differently in an electric field. A few years later the reason was found: **one** amino acid of 146 in the β chain.', 'A negative glutamate had become a greasy valine. To see why this matters, you must know the beads.'] },
        { kind: 'explore', title: 'Quick refresh: the twenty', text: 'You met them in 5D.2. Go through the families and say the names aloud before you tap.', visual: () => h(AminoDeck) },
        { kind: 'animate', title: 'Left-handed, in three moves', visual: CornSteps, steps: ['Turn the molecule so that the **H points at you**.', 'Read the other three: **CO**, **R**, **N**.', '**Clockwise is L.** (If the H points away from you, L runs the other way.) All amino acids in your proteins are L. Glycine has no handedness.'] },
        { kind: 'teach', title: 'L is not S', text: ['**L and D** compare the shape with glyceraldehyde. **R and S** follow the ranking of atoms.', 'Almost all L-amino acids are **S**. The exception: **L-cysteine is R**, because its sulfur outranks the oxygens of the carboxyl group. The shape is the same, only the ranking differs.', '**Two chiral centers:** threonine and isoleucine.', 'D-amino acids exist in some bacterial cell walls and peptides, but ribosomes don’t use them.'], remember: 'All L, all S, but Cys is R, and Gly is neither.' },
        { kind: 'explore', title: 'Swap a bead', text: 'What does a mutation do? Try Glu to Val first.', visual: () => h(SwapLab) },
        { kind: 'teach', title: 'Where it sits decides', text: ['• **Surface:** polar and charged ones feel fine. A greasy one makes proteins **clump**.', '• **Core:** greasy ones. A charge there can ruin the fold.', '• **Membrane:** a belt of greasy ones, about 20 long for a helix.', '• **Active site:** even a mild swap can kill the function, for example Asp to Glu.', '• **Loose loop:** tolerates most swaps better than an ordered part.', '**Conservative** swaps keep the character: Leu to Ile, Asp to Glu, Lys to Arg, Ser to Thr.', '**Names of mutations:** old letter, position, new letter. **E6V** means Glu at position 6 became Val. The normal form is called **wild type**.'], remember: 'Ask twice: what changed, and where?' },
        { kind: 'mnemonic', title: 'Which way is L?', phrase: 'The CORN rule: CO, R, N', parts: [{ cue: 'H toward you', means: 'Clockwise CO-R-N is L' }, { cue: 'L', means: 'Life uses L' }], note: 'The CORN rule is a classic.' },
        { kind: 'check', question: { id: '1A.1-1a', prompt: 'On the outside of a soluble protein, a mutation turns Lys into Ile. What is the most likely problem?', options: ['Proteins may stick together at the greasy spot', 'The peptide bond becomes weaker', 'The protein gains a positive charge', 'The chain gets shorter'], answer: 0, why: ['Water avoids Ile, so two such spots cover each other.', 'The backbone is the same.', 'It loses one.', 'One bead replaces one bead.'] } },
      ],
    },
    {
      id: '1A.1-2',
      title: 'Read the charge at a glance',
      emoji: '⚡',
      blurb: 'Dipolar ions, acidic and basic, faster this time.',
      covers: [2, 4],
      slides: [
        { kind: 'story', title: 'The checkout trick', emoji: '🧾', text: ['Someone who adds up prices all day doesn’t think about each number. They see the sum.', 'On the MCAT you want the same with charges: look at a peptide and see its sum in ten seconds.'] },
        { kind: 'animate', title: 'Refresh: three worlds of glycine', visual: ZwitterSteps, steps: ['**Low pH:** both ends carry their H⁺. Charge +1.', '**In between:** the **dipolar ion** (zwitterion). Plus and minus, sum 0. That is the form near pH 7.', '**High pH:** all H⁺ are gone. Charge −1. A molecule with **no** charges at all practically doesn’t exist.'] },
        { kind: 'teach', title: 'The ten-second method at pH 7', text: ['**1.** N-terminus: **+1**', '**2.** Each Lys and Arg: **+1**. His: about 0.', '**3.** Each Asp and Glu: **−1**', '**4.** C-terminus: **−1**', 'The two ends cancel each other. So: **count K and R, subtract D and E.**', '**At other pH values:** compare with the pKa. pH below it: the H⁺ is on. For quick work: Asp and Glu 4, His 6, Cys 8, Lys and Tyr 10, Arg 12.5.'], remember: '(K + R) − (D + E).' },
        { kind: 'explore', title: 'Test yourself', text: 'Build a peptide, guess the charge at pH 7, then look.', visual: () => h(PeptideLab) },
        { kind: 'check', question: { id: '1A.1-2a', prompt: 'What is the charge of Arg-Gly-Asp-Lys at pH 7?', options: ['+1', '0', '+3', '−1'], answer: 0, why: ['Two plus (R, K) and one minus (D). The ends cancel.', 'R and K are two.', 'D counts too.', 'More plus than minus.'] } },
        { kind: 'teach', title: 'The pI in one line', text: ['**No charged side chain:** average of the two ends, about **6**.', '**Acidic side chain:** average of the **two lowest**. Asp: (2.2 + 3.7) ÷ 2 = **2.95**.', '**Basic side chain:** average of the **two highest**. Lys: (9.6 + 10.5) ÷ 2 = **10.05**.', '**Large proteins:** many D and E, low pI. Many K and R, high pI. **Histones** are full of K and R. So they are positive at pH 7 and hold on to the negative DNA.', '**Neighbors matter:** next to a minus, a group holds its H⁺ more tightly and its pKa rises. In a greasy pocket, charges are unwelcome.'], remember: 'Acidic: two lowest. Basic: two highest.' },
        { kind: 'match', title: 'Guess the pI', intro: 'Match each with its likely pI.', pairs: [['Aspartate', 'About 3'], ['Alanine', 'About 6'], ['Histidine', 'About 7.8'], ['Lysine', 'About 10']] },
        { kind: 'mnemonic', title: 'Plus team, minus team', phrase: 'KRazy people are positive. DEpressed people are negative', parts: [{ cue: 'K, R', means: 'Lys and Arg: +1' }, { cue: 'D, E', means: 'Asp and Glu: −1' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1A.1-2b', prompt: 'Why do histones stick to DNA?', options: ['Their many Lys and Arg are positive, the phosphates of DNA negative', 'They form disulfide bonds with DNA', 'Their pI is about 3', 'Both are greasy'], answer: 0, why: ['And when Lys is acetylated, its plus is gone and the DNA loosens.', 'DNA has no sulfur.', 'Their pI is above 10.', 'DNA is highly charged.'] } },
      ],
    },
    {
      id: '1A.1-3',
      title: 'Join, bridge and cut',
      emoji: '✂️',
      blurb: 'Peptide bonds, cystine and how to read a digest.',
      covers: [6, 7, 8, 9],
      slides: [
        { kind: 'story', title: 'Torn letters', emoji: '✉️', text: ['You find a letter torn into strips. One set of strips isn’t enough: you don’t know their order. But if a second copy was torn at **other** places, the strips overlap, and you can read the whole letter.', 'This is how the first protein, insulin, was read by Frederick Sanger.'] },
        { kind: 'animate', title: 'Refresh: the peptide bond', visual: PeptideBondSteps, steps: ['The **carboxyl** of one meets the **amino** group of the next.', '**Water leaves**, and an **amide** forms. In the cell the ribosome does it. The energy was paid before, with ATP, when the amino acid was loaded onto its tRNA.', 'The bond is flat and doesn’t turn, because it is partly double.'] },
        { kind: 'animate', title: 'Refresh: the sulfur bridge', visual: DisulfideSteps, steps: ['Two **cysteines** with free S–H groups (reduced).', 'Oxidation takes two H: a **disulfide**. The pair is called **cystine**. It forms in the ER and holds proteins that leave the cell, such as insulin and antibodies.'] },
        { kind: 'teach', title: 'Hydrolysis: three ways', text: ['Hydrolysis is **downhill** but very **slow** without help. That is why your proteins don’t fall apart in water.', '• **Hot strong acid:** cuts everything. You get single amino acids: the composition, not the order. It destroys Trp and turns Asn and Gln into Asp and Glu.', '• **Proteases:** cut at chosen places. **Trypsin** after **Lys, Arg**. **Chymotrypsin** after **Phe, Trp, Tyr**. Neither cuts if **Pro** comes next. “After” means on the **C-terminal side**. A few cut on the other side, such as Asp-N, right **before** Asp.', '• **Cyanogen bromide:** a chemical that cuts after **Met**.', '**Reducing agents** (DTT, mercaptoethanol) only open S–S bonds.'], remember: 'Scissors for the chain, DTT for the bridges.' },
        { kind: 'explore', title: 'Cut it three ways', text: 'The same chain, three scissors. Look for pieces that overlap.', visual: () => h(DigestLab) },
        { kind: 'check', question: { id: '1A.1-3a', prompt: 'How many pieces does trypsin make from Ala-Lys-Pro-Gly-Arg-Ser?', options: ['Two', 'One', 'Three', 'Four'], answer: 0, why: ['It cuts after Arg. After Lys comes Pro, so there it can’t.', 'Arg is a cutting site.', 'Mind the proline.', 'There is only one place to cut.'] } },
        { kind: 'mnemonic', title: 'Who cuts where?', phrase: 'TRypsin cuts at KRaft cheese. CHYmotrypsin likes BIG RINGS', parts: [{ cue: 'KR', means: 'Trypsin: after Lys (K), Arg (R)' }, { cue: 'Rings', means: 'Chymotrypsin: after Phe, Trp, Tyr' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Pick the tool', intro: 'Match each goal with the tool.', pairs: [['Only the composition', 'Hot 6 M HCl'], ['Cut after Lys and Arg', 'Trypsin'], ['Cut after Phe, Trp, Tyr', 'Chymotrypsin'], ['Open S–S bonds', 'DTT']] },
        { kind: 'check', question: { id: '1A.1-3b', prompt: 'Trypsin gives Val-Lys and Met-Phe-Ser. Chymotrypsin gives Val-Lys-Met-Phe and Ser. What is the sequence?', options: ['Val-Lys-Met-Phe-Ser', 'Met-Phe-Ser-Val-Lys', 'Ser-Val-Lys-Met-Phe', 'Val-Lys-Ser-Met-Phe'], answer: 0, why: ['The overlap Val-Lys-Met-Phe shows the order.', 'Then chymotrypsin would give Met-Phe first and then Ser-Val-Lys.', 'Then Ser would not be alone.', 'Ser comes last in the first digest.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Amino acids', sources: [], note: 'Twenty beads, all L.' },
    { id: 1, parent: 0, label: 'Shape', sources: [], note: 'CORN rule. S, but Cys is R. Gly is achiral.' },
    { id: 2, parent: 0, label: 'Families', sources: [], note: 'Greasy, polar, acidic, basic.' },
    { id: 3, parent: 2, label: 'Mutations', sources: [], note: 'What changed, and where?' },
    { id: 4, parent: 0, label: 'Charge', sources: [], note: '(K + R) − (D + E) at pH 7.' },
    { id: 5, parent: 4, label: 'pI', sources: [], note: 'Acidic: two lowest. Basic: two highest.' },
    { id: 6, parent: 0, label: 'Bonds', sources: [], note: 'Peptide bond and disulfide.' },
    { id: 7, parent: 6, label: 'Digests', sources: [], note: 'Trypsin K, R. Chymotrypsin F, W, Y.' },
  ],
  connections: [
    { code: '5D.2', label: 'Amino acids in depth', why: 'The full chemistry, with synthesis and titration.' },
    { code: '1A.2', label: 'Protein structure', why: 'What the beads build.' },
    { code: '1A.4', label: 'Enzymes', why: 'How trypsin does its cutting.' },
    { code: '5D.10', label: 'Acid derivatives', why: 'The peptide bond is an amide.' },
    { code: '1B.6', label: 'Translation', why: 'Who strings the beads.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1A.', 'Scope and key rules follow a point list made from your books: UWorld Biochemistry pp. 3–40, Examkrackers Biology pp. 4–5 and your question sets. The finished lessons were compared with them, and every answer key was worked by hand.', 'Sickle cell disease, Sanger, histones and cyanogen bromide are general reference knowledge. The water-liking scale behind the swap tool is Kyte and Doolittle’s.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS, except where a mnemonic is marked as a classic. The passage data are made up for practice. Digests and charges are checked by automated tests.'],
}
