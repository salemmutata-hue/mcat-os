import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BlenderLab, ColonyTable, EnzymeLab, MouseLab, SwapSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1C.1 Evidence that DNA is genetic material: two lessons, in teaching order. */
export const dnaProof: LearnSubtopic = {
  code: '1C.1',
  hook: 'Today every child knows that genes are made of DNA. How would you prove it, with mice, viruses and a kitchen blender?',
  passages: [
    {
      id: 'colonies',
      title: 'Handing over a resistance',
      text: ['Bacteria that can’t stand an antibiotic are mixed with an extract from dead, resistant bacteria. Before that, the extract is treated with different enzymes. All bacteria are then spread on plates with the antibiotic, and colonies are counted (Table 1).'],
      figure: () => h(ColonyTable),
    },
  ],
  lessons: [
    {
      id: '1C.1-1',
      title: 'The mouse that should have lived',
      emoji: '🐭',
      blurb: 'Griffith and Avery: something, and then its name.',
      covers: [],
      slides: [
        { kind: 'story', title: 'London, 1928', emoji: '🔬', text: ['**Frederick Griffith** is looking for a vaccine against pneumonia. He has two kinds of the same bacterium.', '**Smooth** ones wear a slimy sugar coat and are **deadly**. **Rough** ones have none and are **harmless**.', 'Then he does an experiment whose result he can hardly believe himself.'] },
        { kind: 'explore', title: 'Griffith’s four mice', text: 'Before you tap: what do you expect with the mix?', visual: () => h(MouseLab) },
        { kind: 'animate', title: 'What happened in the mouse?', visual: SwapSteps, steps: ['Heat destroys the bacterium. **DNA** withstands it better than most proteins.', 'Pieces of DNA are set free.', 'A living rough bacterium **takes up** the piece with the instructions for the coat.', 'It’s now smooth, and **inherits** it to its offspring. This is **transformation**.'] },
        { kind: 'teach', title: 'What Griffith knew, and what he didn’t', text: ['**Knew:** “something” passes from dead to living bacteria and changes them **for good**.', '**Didn’t know:** what this something is. He called it the “transforming principle”.', 'Many guessed **protein**: 20 building blocks seemed richer than DNA’s dull 4.'], remember: 'Griffith: something is passed on.' },
        { kind: 'check', question: { id: '1C.1-1a', prompt: 'Which mouse was the control showing that the heat really killed the smooth bacteria?', options: ['The one with only heat-killed smooth ones', 'The one with live smooth ones', 'The one with live rough ones', 'The one with the mix'], answer: 0, why: ['It lived. So none had survived.', 'That shows they are deadly.', 'That shows they are harmless.', 'That is the actual experiment.'] } },
        { kind: 'explore', title: 'Avery’s trick', text: '1944: take away one ingredient after another, and see when it stops.', visual: () => h(EnzymeLab) },
        { kind: 'teach', title: 'Avery, MacLeod and McCarty', text: ['They **didn’t** ask “does DNA work?”, but “**without what** does it stop?”', '• without protein: works', '• without RNA: works', '• without **DNA**: **stops**', 'Many still doubted: perhaps a trace of protein was left?'], remember: 'Take it away and look what fails.' },
        { kind: 'mnemonic', title: 'Two names', phrase: 'Griffith Grabs, Avery Annihilates', parts: [{ cue: 'Grabs', means: 'Rough bacteria grab something from the dead' }, { cue: 'Annihilates', means: 'Avery destroys one substance after another: only DNA matters' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.1-1b', prompt: 'An extract without protein and RNA still transforms. With DNase it stops. The messenger is', options: ['DNA', 'protein', 'sugar', 'RNA'], answer: 0, why: ['Only its loss matters.', 'It was gone, and it still worked.', 'DNase doesn’t touch sugars such as the coat.', 'It was gone, and it still worked.'] } },
      ],
    },
    {
      id: '1C.1-2',
      title: 'The kitchen blender',
      emoji: '🌪️',
      blurb: 'Hershey and Chase, and further clues.',
      covers: [],
      slides: [
        { kind: 'story', title: 'A syringe with legs', emoji: '🛸', text: ['A **phage** is a virus that attacks bacteria. It lands like a moon lander, injects **something**, and 20 minutes later the bacterium bursts and sets free a hundred new phages.', 'It’s made of only **two** things: a coat of **protein**, and **DNA** inside.', '**Martha Chase and Alfred Hershey** ask: which of the two goes in?'] },
        { kind: 'teach', title: 'Two colors for the eye of a Geiger counter', text: ['They needed an atom that occurs in only **one** of the two:', '• **Sulfur** (³⁵S): in **protein** (cysteine, methionine), not in DNA.', '• **Phosphorus** (³²P): in the **DNA** backbone, not in these coat proteins.', 'Carbon or hydrogen wouldn’t help: they’re in **both**.'], remember: 'S for the shell. P for the phosphate of DNA.' },
        { kind: 'explore', title: 'Infect, blend, spin', text: 'Do the experiment twice: once with each label.', visual: () => h(BlenderLab) },
        { kind: 'check', question: { id: '1C.1-2a', prompt: 'Why are the bacteria in the pellet and the coats in the liquid?', options: ['Bacteria are bigger and heavier, so they sink when spun', 'Coats are radioactive', 'Bacteria are attracted by DNA', 'The liquid is acidic'], answer: 0, why: ['Spinning sorts by size and density.', 'That doesn’t decide about sinking.', 'No.', 'That plays no role.'] } },
        { kind: 'teach', title: 'Other clues', text: ['• **Egg and sperm** hold **half** as much DNA as body cells. That’s just what a hereditary substance should do.', '• **UV light** causes most mutations at about **260 nm**, exactly where **DNA** absorbs most.', '• **Today:** put a gene into another cell, and it makes the new protein (**1B.10**).', '**Exception:** some viruses use **RNA** as genetic material.'], remember: 'Half in gametes. 260 nm. Genes can be moved.' },
        { kind: 'match', title: 'Who showed what?', intro: 'Match them.', pairs: [['Griffith', 'Something makes rough ones smooth'], ['Avery', 'Without DNA it stops'], ['Hershey and Chase', 'DNA goes into the bacterium'], ['Watson and Crick', 'The shape explains copying']] },
        { kind: 'bubbles', title: 'Where is which atom?', rounds: [{ target: 'Tap what contains PHOSPHORUS', hits: ['DNA backbone', 'ATP', 'RNA'], misses: ['Cysteine', 'Methionine', 'Glucose'], lesson: 'Nucleotides always have phosphate. Sulfur sits in cysteine and methionine.' }] },
        { kind: 'mnemonic', title: 'The labels', phrase: 'S Stays outside, P Penetrates', parts: [{ cue: 'S Stays', means: 'Sulfur, protein: in the liquid' }, { cue: 'P Penetrates', means: 'Phosphorus, DNA: in the bacteria' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.1-2b', prompt: 'In the new phages, a little of the old label is found. Which one?', options: ['Phosphorus-32', 'Sulfur-35', 'Both equally', 'Neither'], answer: 0, why: ['The DNA went in and was passed on.', 'The coats stayed outside. New ones are made from fresh amino acids.', 'Only one went in.', 'The DNA is copied, and old strands remain.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Genes are DNA', sources: [], note: 'Shown step by step, 1928 to 1953.' },
    { id: 1, parent: 0, label: 'Griffith', sources: [], note: 'Transformation: something is passed on.' },
    { id: 2, parent: 0, label: 'Avery', sources: [], note: 'Only DNase stops it.' },
    { id: 3, parent: 0, label: 'Hershey-Chase', sources: [], note: 'P goes in, S stays out.' },
    { id: 4, parent: 0, label: 'Other clues', sources: [], note: 'Gametes have half. UV at 260 nm.' },
  ],
  connections: [
    { code: '1B.1', label: 'Structure of DNA', why: 'What the molecule looks like.' },
    { code: '2B.5', label: 'Virus structure', why: 'More about phages.' },
    { code: '1B.10', label: 'Biotechnology', why: 'Transformation as a tool today.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1C.', 'Your review sheets (Biology, p. 36) name the three experiments in one line each. Their details, the other clues and the stories are general reference knowledge. The finished lessons were compared with a point list, and every answer key was worked by hand.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
