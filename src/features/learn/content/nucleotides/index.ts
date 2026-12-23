import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AlkaliSteps, BackboneSteps, ChargaffSlider, HairpinSteps, HelixView, HelperTour, MeltingLab, NucleotideBuilder, StrandBuilder, VirusTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5D.1 Nucleotides and nucleic acids: four lessons, in teaching order. */
export const nucleotides: LearnSubtopic = {
  code: '5D.1',
  hook: 'Four small letters write every living thing. The same letters, with a few extra phosphates, also pay your energy bills.',
  passages: [
    {
      id: 'viruses',
      title: 'Three unknown genomes',
      text: [
        'Viruses can store their genes as DNA or RNA, with one strand or two. A lab purified the genomes of three viruses and measured the share of each base.',
        'Each sample was heated slowly to 95 °C while its absorbance at 260 nm was recorded. This heating separates strands but leaves the chains whole. Other samples were kept in 0.3 M NaOH overnight (Table 1).',
        'In a last step, the heated sample of Virus 1 was cooled slowly, and its absorbance was measured again.',
      ],
      figure: () => h(VirusTable),
    },
  ],
  lessons: [
    {
      id: '5D.1-1',
      title: 'Three Lego bricks',
      emoji: '🧱',
      blurb: 'Sugar, base, phosphate, and the chain they make.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'A charm bracelet', emoji: '📿', text: ['Think of a charm bracelet. The chain is always the same: link, link, link. What makes it yours are the charms, and their order.', 'DNA is such a bracelet. The chain is sugar and phosphate. The charms are four **bases**. The order of about three billion charms is the plan for a human.'] },
        { kind: 'teach', title: 'Sugar, base, phosphate', text: ['**Sugar:** a ring with five carbons, numbered 1′ to 5′. **Ribose** in RNA has OH on 2′. **Deoxyribose** in DNA has only H there.', '**Base:** sits on carbon **1′**, joined by a glycosidic bond to a nitrogen.', '**Phosphate:** sits on carbon **5′**.', '**Nucleoside** = sugar + base. **Nucleotide** = sugar + base + one or more phosphates.'], remember: 'NucleoTide has the exTra: a phosphaTe.' },
        { kind: 'explore', title: 'Build a nucleotide', text: 'Change the base, the sugar and the phosphates. Can you make ATP, dGMP and plain uridine?', visual: () => h(NucleotideBuilder) },
        { kind: 'teach', title: 'Two families of bases', text: ['**Purines** have two rings: **adenine (A)** and **guanine (G)**.', '**Pyrimidines** have one ring: **cytosine (C)**, **thymine (T, in DNA)** and **uracil (U, in RNA)**.', 'Thymine is just uracil with a methyl group.', 'All are flat, aromatic rings with nitrogen in them. That is why they stack so well and absorb ultraviolet light at **260 nm**. (Proteins absorb best near 280 nm.)'], remember: 'Short name, big molecule: purine has two rings.' },
        { kind: 'mnemonic', title: 'Who is who', phrase: 'PURe As Gold, and CUT the PYe', parts: [{ cue: 'Pure As Gold', means: 'Purines: A and G' }, { cue: 'CUT the pye', means: 'Pyrimidines: C, U, T' }, { cue: 'A pie is cut', means: 'One piece, one ring' }], note: 'A classic study phrase.' },
        { kind: 'check', question: { id: '5D.1-1a', prompt: 'What is GDP?', options: ['A nucleotide with ribose, guanine and two phosphates', 'A nucleoside with guanine', 'A nucleotide with deoxyribose and three phosphates', 'A sugar with two phosphates and no base'], answer: 0, why: ['No “d” in front means ribose, and D means di.', 'A nucleoside has no phosphate.', 'That would be dGTP.', 'The G stands for guanosine, so there is a base.'] } },
        { kind: 'animate', title: 'Bricks become a chain', visual: BackboneSteps, steps: ['One nucleotide. It has a phosphate on 5′ and a free OH on **3′**.', 'The 3′ oxygen attacks the phosphate of the next nucleotide. The result is a **phosphodiester bond**. In a cell, the new piece arrives with three phosphates, and splitting off two of them pays for the bond.', 'So a chain always has a **5′ end** and a **3′ end**, and it grows only at 3′. We write it from 5′ to 3′.'] },
        { kind: 'teach', title: 'A negative backbone', text: ['Each phosphate in the chain carries **one minus** at body pH. So DNA and RNA are long, negatively charged threads.', 'This explains a lot:', '• they dissolve in water', '• they run toward the **positive** pole in gel electrophoresis', '• they stick to positive proteins such as histones', '• positive ions such as Mg²⁺ and Na⁺ calm them'], remember: 'The bases carry the message. The backbone carries the charge.' },
        { kind: 'check', question: { id: '5D.1-1b', prompt: 'Where is a new nucleotide added to a growing strand?', options: ['At the 3′ OH', 'At the 5′ phosphate', 'At the base', 'At the 2′ carbon'], answer: 0, why: ['The 3′ oxygen attacks the phosphate of the newcomer.', 'Chains grow from 5′ to 3′, so this end stays put.', 'The bases pair with the other strand.', 'In DNA there isn’t even an OH.'] } },
      ],
    },
    {
      id: '5D.1-2',
      title: 'The twisted ladder',
      emoji: '🧬',
      blurb: 'Base pairs, antiparallel strands and the double helix.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'A zipper with a rule', emoji: '🤐', text: ['Picture a zipper whose teeth have four shapes. Each shape fits only one other. If you lose one side, you can rebuild it from the other.', 'That is the genius of DNA. Each strand is the full plan for its partner. Cells use this when they copy and when they repair.'] },
        { kind: 'teach', title: 'The pairing rules', text: ['**A pairs with T** (two hydrogen bonds). **G pairs with C** (three).', 'A purine always faces a pyrimidine: two rings and one ring. So every rung has the same width, and the ladder stays even.', 'The strands run in **opposite directions**: one 5′ to 3′ down, the other 5′ to 3′ up. They are **antiparallel**.'], remember: 'A–T two, G–C three, and always head to tail.' },
        { kind: 'explore', title: 'Write a strand', text: 'Add bases to the top strand. The partner appears underneath. Then read it the proper way, 5′ to 3′.', visual: () => h(StrandBuilder) },
        { kind: 'check', question: { id: '5D.1-2a', prompt: 'Which strand pairs with 5′-GACT-3′?', options: ['5′-AGTC-3′', '5′-CTGA-3′', '5′-TCAG-3′', '5′-GACT-3′'], answer: 0, why: ['Pairing gives 3′-CTGA-5′. Read from the other end, it is AGTC.', 'Right letters, but written from 3′ to 5′.', 'That is the same strand, backward.', 'It would have to pair with itself. It doesn’t.'] } },
        { kind: 'teach', title: 'The double helix', text: ['The usual form is **B-DNA**: a right-handed helix with about **10 base pairs per turn**.', '• **Outside:** sugar and phosphate, which like water.', '• **Inside:** the flat bases, stacked like coins.', '• Two grooves run along it. The wide **major groove** shows the edges of the bases best, so many proteins read the sequence there.', 'What holds it together? Hydrogen bonds between partners, and above all the **stacking** of bases on top of each other.'], visual: () => h(HelixView), remember: 'Hydrogen bonds pick the right partner. Stacking gives most of the strength.' },
        { kind: 'explore', title: 'Chargaff’s rule', text: 'You know the share of one base. How many others do you get for free?', visual: () => h(ChargaffSlider) },
        { kind: 'mnemonic', title: 'Pairs', phrase: 'Apples in the Tree, Cars in the Garage', parts: [{ cue: 'Apple, Tree', means: 'A with T' }, { cue: 'Car, Garage', means: 'C with G' }, { cue: 'Garage has 3 walls', means: 'Three hydrogen bonds for G–C' }], note: 'The pairs are a classic; the walls are ours.' },
        { kind: 'match', title: 'Find the partner', intro: 'Match each strand with its partner. All are written from 5′ to 3′.', pairs: [['AAAG', 'CTTT'], ['GGCA', 'TGCC'], ['ATCG', 'CGAT'], ['TTGC', 'GCAA']] },
        { kind: 'check', question: { id: '5D.1-2b', prompt: 'A viral DNA has 30% A, 20% T, 30% G and 20% C. What can you conclude?', options: ['It is single-stranded', 'It is a normal double helix', 'It is RNA', 'The numbers are impossible'], answer: 0, why: ['A isn’t equal to T, so the bases aren’t all paired.', 'Then A would equal T, and G would equal C.', 'It contains T.', 'They add up to 100%, and single strands may have any mix.'] } },
      ],
    },
    {
      id: '5D.1-3',
      title: 'RNA, the busy cousin',
      emoji: '🏃',
      blurb: 'How RNA differs, how it folds and why it doesn’t last.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'The cookbook and the sticky note', emoji: '🗒️', text: ['The family cookbook stays on its shelf. When you cook, you copy one recipe onto a sticky note, use it, and throw it away.', 'DNA is the book: one safe copy, made to last. RNA is the note: many copies, made to be used and lost.'] },
        { kind: 'teach', title: 'Three differences', text: ['• **Sugar:** ribose, with OH on **2′**. DNA has H.', '• **Base:** **uracil** in place of thymine.', '• **Strands:** usually **one**, but it can fold and pair with itself.', '**The main kinds:**', '• **mRNA** carries the message', '• **tRNA** brings amino acids', '• **rRNA** builds ribosomes and even makes the peptide bond', '• small RNAs such as miRNA and snRNA control and cut messages'], remember: 'U for “used up soon”: RNA has uracil.' },
        { kind: 'animate', title: 'One strand, folded', visual: HairpinSteps, steps: ['A single strand of RNA. Look at both ends: GGCA and UGCC could pair.', 'The strand folds back. The ends pair, running in opposite directions.', 'The result is a **hairpin**: a stem and a loop. Many of these give tRNA its shape. RNA with the right shape can even work as an enzyme, a **ribozyme**.'] },
        { kind: 'check', question: { id: '5D.1-3a', prompt: 'Which part of an RNA could form a hairpin with 5′-GCAC-3′ further along the same strand?', options: ['5′-GUGC-3′', '5′-CGUG-3′', '5′-GCAC-3′', '5′-GTGC-3′'], answer: 0, why: ['Read backward, it pairs with every base.', 'It would only fit if the strands ran the same way.', 'It is the same sequence, not its partner.', 'RNA has no T.'] } },
        { kind: 'animate', title: 'Why RNA breaks', visual: AlkaliSteps, steps: ['Look next to the phosphate. RNA has an OH on 2′ there. DNA has only H.', 'A base takes the H away. The O⁻ is now a strong attacker, right beside the phosphorus.', 'It attacks, and the chain breaks. DNA can’t do this, so its chains survive in base. Base only separates its two strands.'] },
        { kind: 'teach', title: 'Why DNA uses thymine', text: ['Cytosine slowly loses its amino group and turns into **uracil**. This happens in your cells every day.', 'If DNA used uracil as a normal letter, no one could tell the damage from the message. Because DNA uses **thymine**, every uracil in DNA is an error, and repair enzymes cut it out.'], remember: 'The methyl group on T is a seal: “this letter is real”.', deeper: { title: 'When this repair is overwhelmed', text: 'Many cytosines in our DNA carry a methyl group, which helps to switch genes off. If such a 5-methylcytosine loses its amino group, it becomes thymine, a normal letter. The error is harder to spot, so these sites collect more mutations than others.' } },
        { kind: 'mnemonic', title: 'RNA in one breath', phrase: 'Ribose has the OH, Uracil is in the show, one strand, and off you go', parts: [{ cue: 'OH', means: '2′-OH, reactive' }, { cue: 'Uracil', means: 'Instead of thymine' }, { cue: 'Off you go', means: 'Short-lived' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'RNA pop', rounds: [{ target: 'true for RNA but not for DNA', hits: ['Uracil', '2′-OH', 'Breaks in base', 'Ribose'], misses: ['Phosphodiester bonds', 'Adenine', 'Negative charge', 'Thymine'], lesson: 'The backbone and three of the bases are shared. Sugar and uracil make the difference.' }] },
        { kind: 'check', question: { id: '5D.1-3b', prompt: 'A sample is treated with NaOH, then neutralized. Only long single strands of DNA remain. What happened to the RNA in it?', options: ['It was broken into nucleotides', 'It turned into DNA', 'It paired with the DNA', 'It lost its bases but kept its chain'], answer: 0, why: ['Its 2′-OH attacked its own backbone.', 'NaOH can’t remove an OH from ribose.', 'It no longer exists as a chain.', 'The backbone is what breaks.'] } },
      ],
    },
    {
      id: '5D.1-4',
      title: 'Melting, and other jobs',
      emoji: '🔥',
      blurb: 'Denaturing and annealing, and nucleotides that carry energy and signals.',
      covers: [4, 5],
      slides: [
        { kind: 'story', title: 'Unzip with heat', emoji: '🔥', text: ['A hot day softens glue, and a sticker comes off. Let it cool and press it down, and it sticks again.', 'Heat does the same to DNA. The strands separate, and when it cools they find each other. This simple fact is behind PCR, gene chips and many tests for viruses.'] },
        { kind: 'teach', title: 'Denature and anneal', text: ['**Denaturing** (melting) separates the strands. Heat does it, and so do urea and very little salt. **Extreme pH** works too: acid puts H⁺ on the spots that should accept a hydrogen bond, and base takes H⁺ from the spots that should donate one. The covalent backbone **stays whole**.', '**Annealing** is the way back, during slow cooling. Any two strands that fit will pair, even DNA with RNA. This is called **hybridization**, and lab **probes** use it to find a sequence.', '**Tm** is the temperature at which half is separated. It rises with **more G and C, more length and more salt**. G–C neighbors have a third hydrogen bond and also stack more strongly.', 'You can watch it: single strands absorb **more** light at 260 nm, because their bases are no longer stacked. This is the **hyperchromic effect**. Some dyes do the reverse: they glow only on double strands, so their light fades as DNA melts. The midpoint is Tm in both.'], remember: 'G–C rich, long and salty: hard to melt.' },
        { kind: 'explore', title: 'Melt some DNA', text: 'Change the G–C content, the salt and the length. What moves the curve the most?', visual: () => h(MeltingLab) },
        { kind: 'check', question: { id: '5D.1-4a', prompt: 'A cell opens its DNA first at sites rich in A and T. Why there?', options: ['A–T pairs are easier to pull apart', 'A–T regions have no backbone', 'They have three hydrogen bonds', 'They carry more charge'], answer: 0, why: ['Two hydrogen bonds and weaker stacking. Origins of replication are often A–T rich.', 'The backbone is the same everywhere.', 'That is G–C.', 'The charge per nucleotide is the same.'] } },
        { kind: 'teach', title: 'PCR in one minute', text: ['1. **Heat** to about 95 °C: the strands separate.', '2. **Cool** to about 55 °C: short **primers** anneal to the ends of the target.', '3. **Warm** to about 72 °C: a heat-proof polymerase builds new strands from the primers, 5′ to 3′.', 'Each round doubles the amount. After 30 rounds one copy becomes about **a billion** (2³⁰).'], remember: 'Melt, anneal, extend, repeat.' },
        { kind: 'explore', title: 'The other careers of nucleotides', text: 'Tap through six molecules that are built from nucleotides but never store a gene.', visual: () => h(HelperTour) },
        { kind: 'teach', title: 'Why ATP is good at paying', text: ['Its three phosphates are linked by **phosphoanhydride bonds**. ATP is unstable toward water because:', '• the negative charges **repel** each other', '• the free phosphate is **more stable**, since its charge is spread by resonance', '• the products are better surrounded by water', 'Breaking a bond always **costs** energy. The payoff comes from the new, better bonds and contacts of the products.'], remember: 'Energy isn’t hidden in the bond. It comes from the whole reaction.' },
        { kind: 'mnemonic', title: 'Tm goes up with', phrase: 'Great Cooks Like Salt', parts: [{ cue: 'Great Cooks', means: 'G and C content' }, { cue: 'Like', means: 'Length' }, { cue: 'Salt', means: 'Salt concentration' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who does what?', intro: 'Match each molecule with its job.', pairs: [['ATP', 'Pays for work'], ['cAMP', 'Passes on a hormone signal'], ['NADH', 'Carries electrons'], ['Coenzyme A', 'Carries acetyl groups'], ['dGTP', 'Builds DNA']] },
        { kind: 'check', question: { id: '5D.1-4b', prompt: 'Which statement about the hydrolysis of ATP to ADP and phosphate is correct?', options: ['The products are more stable than ATP and water', 'Breaking the P–O bond releases energy by itself', 'It removes the adenine', 'It needs energy under cell conditions'], answer: 0, why: ['Less repulsion, more resonance and better contact with water.', 'Breaking any bond costs energy.', 'The base stays on the sugar.', 'It releases energy.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Nucleic acids', sources: [], note: 'Chains of nucleotides that store and use information.' },
    { id: 1, parent: 0, label: 'Nucleotide', sources: [], note: 'Sugar + base + phosphate. Without phosphate: nucleoside.' },
    { id: 2, parent: 1, label: 'Purines A, G', sources: [], note: 'Two rings.' },
    { id: 3, parent: 1, label: 'Pyrimidines C, T, U', sources: [], note: 'One ring.' },
    { id: 4, parent: 0, label: 'Backbone', sources: [], note: 'Phosphodiester bonds, 3′ to 5′. Negative.' },
    { id: 5, parent: 0, label: 'DNA', sources: [], note: 'Double helix, antiparallel, stacked bases.' },
    { id: 6, parent: 5, label: 'Pairs', sources: [], note: 'A–T two, G–C three hydrogen bonds. A = T, G = C.' },
    { id: 7, parent: 5, label: 'Melting', sources: [], note: 'Tm rises with G–C, length and salt. A₂₆₀ goes up.' },
    { id: 8, parent: 0, label: 'RNA', sources: [], note: 'Ribose, uracil, usually one strand.' },
    { id: 9, parent: 8, label: 'Folds', sources: [], note: 'Hairpins, tRNA, ribozymes.' },
    { id: 10, parent: 8, label: 'Breaks in base', sources: [], note: 'The 2′-OH attacks the backbone.' },
    { id: 11, parent: 0, label: 'Other jobs', sources: [], note: 'ATP, GTP, cAMP, NAD⁺, FAD, coenzyme A.' },
  ],
  connections: [
    { code: '5B.2', label: 'Intermolecular forces', why: 'Hydrogen bonds and London forces between stacked bases hold the helix.' },
    { code: '1B.1', label: 'Nucleic acid structure', why: 'The same molecule, seen from biology: genes and chromosomes.' },
    { code: '5D.12', label: 'Aromatic heterocycles', why: 'The bases are flat aromatic rings with nitrogen.' },
    { code: '5D.6', label: 'Carbohydrates', why: 'Ribose is a sugar, and the bond to the base is a glycosidic bond.' },
    { code: '1D.1', label: 'Bioenergetics', why: 'ATP, NADH and FADH₂ are nucleotides that carry energy.' },
    { code: '5A.1', label: 'Acid-base equilibria', why: 'Phosphates are ionized at body pH, which makes the backbone negative.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5D.', 'Scope and key rules follow a point list made from your books: Examkrackers Biology pp. 8 and 25–28, and your Carbs, Nucleotides and Lipids question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'Not on the pages that could be read, so from general reference knowledge: why RNA breaks in base, why DNA uses thymine, B-DNA and its grooves, PCR temperatures, the estimate for Tm, and the roles of the nucleotide cofactors.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
