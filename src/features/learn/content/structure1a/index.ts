import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { StructureSteps } from '../aminoacids/visuals'
import { GelLab, OilMerge, WaterCage } from '../protein3d/visuals'
import { MutantTable, PoleLab, SickleSteps, TwoDGel } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1A.2 Protein structure, the biology side. 5D.3 teaches folding in full; this one refreshes it and adds disease and separation. */
export const structure1a: LearnSubtopic = {
  code: '1A.2',
  hook: 'Shape is everything. Lose it, and you get sickle cells, mad cows or a boiled egg.',
  passages: [
    {
      id: 'mutants',
      title: 'Four broken copies',
      text: ['To find out what holds an enzyme together, researchers changed one amino acid at a time. For each mutant they measured the share of α helix, the melting temperature (Tm), the pI and the mass in solution without any detergent (Table 1).', 'In SDS-PAGE, all five proteins gave one band at 30 kDa.'],
      figure: () => h(MutantTable),
    },
  ],
  lessons: [
    {
      id: '1A.2-1',
      title: 'Four levels, one disease',
      emoji: '🌙',
      blurb: 'Structure from the sequence to the sickle cell.',
      covers: [0, 1, 2, 3, 4],
      slides: [
        { kind: 'story', title: 'From bead to pain', emoji: '🌙', text: ['A child has sudden attacks of strong pain. Under the microscope, some red cells look like a **sickle**. They get stuck in the smallest vessels.', 'The cause goes through all four levels of protein structure. Follow it from the bottom to the top.'] },
        { kind: 'animate', title: 'Refresh: the four levels', visual: StructureSteps, steps: ['**Primary:** the order of the amino acids. Held by **peptide bonds**.', '**Secondary: α helix.** Backbone C=O to the N–H four residues on. Right-handed, side chains outside.', '**Secondary: β sheet.** Strands side by side, held by backbone **hydrogen bonds**. Side chains point up and down in turn.', '**Tertiary:** the whole chain, held by contacts of the **side chains**. **Quaternary** (several chains) uses the same forces.'] },
        { kind: 'animate', title: 'What goes wrong in sickle cells', visual: SickleSteps, steps: ['**Primary:** position 6 of the β chain is normally **Glu**, on the surface, charged and happy in water.', 'The mutant has **Val** there: a small greasy knob.', '**Quaternary:** when hemoglobin gives up its oxygen, it takes the **T form**. Now a greasy **pocket** lies open on the surface, and the knob of a neighbor fits in.', 'One after another they join to long **fibers**. The cell becomes stiff and bent. With oxygen, the fibers dissolve again.'] },
        { kind: 'teach', title: 'Special beads', text: ['**Proline:** no N–H, stiff ring. It **breaks helices** and likes **turns**. In collagen, every third place is Gly and many are Pro: a **triple helix**.', '**Glycine:** so small that it fits anywhere, but too floppy for a helix.', '**Cysteine pairs (cystine):** a covalent clamp. Common in proteins **outside** the cell.', '**Greasy ones:** the core. The **hydrophobic effect** is the main driver of the tertiary fold.', '**One face, two characters:** a helix with greasy ones at every third or fourth place, or a strand with every second one, has a greasy side and a polar side.'], remember: 'Pro turns, Gly bends, Cys clamps, Val hides.' },
        { kind: 'check', question: { id: '1A.2-1a', prompt: 'Sickle hemoglobin sticks together through which force?', options: ['The hydrophobic effect between Val and a greasy pocket', 'A new disulfide bond', 'New peptide bonds', 'A salt bridge of Glu'], answer: 0, why: ['That is why it can go apart again.', 'Valine has no sulfur.', 'The chains don’t grow.', 'Glu is exactly what is missing.'] } },
        { kind: 'mnemonic', title: 'Glu to Val', phrase: 'Sickle: GLUe is lost, VALue is lost. At SIX the cell looks SICK', parts: [{ cue: 'Glue, value', means: 'Glu is replaced by Val' }, { cue: 'Six', means: 'Position 6 of the β chain' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Which level?', intro: 'Match each fact with its level.', pairs: [['Glu 6 to Val', 'Primary'], ['Hydrogen bonds C=O to N–H', 'Secondary'], ['Greasy core of one chain', 'Tertiary'], ['Two α and two β chains', 'Quaternary']] },
        { kind: 'check', question: { id: '1A.2-1b', prompt: 'Why do people with sickle cell disease have fewer problems when they have much fetal hemoglobin?', options: ['Its γ chains don’t have the sticky Val and break up the fibers', 'It carries no oxygen', 'It has no quaternary structure', 'It repairs the gene'], answer: 0, why: ['A drug, hydroxyurea, uses this: it raises fetal hemoglobin.', 'It binds oxygen even more tightly.', 'It has four chains too.', 'Proteins don’t repair genes.'] } },
      ],
    },
    {
      id: '1A.2-2',
      title: 'Water decides',
      emoji: '💦',
      blurb: 'Stability, entropy, denaturing and misfolding.',
      covers: [5, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'The egg that can’t go back', emoji: '🍳', text: ['Heat an egg, and it turns white and firm. Cool it, and it stays that way. The proteins have unfolded, and their greasy cores have tangled with each other.', 'Not one peptide bond was broken. Only the shape is gone, and with it the function.'] },
        { kind: 'animate', title: 'Refresh: the solvation layer', visual: WaterCage, steps: ['Around greasy side chains, water can’t form its bonds in every direction. It stands in an ordered cage: the **solvation layer**.', 'When the greasy parts gather, their shared surface is hidden.', 'The water of the cage is **set free**. Its **entropy rises**. That is the hydrophobic effect.'] },
        { kind: 'explore', title: 'Less surface, less cage', text: 'Merge the drops and watch the surface.', visual: () => h(OilMerge) },
        { kind: 'teach', title: 'The balance sheet', text: ['ΔG = ΔH − TΔS', '• **chain:** more ordered, entropy **falls**: bad', '• **water:** freed, entropy **rises**: good', '• **contacts** inside: heat is released: good', 'In sum, folding wins only by a **little**, about as much as a few hydrogen bonds. So a small push can unfold a protein.'], remember: 'The chain gets order, the water gets freedom.' },
        { kind: 'teach', title: 'Ways to unfold', text: ['• **Heat:** shakes all weak contacts loose. At the **Tm**, half is unfolded.', '• **pH and high salt:** disturb charges and salt bridges, mostly on the surface', '• **Urea, guanidinium:** loosen hydrogen bonds and the greasy core', '• **SDS and other detergents:** go into the greasy core', '• **DTT, mercaptoethanol:** open **disulfide bonds** only', 'All leave the **primary** structure as it is.'], remember: 'Denatured: 2°, 3°, 4° gone. 1° stays.' },
        { kind: 'check', question: { id: '1A.2-2a', prompt: 'A folded protein is put into pure alcohol instead of water. Why may it unfold?', options: ['Its greasy core no longer needs to hide', 'Alcohol cuts peptide bonds', 'Alcohol reduces disulfide bonds', 'The entropy of alcohol is zero'], answer: 0, why: ['Without water the hydrophobic effect is weak.', 'It doesn’t.', 'It doesn’t.', 'That makes no sense here.'] } },
        { kind: 'teach', title: 'When folding goes wrong', text: ['**Chaperones** give young chains a quiet place to fold. What stays misfolded is tagged with **ubiquitin** and shredded.', 'If that isn’t enough, proteins stack into long β-rich fibers: **amyloid**. It is found in Alzheimer’s disease and other illnesses.', '**Prions** are proteins with a wrong fold that **push normal copies into the same wrong fold**. No DNA, no RNA. Same sequence, two shapes: an exception to “one sequence, one shape”. In cattle this is **mad cow disease**, in people **Creutzfeldt-Jakob disease**.', '**Cystic fibrosis:** a chloride channel lacks one amino acid and folds badly. The cell shreds it, though it could still work a little.'] },
        { kind: 'bubbles', title: 'What breaks what?', rounds: [{ target: 'unfolds proteins but leaves disulfides alone', hits: ['Heat', 'Urea', 'SDS', 'Strong acid, short'], misses: ['DTT', 'Mercaptoethanol'], lesson: 'Only reducing agents open S–S. That is why labs use SDS and DTT together.' }] },
        { kind: 'mnemonic', title: 'The four that go and the one that stays', phrase: 'You can crumple the letter, but the WORDS stay the same', parts: [{ cue: 'Crumple', means: 'Denaturing changes the shape' }, { cue: 'Words', means: 'The primary structure stays' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1A.2-2b', prompt: 'Which observation is typical for a prion disease?', options: ['A normal protein with the same sequence turns into a β-rich form', 'The gene must have been changed by a virus', 'The protein becomes shorter', 'Antibiotics help'], answer: 0, why: ['The shape is passed on, not the sequence.', 'No virus is involved.', 'Its length is the same.', 'There are no bacteria.'] } },
      ],
    },
    {
      id: '1A.2-3',
      title: 'Sort them out',
      emoji: '🧫',
      blurb: 'Isoelectric point, electrophoresis and two-dimensional gels.',
      covers: [9, 10, 11],
      slides: [
        { kind: 'story', title: 'Ten thousand in a drop', emoji: '🔬', text: ['One drop of cell juice holds thousands of different proteins. You want to find the one that is different in a sick person.', 'So you sort them. Like people in a crowd: first by one trait, then by another. The two best traits are **charge** and **size**.'] },
        { kind: 'teach', title: 'Electrophoresis', text: ['Proteins are put into a **gel**, a fine net, and a voltage is switched on. The **anode is positive**, the **cathode negative**.', '**Native gel:** the fold stays. Speed depends on **charge, size and shape** together.', '**SDS-PAGE:** SDS unfolds the chains and coats them with negative charge, in proportion to length. All go to the anode, and only **mass** counts. Small ones run farthest.', '**With a reducing agent** (DTT) you also separate chains tied by S–S.'], remember: 'In a gel, negative runs to positive: to the ANODE.' },
        { kind: 'explore', title: 'Turn the pH', text: 'Five proteins, one buffer. Which pH sends all to one side?', visual: () => h(PoleLab) },
        { kind: 'check', question: { id: '1A.2-3a', prompt: 'At which pH does a protein with pI 6 go to the cathode?', options: ['4', '6', '7', '9'], answer: 0, why: ['Below the pI it is positive.', 'There it stays.', 'It is negative there.', 'It is even more negative there.'] } },
        { kind: 'teach', title: 'Isoelectric focusing', text: ['The gel has a **pH gradient**, acidic at the anode and basic at the cathode.', 'A protein moves until it reaches the place where **pH = pI**. There its charge is **zero**, and it stops. If it drifts off, it gets a charge and is pulled back. So the band becomes **sharp**.', 'At its pI a protein also **dissolves worst**, because the molecules no longer repel each other.'], remember: 'Focus: stop where pH = pI.' },
        { kind: 'explore', title: 'Two dimensions', text: 'First sort by pI, then by mass. Which two proteins need the second step?', visual: () => h(TwoDGel) },
        { kind: 'explore', title: 'Refresh: count the chains', text: 'Compare the three lanes for each protein.', visual: () => h(GelLab) },
        { kind: 'match', title: 'Pick the method', intro: 'Match each question with the method.', pairs: [['How heavy is one chain?', 'SDS-PAGE with DTT'], ['What is its pI?', 'Isoelectric focusing'], ['Same mass but other charge?', 'Native gel'], ['All proteins of a cell?', 'Two-dimensional gel']] },
        { kind: 'mnemonic', title: 'A and C', phrase: 'Acid end at the Anode. A small protein wins the SDS race', parts: [{ cue: 'Acid, Anode', means: 'The low pH end of the focusing gel' }, { cue: 'Small wins', means: 'Low mass runs far' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1A.2-3b', prompt: 'Sickle hemoglobin has Val instead of Glu in both β chains. How does it run at pH 8.6 compared with normal hemoglobin?', options: ['Slower to the anode, because it is less negative', 'Faster to the anode', 'The same', 'To the cathode'], answer: 0, why: ['Two minus charges are missing. This is a real test in hospitals.', 'It has fewer minus charges.', 'The charge is different.', 'It is still negative at this pH.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Protein structure', sources: [], note: 'Sequence, shape, function.' },
    { id: 1, parent: 0, label: 'Four levels', sources: [], note: 'Peptide bonds, backbone H-bonds, side chains, several chains.' },
    { id: 2, parent: 1, label: 'Sickle cell', sources: [], note: 'Glu 6 to Val: fibers without oxygen.' },
    { id: 3, parent: 0, label: 'Stability', sources: [], note: 'Freed water drives folding.' },
    { id: 4, parent: 3, label: 'Denaturing', sources: [], note: 'Heat, pH, urea, SDS, reducers. 1° stays.' },
    { id: 5, parent: 3, label: 'Misfolding', sources: [], note: 'Amyloid and prions.' },
    { id: 6, parent: 0, label: 'Separation', sources: [], note: 'By charge and by size.' },
    { id: 7, parent: 6, label: 'Isoelectric focusing', sources: [], note: 'Stops where pH = pI.' },
    { id: 8, parent: 6, label: 'SDS-PAGE', sources: [], note: 'Mass only. Small runs far.' },
  ],
  connections: [
    { code: '5D.3', label: 'Folding in depth', why: 'Energy, chaperones and melting curves in full.' },
    { code: '1A.1', label: 'Amino acids', why: 'Which bead does what.' },
    { code: '1A.3', label: 'Protein function', why: 'What the shape is for.' },
    { code: '5C.1', label: 'Separations', why: 'More ways to sort molecules.' },
    { code: '1C.3', label: 'Genetic variability', why: 'Where single letter changes come from.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1A.', 'Scope and key rules follow a point list made from your books: UWorld Biochemistry pp. 43–77, Examkrackers Biology pp. 4–6 and your question sets. The finished lessons were compared with them, and every answer key was worked by hand.', 'Sickle cell details, fetal hemoglobin, collagen, prions and the gel methods are partly general reference knowledge: the electrophoresis chapter of your book could not be read.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The proteins of the gel lab and the passage data are made up for practice.'],
}
