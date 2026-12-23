import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BreakLab, CodonLab, DogmaSteps, SickleSteps, SynthTable, WordLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.4 Genetic code: two lessons, in teaching order. */
export const geneticCode: LearnSubtopic = {
  code: '1B.4',
  hook: 'Four letters, words of three, twenty meanings. A language that a bacterium and a whale share.',
  passages: [
    {
      id: 'synth',
      title: 'Cracking the code',
      text: ['Around 1961 researchers put homemade RNA into an extract of bacteria. It contains ribosomes, tRNA, amino acids and energy. With plenty of magnesium the ribosomes begin even without a start codon.', 'Then they look at which protein is made (Table 1).'],
      figure: () => h(SynthTable),
    },
  ],
  lessons: [
    {
      id: '1B.4-1',
      title: 'Words of three letters',
      emoji: '🔤',
      blurb: 'The central dogma, codons, anticodons and wobble.',
      covers: [0, 1, 2, 3, 5, 6],
      slides: [
        { kind: 'story', title: 'Grandma’s cookbook', emoji: '👵', text: ['The precious old cookbook never leaves the study. If you want to bake, you copy **one recipe** onto a slip of paper and take it to the kitchen. There you turn letters into cake.', 'Cookbook: **DNA**. Slip of paper: **mRNA**. Kitchen: **ribosome**. Cake: **protein**.'] },
        { kind: 'animate', title: 'The central dogma', visual: DogmaSteps, steps: ['The gene lies in the **DNA**, safe in the nucleus.', '**Transcription:** a working copy, **mRNA**. U in place of T.', '**Translation:** the ribosome reads **three letters** at a time.', 'The chain folds into a **protein** that does something.'] },
        { kind: 'explore', title: 'Why three?', text: 'How long must a word be for 20 amino acids?', visual: () => h(WordLab) },
        { kind: 'teach', title: 'The rules', text: ['• **61** codons for amino acids, **3** for stop', '• **Start:** **AUG** (methionine). It also sets the **reading frame**.', '• **Stop:** **UAA, UAG, UGA**', '• **degenerate:** several words, one meaning', '• but **never ambiguous:** one word, one meaning', '• no commas, no overlap', '• **nearly universal** (mitochondria differ a little). That’s why bacteria can make human insulin.'], remember: 'Many words, one meaning. Never one word, many meanings.' },
        { kind: 'explore', title: 'Codon dictionary', text: 'Choose three letters. Change only the third: how often does the meaning stay?', visual: () => h(CodonLab) },
        { kind: 'teach', title: 'Codon and anticodon', text: ['The **anticodon** of the tRNA pairs with the codon, **antiparallel**. To write it correctly, read it from 5′:', 'codon 5′-**CAU**-3′ → anticodon 3′-GUA-5′ = 5′-**AUG**-3′', '**Wobble:** the third place of the codon (first of the anticodon) pairs loosely. So one tRNA reads two or three codons, and a change at place 3 is often **silent**.'], remember: 'Pair, turn around, read from 5′.' },
        { kind: 'mnemonic', title: 'The three stops', phrase: 'U Are Away, U Are Gone, U Go Away', parts: [{ cue: 'U Are Away', means: 'UAA' }, { cue: 'U Are Gone', means: 'UAG' }, { cue: 'U Go Away', means: 'UGA' }], note: 'A classic student mnemonic.' },
        { kind: 'check', question: { id: '1B.4-1a', prompt: 'mRNA: 5′-GGAUGUUUUAAC-3′. Which protein is made?', options: ['Met-Phe', 'Gly-Cys-Phe-Asn', 'Met-Phe-Asn', 'Met only'], answer: 0, why: ['Look for AUG: AUG UUU UAA. Stop.', 'It doesn’t begin at the first letter.', 'UAA is a stop.', 'After it comes UUU.'] } },
        { kind: 'check', question: { id: '1B.4-1b', prompt: 'You know the protein sequence. Can you write down the exact mRNA?', options: ['No, because several codons fit most amino acids', 'Yes, always', 'Yes, but only in bacteria', 'No, because proteins have no order'], answer: 0, why: ['From RNA to protein it is unique, but not back.', 'Only for Met and Trp.', 'It holds everywhere.', 'They do.'] } },
      ],
    },
    {
      id: '1B.4-2',
      title: 'When a letter is wrong',
      emoji: '✏️',
      blurb: 'Silent, missense, nonsense, frameshift.',
      covers: [4],
      slides: [
        { kind: 'story', title: 'The cat ate the rat', emoji: '🐈', text: ['THE CAT ATE THE RAT. All words of three letters. Now swap one: THE **B**AT ATE THE RAT. It makes sense, but a different one.', 'Now **delete** a letter: THE CTA TET HER AT. Nonsense from there on. That’s the difference between a **swapped** and a **missing** letter.'] },
        { kind: 'explore', title: 'Break the gene', text: 'Tap a letter. Swap, insert, delete. Try to hit all four kinds.', visual: () => h(BreakLab) },
        { kind: 'teach', title: 'Kinds of point mutation', text: ['**Swap (substitution):**', '• **silent:** same amino acid', '• **missense:** a different one. **Conservative** if they’re alike (Leu/Ile), otherwise not.', '• **nonsense:** a stop. Usually the protein is useless.', '**Insertion or deletion:**', '• not divisible by 3: **frameshift**', '• 3, 6, 9: the frame **stays**'], remember: 'Missense: mistaken sense. Nonsense: no more sense.' },
        { kind: 'check', question: { id: '1B.4-2a', prompt: 'UAC (Tyr) becomes UAG. What is it?', options: ['Nonsense', 'Missense', 'Silent', 'Frameshift'], answer: 0, why: ['UAG is a stop.', 'There’s no new amino acid.', 'UAU would be silent.', 'No letter was lost.'] } },
        { kind: 'animate', title: 'One letter, one disease', visual: SickleSteps, steps: ['Place 6 of β-globin: GAG, **glutamate**.', 'A single letter: GAG becomes G**U**G.', 'Now there’s **valine**: greasy in place of charged.', 'When oxygen is low, the hemoglobins stick together at this spot. The cell bends into a **sickle**.'] },
        { kind: 'teach', title: 'Bigger changes', text: ['On whole chromosomes:', '• **deletion:** a piece is missing', '• **duplication:** a piece twice', '• **inversion:** turned around', '• **translocation:** moved to another chromosome', 'More in **1C.3**.', '**Germ cell or body cell?** Only mutations in germ cells are inherited.'], remember: 'Small: letters. Large: whole pages.' },
        { kind: 'match', title: 'Which kind?', intro: 'Match change and name.', pairs: [['CUU → CUC, both Leu', 'Silent'], ['GAG → GUG', 'Missense'], ['CAG → UAG', 'Nonsense'], ['One letter inserted', 'Frameshift']] },
        { kind: 'mnemonic', title: 'Four kinds', phrase: 'Silent: hush. MISsense: MIStake. NOnsense: NO more. Frameshift: the FRAME hangs crooked', parts: [{ cue: 'Mistake', means: 'A different amino acid' }, { cue: 'No more', means: 'Stop' }, { cue: 'Crooked frame', means: 'Everything after it is wrong' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.4-2b', prompt: 'A gene has lost one letter, and 5 letters later one was inserted. How bad is it?', options: ['Only the short piece in between is wrong', 'Everything after it is wrong', 'Nothing is wrong', 'The gene is not read'], answer: 0, why: ['The second change sets the frame right again.', 'The insertion mends the frame.', 'In between the words are different.', 'It is read.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Genetic code', sources: [], note: 'DNA → RNA → protein.' },
    { id: 1, parent: 0, label: 'Codon', sources: [], note: '3 letters. 61 + 3.' },
    { id: 2, parent: 1, label: 'Start and stop', sources: [], note: 'AUG; UAA, UAG, UGA.' },
    { id: 3, parent: 1, label: 'Degenerate', sources: [], note: 'Many words, one meaning. Wobble.' },
    { id: 4, parent: 0, label: 'Anticodon', sources: [], note: 'Antiparallel, read from 5′.' },
    { id: 5, parent: 0, label: 'Mutations', sources: [], note: 'Silent, missense, nonsense, frameshift.' },
    { id: 6, parent: 5, label: 'Sickle cell', sources: [], note: 'Glu to Val.' },
  ],
  connections: [
    { code: '1A.1', label: 'Amino acids', why: 'Why Glu to Val matters.' },
    { code: '1B.6', label: 'Translation', why: 'Who reads the code.' },
    { code: '1B.3', label: 'Repair of DNA', why: 'Where mutations come from.' },
    { code: '1C.3', label: 'Genetic variability', why: 'Larger changes and inheritance.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope and key rules follow a point list made from your class slides (chapters 18 and 31), Examkrackers Biology pp. 38–43, your ReKap notes and the MCAT Review Sheets. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The results in the passage are those of the published experiments of Nirenberg, Khorana and colleagues. Suppressor tRNA and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS.'],
}
