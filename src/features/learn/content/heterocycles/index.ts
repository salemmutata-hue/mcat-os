import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AromaticTest, BaseLab, BodySteps, CatalystTable, CloudSteps, NitrogenSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5D.12 Polycyclic and heterocyclic aromatic compounds: three lessons, in teaching order. */
export const heterocycles: LearnSubtopic = {
  code: '5D.12',
  hook: 'Your DNA, the red of your blood and the caffeine in your cup are all flat rings that share their electrons.',
  passages: [
    {
      id: 'helper',
      title: 'Three small helpers',
      text: [
        'Some small ring molecules speed up the splitting of esters. The free lone pair of a nitrogen attacks the C=O first, and water finishes the job.',
        'Researchers tested imidazole, pyridine and pyrrole at three pH values and measured the speed that each one adds (Table 1). The value of imidazole at pH 5 was set to 1.',
      ],
      figure: () => h(CatalystTable),
    },
  ],
  lessons: [
    {
      id: '5D.12-1',
      title: 'The club of 4n + 2',
      emoji: '⭕',
      blurb: 'What makes a ring aromatic.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The snake that bit its tail', emoji: '🐍', text: ['For years nobody knew how six carbons and six hydrogens could make benzene. The chemist August Kekulé told that he saw the answer in a daydream: a snake that bites its own tail. A **ring**.', 'But a ring with three double bonds should be reactive. Benzene isn’t. Something makes it strangely calm.'] },
        { kind: 'animate', title: 'The shared cloud', visual: CloudSteps, steps: ['Six carbons, all **sp²**, all flat. Each has a **p orbital** that stands upright, with one electron.', 'We draw three double bonds. But there are two ways to do so, and neither is right.', 'In truth all six electrons run around the whole ring. All C–C bonds are **equally long**. This sharing makes the ring very **stable**: it is **aromatic**.'] },
        { kind: 'teach', title: 'Four tests', text: ['A molecule is aromatic if it is', '**1.** a **ring**', '**2.** **flat**', '**3.** **fully conjugated**: every ring atom has a p orbital', '**4.** filled with **4n + 2** π electrons: 2, 6, 10, 14 (**Hückel’s rule**)', '**4n electrons** (4, 8) in a flat conjugated ring: **antiaromatic**, very unstable. **One test 1 to 3 fails:** simply **not aromatic**.', 'n is only a counting number. It isn’t the number of rings.'], remember: 'Ring, flat, p everywhere, 4n + 2.' },
        { kind: 'explore', title: 'Who gets into the club?', text: 'Test each ring. Which one bends to avoid trouble?', visual: () => h(AromaticTest) },
        { kind: 'teach', title: 'What it means', text: ['• Aromatic rings **don’t like additions**, because these destroy the cloud. They prefer **substitution**. In the **electrophilic** kind, the ring attacks with its electrons and swaps an H. In the **nucleophilic** kind, the ring is attacked: this needs a leaving group and pulling groups, or a very strong nucleophile.', '• **Order of stability:** isolated double bonds, then conjugated ones, then aromatic ones. The extra part is called **resonance energy**.', '• They are **flat** and can **stack**.', '• They **absorb UV light**: proteins at 280 nm (Trp, Tyr), DNA at 260 nm.', '**Polycyclic** rings share sides: **naphthalene** has two (10 electrons), **anthracene** three (14). For flat fused rings like these, count along the outer edge.'] },
        { kind: 'mnemonic', title: 'The magic numbers', phrase: '2, 6, 10, 14: the same numbers as the s, p, d and f shells', parts: [{ cue: '2, 6', means: 's and p' }, { cue: '10, 14', means: 'd and f' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.12-1a', prompt: 'A flat, fully conjugated ring has 8 π electrons. What is it?', options: ['Antiaromatic', 'Aromatic', 'Saturated', 'A heterocycle for sure'], answer: 0, why: ['8 = 4 × 2.', 'That needs 6 or 10.', 'It has double bonds.', 'We don’t know its atoms.'] } },
      ],
    },
    {
      id: '5D.12-2',
      title: 'Two kinds of nitrogen',
      emoji: '🎭',
      blurb: 'Pyridine, pyrrole and why histidine is special.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Money in the pocket or in the pot', emoji: '💰', text: ['Friends share a flat and a common pot of money. One has already paid with other money and keeps two coins in a pocket. Another has put both coins into the pot.', 'If a stranger, H⁺, asks for two coins, only the first one can help. Nitrogen in rings comes in exactly these two kinds.'] },
        { kind: 'animate', title: 'Where is the lone pair?', visual: NitrogenSteps, steps: ['**Pyridine type:** N has a double bond in the ring and brings one electron, like a carbon. Its lone pair lies **in the plane, pointing outward**. It is free: **basic**.', '**Pyrrole type:** N carries an H and two single bonds. Its **lone pair is needed** to reach 6 electrons. **Not basic.**', '**Imidazole** has one of each. One N can **take** an H⁺, the other can **give** one.'] },
        { kind: 'teach', title: 'How to tell', text: ['Look at the N in the drawing:', '• **double bond to N in the ring:** pyridine type. Its lone pair does **not** count for 4n + 2.', '• **only single bonds (N–H or N–R):** pyrrole type. Its lone pair **counts**.', '**Oxygen and sulfur** in a ring of five (furan, thiophene): **one** lone pair counts, the other lies in the plane.', 'Pyrrole-type nitrogens still **give hydrogen bonds** with their N–H.', 'This rule is for **neutral** nitrogen. In NAD⁺ or histidine with H⁺, the free pair is already used.', '**The same idea outside a ring:** a lone pair next to a C=O or a benzene ring is busy. So **amides and aniline** are weak bases, while **benzylamine**, with a CH₂ in between, is a normal one.'], remember: 'Double bond on N: pair is free. N–H: pair is in the pot.' },
        { kind: 'explore', title: 'Who takes the H⁺?', text: 'Move the pH around 7 for imidazole. Then try the others.', visual: () => h(BaseLab) },
        { kind: 'check', question: { id: '5D.12-2a', prompt: 'Why isn’t the nitrogen of pyrrole basic?', options: ['Taking an H⁺ would use up the pair that makes the ring aromatic', 'It has no lone pair at all', 'It is too electronegative', 'It is sp³'], answer: 0, why: ['The price is far too high.', 'It has one, in the ring’s cloud.', 'Pyridine has the same atom and is basic.', 'It is sp², so that the pair can join.'] } },
        { kind: 'teach', title: 'Histidine', text: ['The side chain of **histidine** is an **imidazole**, pKa about **6 to 7**. That is close to body pH, so a small change in its surroundings switches it.', '**In enzymes** it takes H⁺ from one group and hands it to another, as in the serine proteases (5D.10).', '**In hemoglobin** it holds the iron, and others take up H⁺ in active tissue: the **Bohr effect** (5D.4).', 'With an H⁺ on it, the ring is **still aromatic**, and both nitrogens share the charge.'], remember: 'Histidine: one hand takes, one hand gives.' },
        { kind: 'mnemonic', title: 'Pyridine, pyrrole', phrase: 'pyriDINE goes out to DINE: its pair is outside. pyrROLe ROLls inside the ring', parts: [{ cue: 'DINE', means: 'Pair outside, free, basic' }, { cue: 'ROL', means: 'Pair rolls in the ring, not basic' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Count the electrons', intro: 'Match each ring with where its six electrons come from.', pairs: [['Pyridine', 'Three double bonds'], ['Pyrrole', 'Two double bonds, pair of N'], ['Furan', 'Two double bonds, one pair of O'], ['Benzene', 'Three C=C bonds, no N']] },
        { kind: 'check', question: { id: '5D.12-2b', prompt: 'How many π electrons does imidazole have?', options: ['6: two double bonds and the pair of the N–H nitrogen', '8: two double bonds and both pairs', '4: only the double bonds', '10'], answer: 0, why: ['The other pair lies in the plane.', 'Only one of the pairs counts.', 'Then it would not be aromatic.', 'That is for two fused rings.'] } },
      ],
    },
    {
      id: '5D.12-3',
      title: 'Rings of life',
      emoji: '🧬',
      blurb: 'Purines, indole, heme and a dangerous smoke.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'A cup of rings', emoji: '☕', text: ['Your coffee holds **caffeine**, a purine. It looks so much like **adenosine**, the molecule that makes you sleepy, that it sits in its receptors. The sleepy message doesn’t get through.', 'Nature likes flat rings with nitrogen. They stack, they form hydrogen bonds, and they hold on to H⁺ and metals.'] },
        { kind: 'animate', title: 'Three shapes to know', visual: BodySteps, steps: ['**Pyrimidine:** one ring of six with two N. **Cytosine, thymine, uracil.** They are aromatic too, though the usual drawing hides it: a resonance form shows the 6 electrons.', '**Purine:** a ring of six and a ring of five. **Adenine, guanine**, caffeine, uric acid. Adenine shares **10** electrons.', '**Indole:** benzene and pyrrole. **Tryptophan**, serotonin, melatonin. Also **10** electrons.'] },
        { kind: 'teach', title: 'More rings at work', text: ['• **Nicotinamide** in **NAD⁺**: a pyridine ring. It takes up a hydride (H⁻) and loses its aromaticity. That is one reason why NADH gives the hydride back gladly.', '• **Flavin** in **FAD**: three fused rings that take 1 or 2 electrons.', '• **Heme:** four pyrrole-like rings in one large flat ring, a **porphyrin**. Four N hold the iron. The long conjugation makes it **red**.', '• **Thiazole** in vitamin B₁, a ring with N and S.'], remember: 'Rings carry electrons, metals and messages.' },
        { kind: 'match', title: 'Find the ring', intro: 'Match each molecule with its ring.', pairs: [['Histidine', 'Imidazole'], ['Tryptophan', 'Indole'], ['Adenine', 'Purine'], ['Thymine', 'Pyrimidine'], ['NAD⁺', 'Pyridine']] },
        { kind: 'teach', title: 'Stacking and smoke', text: ['Flat rings lie on top of each other: **π stacking**. This holds the DNA helix together even more than the hydrogen bonds do.', 'Some flat molecules slip **between** the base pairs: **intercalators**, such as ethidium bromide. They can cause frameshift mutations.', '**Polycyclic aromatic hydrocarbons** such as **benzo[a]pyrene** form in smoke and on burnt meat. They are greasy. To get rid of them, the liver (cytochrome P450) adds oxygen, and by accident a reactive **epoxide** forms. It binds to **guanine**. The result can be cancer.'], remember: 'Flat and greasy finds its way into DNA.' },
        { kind: 'mnemonic', title: 'Pure as gold, cut the pie', phrase: 'PURe As Gold. CUT the PYe', parts: [{ cue: 'PUR: A, G', means: 'Purines: adenine, guanine. Two rings' }, { cue: 'PY: C, U, T', means: 'Pyrimidines: cytosine, uracil, thymine. One ring' }], note: 'A classic.' },
        { kind: 'bubbles', title: 'Pop the heterocycles', rounds: [{ target: 'is an aromatic heterocycle', hits: ['Imidazole', 'Purine', 'Pyridine', 'Furan', 'Indole'], misses: ['Benzene', 'Naphthalene', 'Cyclohexane', 'Proline’s ring'], lesson: 'Benzene and naphthalene are aromatic but contain only carbon. The ring of proline has a nitrogen but isn’t aromatic.' }] },
        { kind: 'check', question: { id: '5D.12-3a', prompt: 'Why is benzo[a]pyrene dangerous only after the liver has worked on it?', options: ['Its epoxide reacts with DNA, the molecule itself hardly does', 'It becomes more greasy', 'The liver splits it into benzene', 'It turns into a purine'], answer: 0, why: ['A ring of three under tension is a good target for the N of guanine.', 'It gets less greasy.', 'It isn’t split like that.', 'No nitrogen is added.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Aromatic rings', sources: [], note: 'Ring, flat, conjugated, 4n + 2.' },
    { id: 1, parent: 0, label: 'Polycyclic', sources: [], note: 'Naphthalene, anthracene, benzo[a]pyrene.' },
    { id: 2, parent: 0, label: 'Two kinds of N', sources: [], note: 'Ask where the lone pair is.' },
    { id: 3, parent: 2, label: 'Pyridine type', sources: [], note: 'Pair free: basic.' },
    { id: 4, parent: 2, label: 'Pyrrole type', sources: [], note: 'Pair in the ring: not basic.' },
    { id: 5, parent: 2, label: 'Imidazole', sources: [], note: 'One of each: histidine.' },
    { id: 6, parent: 0, label: 'In the body', sources: [], note: 'Purines, pyrimidines, indole, heme, NAD⁺, FAD.' },
    { id: 7, parent: 0, label: 'Stacking', sources: [], note: 'Holds DNA together. Intercalators slip in.' },
  ],
  connections: [
    { code: '5D.1', label: 'Nucleotides', why: 'Purines and pyrimidines at work.' },
    { code: '5D.2', label: 'Amino acids', why: 'Histidine, tryptophan, tyrosine and phenylalanine.' },
    { code: '5D.4', label: 'Protein function', why: 'Heme and the Bohr effect.' },
    { code: '5D.11', label: 'Phenols', why: 'The same shared cloud calms a charge.' },
    { code: '4D.3', label: 'Absorption spectra', why: 'Conjugation and color.' },
    { code: '5B.1', label: 'Covalent bond', why: 'sp² carbons and resonance.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5D.', 'Scope and key rules follow a point list made from your books: UWorld Organic Chemistry pp. 267–281 and your question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'Kekulé’s snake, caffeine, benzo[a]pyrene and the coenzymes are general reference knowledge. pKa values are rounded from standard tables.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS, except where a mnemonic is marked as a classic. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
