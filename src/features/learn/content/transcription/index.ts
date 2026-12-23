import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AltLab, GeneTable, ProcessSteps, RnaLab, SpliceSteps, StrandLab, TranscribeSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.5 Transcription: three lessons, in teaching order. */
export const transcription: LearnSubtopic = {
  code: '1B.5',
  hook: 'Copy the recipe, put on a hat and a tail, cut out the ads. Then off to the kitchen.',
  passages: [
    {
      id: 'gene',
      title: 'A band that is too long',
      text: ['A gene has three exons and two introns. In a patient the normal protein is missing. The researchers isolate finished mRNA from the cytoplasm of a healthy person and of the patient and measure its length (Figure 1).'],
      figure: () => h(GeneTable),
    },
  ],
  lessons: [
    {
      id: '1B.5-1',
      title: 'Copying a gene',
      emoji: '📝',
      blurb: 'Promoter, polymerase, two strands and the family of RNAs.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'Just one page, please', emoji: '📄', text: ['**Replication** copies the **whole library**, once per cell division. **Transcription** copies **one page**, as often as it’s needed, on cheap paper that soon gets thrown away.', 'That’s why RNA polymerase may make a typo in 10,000 letters. A bad slip of paper is no catastrophe. A bad book is.'] },
        { kind: 'animate', title: 'Start, copy, stop', visual: TranscribeSteps, steps: ['In front of the gene is the **promoter**.', '**RNA polymerase** binds there. In bacteria **sigma** helps it, in us **general transcription factors**.', 'It opens the helix by itself. **No primer!**', 'It reads the template 3′ → 5′ and builds **5′ → 3′**.', 'At the **terminator** the RNA comes off.'] },
        { kind: 'explore', title: 'Write the RNA', text: 'Read the template and set the letters.', visual: () => h(StrandLab) },
        { kind: 'teach', title: 'Coding and template', text: ['• **Template strand** (antisense): is **read**.', '• **Coding strand** (sense): looks **like the mRNA**, with T for U.', '**From mRNA to coding strand:** just U → T.', '**From mRNA to template:** pair **and** turn around.', 'On questions like these most people choose the wrong strand. So first ask: **which one is wanted?**'], remember: 'Coding = copy of the mRNA, with T.' },
        { kind: 'check', question: { id: '1B.5-1a', prompt: 'mRNA: 5′-AUGGCU-3′. What is the CODING strand?', options: ['5′-ATGGCT-3′', '5′-AGCCAT-3′', '5′-TACCGA-3′', '5′-UACCGA-3′'], answer: 0, why: ['Only U becomes T.', 'That is the template.', 'Paired but not turned.', 'DNA has no U.'] } },
        { kind: 'teach', title: 'Bacteria and us', text: ['**Bacteria:** **one** polymerase. Promoter with **−10** (TATAAT) and **−35** (TTGACA). End: a **hairpin** with many U, or the protein **rho**.', '**Eukaryotes:** **Pol I** large rRNA, **Pol II** mRNA, **Pol III** tRNA and 5S rRNA. **TATA box** at about −25, and TFIID sits on it.', '**Bacteria translate at the same time.** In us the nuclear envelope lies in between.'], remember: 'I, II, III: r, m, t. As in “RMT”.' },
        { kind: 'explore', title: 'The RNA family', text: 'Five kinds. Who does what?', visual: () => h(RnaLab) },
        { kind: 'mnemonic', title: 'Three polymerases', phrase: 'Roman Emperors Rule Many Towns: 1 R, 2 M, 3 T', parts: [{ cue: 'Rule', means: 'Pol I: rRNA' }, { cue: 'Many', means: 'Pol II: mRNA' }, { cue: 'Towns', means: 'Pol III: tRNA' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.5-1b', prompt: 'Which statement holds for transcription AND replication?', options: ['The new strand grows 5′ to 3′', 'A primer is needed', 'The whole genome is copied', 'U is built in'], answer: 0, why: ['All polymerases do so.', 'Only for DNA polymerase.', 'Only in replication.', 'Only in RNA.'] } },
      ],
    },
    {
      id: '1B.5-2',
      title: 'Hat, tail and scissors',
      emoji: '✂️',
      blurb: 'How pre-mRNA becomes mRNA.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'The movie with commercials', emoji: '📺', text: ['You record a movie from TV. In it: four commercial breaks. Before you give it to a friend, you **cut them out**, put a sleeve around it and glue on a label.', 'Our genes are like that: in between the good parts (**exons**) lie long breaks (**introns**). In many genes the introns are **ten times** as long as the exons.'] },
        { kind: 'animate', title: 'Three steps in the nucleus', visual: ProcessSteps, steps: ['Fresh **pre-mRNA** with everything in it.', '**5′ cap:** a 7-methylguanosine, put on backward. Already during transcription.', '**Poly-A tail:** after the signal AAUAAA about 200 A’s. No template!', '**Splicing:** introns out, exons together.', 'Only now does it go out through a nuclear pore.'] },
        { kind: 'teach', title: 'Why cap and tail?', text: ['Both **protect** the ends from being eaten. Both help the RNA **out** of the nucleus and onto the **ribosome**.', 'The longer the tail, the longer the mRNA usually lives.', 'In the lab the tail is a handle: you fish for mRNA with a string of **T’s**.', '**Not translated** are also the **UTRs**: pieces of the exons before the start and after the stop.'], remember: 'Cap in front, tail behind, both guard.' },
        { kind: 'animate', title: 'The spliceosome', visual: SpliceSteps, steps: ['Introns begin with **GU** and end with **AG**. The **snRNPs** find these spots by base pairing.', 'An **A** inside the intron attacks the 5′ edge. A loop forms: the **lariat**.', 'The free 3′-OH of exon 1 attacks the 3′ edge.', 'The exons are joined, the lariat is broken down.'] },
        { kind: 'check', question: { id: '1B.5-2a', prompt: 'Where is the splice DONOR site?', options: ['At the 5′ end of the intron', 'At the 3′ end of the intron', 'In the promoter', 'In the tail'], answer: 0, why: ['GU, right after the exon.', 'That is the acceptor, AG.', 'That is DNA in front of the gene.', 'That comes later.'] } },
        { kind: 'match', title: 'What for?', intro: 'Match part and job.', pairs: [['5′ cap', 'Ribosome binds here'], ['Poly-A tail', 'Long life'], ['snRNPs', 'Cut out introns'], ['AAUAAA', 'Signal for the tail']] },
        { kind: 'mnemonic', title: 'Exon or intron?', phrase: 'EXons EXit the nucleus, INtrons stay IN the trash', parts: [{ cue: 'Exit', means: 'Exons: go out in the mRNA' }, { cue: 'In', means: 'Introns: stay in the nucleus' }], note: 'A classic student mnemonic, a little extended.' },
        { kind: 'check', question: { id: '1B.5-2b', prompt: 'In lupus the body often makes antibodies against snRNPs. Which step would they disturb in the test tube?', options: ['Splicing', 'Replication', 'Charging of tRNA', 'Translation of finished mRNA'], answer: 0, why: ['The spliceosome needs them.', 'It doesn’t need them.', 'It doesn’t need them.', 'Finished means spliced.'] } },
      ],
    },
    {
      id: '1B.5-3',
      title: 'Why introns, and RNA that can do more',
      emoji: '🎬',
      blurb: 'One gene, many proteins. And RNA as an enzyme.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'Director’s cut', emoji: '🎞️', text: ['From the same footage you can cut a **short film**, a **trailer** and a **three-hour epic**. Nothing new was shot.', 'Your cells do that too. The same gene makes one hormone in the **thyroid** (calcitonin) and quite another messenger in **nerves** (CGRP), just by cutting differently.'] },
        { kind: 'explore', title: 'Cut your own film', text: 'Leave exons in or out.', visual: () => h(AltLab) },
        { kind: 'teach', title: 'What introns are good for', text: ['• **Alternative splicing:** several proteins from **one** gene. Nearly all human genes with introns do it.', '• **Exon shuffling:** exons often match building blocks (**domains**) of proteins. In evolution they were combined anew, like toy bricks.', '• **Regulation:** some introns contain switches or tiny RNAs.', 'Bacteria hardly have any. They travel light.'], remember: 'One gene, several proteins. Not: one RNA, several genes.' },
        { kind: 'check', question: { id: '1B.5-3a', prompt: 'The same gene gives a protein of 80 kDa in muscle and of 55 kDa in the liver. The DNA is identical. What is the likeliest reason?', options: ['Alternative splicing', 'A mutation in the liver', 'Different genetic codes', 'Replication errors'], answer: 0, why: ['Other exons.', 'The DNA is identical.', 'The code is the same.', 'The DNA is identical.'] } },
        { kind: 'teach', title: 'RNA as an enzyme', text: ['Until 1982 everyone thought: enzymes are **proteins**. Then Thomas Cech found an intron that **cuts itself out**, with no protein at all. A **ribozyme**.', '**Ribozymes in us:** the heart of the **spliceosome** and, above all, the **ribosome**: its RNA makes the peptide bond.', '**Why RNA can do it:** it folds into shapes, and its **2′-OH** can react.', 'Some therefore think: before DNA and protein there was an **RNA world**.'], remember: 'RNA can store AND work.' },
        { kind: 'teach', title: 'Not to be mixed up', text: ['• **snRNA:** RNA in the nucleus, for splicing', '• **snRNP** (“snurp”): snRNA **plus** protein', '• **spliceosome:** five snRNPs and many more proteins', '• **ribozyme:** any RNA that catalyzes', '• **ribosome:** rRNA plus protein, makes protein'], remember: 'snRNA + protein = snRNP. Many snRNPs = spliceosome.' },
        { kind: 'bubbles', title: 'Pop the RNA enzymes', rounds: [{ target: 'Contains RNA that CATALYZES', hits: ['Ribosome', 'Self-splicing intron', 'Spliceosome'], misses: ['DNA polymerase', 'Pepsin', 'RNA polymerase'], lesson: 'RNA polymerase makes RNA, but is itself a protein.' }] },
        { kind: 'mnemonic', title: 'Snurps', phrase: 'Small Nuclear Really Nifty Pairs of scissors', parts: [{ cue: 'Small Nuclear', means: 'In the nucleus' }, { cue: 'Pairs', means: 'They find introns by base pairing' }, { cue: 'Scissors', means: 'They splice' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.5-3b', prompt: 'You treat ribosomes with a protein-digesting enzyme and they can still link amino acids. What does that show?', options: ['rRNA catalyzes the peptide bond', 'The enzyme doesn’t work', 'Proteins make the bond', 'DNA makes the bond'], answer: 0, why: ['The ribosome is a ribozyme.', 'It digests protein.', 'They are gone.', 'There is none in it.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Transcription', sources: [], note: 'One page copied into RNA.' },
    { id: 1, parent: 0, label: 'Polymerase', sources: [], note: 'No primer. Pol I r, II m, III t.' },
    { id: 2, parent: 0, label: 'Strands', sources: [], note: 'Template is read, coding looks like mRNA.' },
    { id: 3, parent: 0, label: 'Processing', sources: [], note: 'Cap, tail, splicing.' },
    { id: 4, parent: 3, label: 'Spliceosome', sources: [], note: 'snRNA + protein. GU…AG.' },
    { id: 5, parent: 3, label: 'Alternative splicing', sources: [], note: 'One gene, several proteins.' },
    { id: 6, parent: 0, label: 'Ribozymes', sources: [], note: 'RNA that catalyzes.' },
  ],
  connections: [
    { code: '1B.6', label: 'Translation', why: 'What happens to the mRNA.' },
    { code: '1B.8', label: 'Control in prokaryotes', why: 'When the polymerase may begin.' },
    { code: '1A.4', label: 'Enzyme structure and function', why: 'What a catalyst does.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope and key rules follow a point list made from your class slides (chapters 4 and 18), Examkrackers Biology pp. 31–32, McGraw-Hill 500 Biology and your molecular biology question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Splicing chemistry, calcitonin and CGRP, exon shuffling, the RNA world, α-amanitin, lupus and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
