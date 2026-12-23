import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ChromatinLab, ComboLab, CopyLab, LoopSteps, MiSteps, PedalLab, TumorTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.9 Control of gene expression in eukaryotes: three lessons, in teaching order. */
export const eukcontrol: LearnSubtopic = {
  code: '1B.9',
  hook: 'Your eye and your liver have the same book. What differs is which pages are open.',
  passages: [
    {
      id: 'tumor',
      title: 'A silent gene',
      text: ['In samples of a tumor, a gene T is hardly read. Researchers grow the tumor cells and give them either drug D or drug H for some days, then measure mRNA (Table 1).'],
      figure: () => h(TumorTable),
    },
  ],
  lessons: [
    {
      id: '1B.9-1',
      title: 'Switches from afar',
      emoji: '🎚️',
      blurb: 'Transcription factors, promoters and enhancers.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'One book, 200 kinds of cells', emoji: '📖', text: ['A nerve cell is a meter long, a red blood cell a tiny disc. Both came from **one** fertilized egg with **one** set of genes.', 'So the difference isn’t in the book. It’s in **who reads what**. And that is decided mainly **before transcription begins**.'] },
        { kind: 'teach', title: 'Who has to come', text: ['**General transcription factors:** needed at every gene read by polymerase II. **TFIID** recognizes the **TATA box**, the others and polymerase follow.', '**Specific ones:** **activators** and **repressors**. They decide **where, when and how much**.', 'They bind **DNA elements**: near the promoter or in **enhancers** (help) and **silencers** (hinder).', '**DNA is the place, protein is the visitor.** Enhancer = DNA. Activator = protein.', 'No sigma factor here: only bacteria have it.'], remember: 'Enhancers are DNA.' },
        { kind: 'animate', title: 'The long arm of the enhancer', visual: LoopSteps, steps: ['An **enhancer** may lie before, behind or inside the gene, thousands of letters away.', 'A fitting **activator** recognizes it.', 'DNA is flexible. It makes a **loop**, and the **mediator** connects both ends.', 'Polymerase starts much more often.'] },
        { kind: 'check', question: { id: '1B.9-1a', prompt: 'Which is a protein?', options: ['Activator', 'Enhancer', 'TATA box', 'Promoter'], answer: 0, why: ['It has a DNA-binding part and an activating part.', 'DNA.', 'DNA.', 'DNA.'] } },
        { kind: 'explore', title: 'The combination lock', text: 'Give the cell activators. Which genes come on?', visual: () => h(ComboLab) },
        { kind: 'teach', title: 'Hands that read DNA', text: ['Many factors reach into the **major groove** and feel the edges of the bases, without opening the helix.', 'Common shapes: **zinc finger**, **leucine zipper**, **helix-turn-helix**.', '**Two parts:** one binds DNA, one calls the machinery.', '**Steroid receptors** are transcription factors too. The hormone switches them on (**3A.7**). That’s why steroids act slowly but long.'], remember: 'One hand on DNA, one hand waves.' },
        { kind: 'mnemonic', title: 'DNA or protein?', phrase: 'You sit ON an enhancER chair, an activaTOR is an acTOR', parts: [{ cue: 'chair', means: 'Enhancer: the place, DNA' }, { cue: 'acTOR', means: 'Activator: someone who does something, protein' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.9-1b', prompt: 'A lens gene isn’t read in the liver. What’s the most likely reason?', options: ['The liver lacks the fitting activators', 'The liver lacks the gene', 'The liver has no polymerase II', 'The liver has another genetic code'], answer: 0, why: ['And the region is densely packed.', 'It is there.', 'Without it, nothing would work.', 'The same everywhere in the nucleus.'] } },
      ],
    },
    {
      id: '1B.9-2',
      title: 'Marks, locks and tiny RNAs',
      emoji: '🔐',
      blurb: 'Chromatin, methylation, splicing and noncoding RNA.',
      covers: [3, 5, 6, 7],
      slides: [
        { kind: 'story', title: 'Calico cats', emoji: '🐈', text: ['Orange and black in patches: almost always a **female** cat. The gene for orange lies on the **X**.', 'Early in the embryo each cell shuts down **one** X by chance, and all its descendants remember the choice. One patch: orange. Next to it: black.', 'The letters are the same in all cells. What’s inherited is a **mark**. That is **epigenetics**.'] },
        { kind: 'explore', title: 'Two marks', text: 'Acetyl on the histones, methyl on the DNA. What opens, what closes?', visual: () => h(ChromatinLab) },
        { kind: 'teach', title: 'Who writes, who erases', text: ['**HAT** puts **acetyl** on Lys: plus gone, chromatin open, **more** transcription.', '**HDAC** takes it off: dense, **less**.', '**DNA methylation:** CH₃ on C in **CpG**. Usually **silent**. After copying, an enzyme fills in the new strand, so the mark is **passed on**.', '**Histone methylation** can do either, depending on the place.', 'Marks can be undone. That’s why they interest medicine.'], remember: 'Acetyl opens. Methyl on DNA mutes.' },
        { kind: 'check', question: { id: '1B.9-2a', prompt: 'After acetylation, how does the charge of a histone change?', options: ['It becomes less positive', 'It becomes more positive', 'It stays the same', 'DNA becomes positive'], answer: 0, why: ['An amide carries no plus at pH 7.', 'The plus is lost.', 'Lys loses its plus.', 'DNA stays negative.'] } },
        { kind: 'animate', title: 'Tiny RNA, big effect', visual: MiSteps, steps: ['**microRNA** comes from the cell’s **own** genes. It folds into a hairpin.', '**Dicer** cuts it down to about 22 letters.', 'The protein complex **RISC** keeps one strand.', 'It pairs with fitting mRNA. **Imperfect** match: translation blocked. **Perfect** match: mRNA cut.'] },
        { kind: 'teach', title: 'After transcription', text: ['• **Alternative splicing:** one gene, several proteins (**1B.5**).', '• **Cap, tail and export:** how long mRNA lives.', '• **miRNA** (own genes) and **siRNA** (from long double-stranded RNA, e.g. viruses or the lab): **RNA interference**.', '• **Long noncoding RNA:** e.g. **XIST** coats one X and shuts it down.', '• And after translation: phosphate, ubiquitin (**1B.6**).', '**For questions:** little mRNA → look before or at transcription (or fast breakdown). Normal mRNA, little protein → look afterward.'], remember: 'Compare mRNA and protein, and you know the floor.' },
        { kind: 'match', title: 'What does what?', intro: 'Match them.', pairs: [['HAT', 'Adds acetyl'], ['HDAC', 'Removes acetyl'], ['Dicer', 'Cuts small RNA'], ['XIST', 'Shuts down an X']] },
        { kind: 'mnemonic', title: 'Acetyl or methyl?', phrase: 'Acetyl: Accessible. Methyl: Mute', parts: [{ cue: 'Accessible', means: 'Histone acetylation opens' }, { cue: 'Mute', means: 'DNA methylation silences' }], note: 'A classic student mnemonic.' },
        { kind: 'check', question: { id: '1B.9-2b', prompt: 'A lab wants to turn down one gene without changing DNA. What does it take?', options: ['siRNA that fits the mRNA', 'A restriction enzyme', 'More polymerase II', 'HAT'], answer: 0, why: ['The mRNA is cut, the gene stays.', 'That cuts DNA.', 'That would rather raise it.', 'That opens many genes.'] } },
      ],
    },
    {
      id: '1B.9-3',
      title: 'Gas and brakes',
      emoji: '🏎️',
      blurb: 'Cancer, gene copies and why two hits are needed.',
      covers: [2, 4],
      slides: [
        { kind: 'story', title: 'A car out of control', emoji: '🚗', text: ['A car can get too fast for two reasons: the **gas pedal is stuck**, or the **brakes fail**. The worst is both.', 'A cell normally divides only on a signal and stops at damage. **Cancer** is what happens when these controls fail, step by step.'] },
        { kind: 'explore', title: 'Break the pedals', text: 'Every cell has two alleles of each gene. How many does it take?', visual: () => h(PedalLab) },
        { kind: 'teach', title: 'Two kinds of genes', text: ['**Proto-oncogene:** healthy gas pedal (**RAS**, **MYC**, **HER2**). Altered it’s an **oncogene**: **gain** of function, **one** allele is enough.', 'Ways there: a point mutation, too many copies, or a move to a strong promoter (**translocation**).', '**Tumor suppressor:** brake (**p53**, **Rb**, **BRCA**). **Loss** of function, usually **both** alleles.', '**p53** feels DNA damage: halt, repair, or **apoptosis**. It’s altered in about half of all cancers.'], remember: 'Gas: one hit. Brake: two hits.' },
        { kind: 'check', question: { id: '1B.9-3a', prompt: 'A mutation makes a growth receptor send signals without its hormone. This is', options: ['an oncogene, gain of function', 'a lost tumor suppressor', 'a silent mutation', 'an extra brake'], answer: 0, why: ['The gas pedal is stuck.', 'Nothing was lost.', 'It has an effect.', 'It speeds up.'] } },
        { kind: 'explore', title: 'Too many copies', text: 'The gene is healthy, there’s just more and more of it.', visual: () => h(CopyLab) },
        { kind: 'teach', title: 'Amplification and duplication', text: ['**Amplification:** a stretch is copied many times **within body cells**. More copies, more product. Common in tumors, also a way to resist drugs.', '**Duplication:** a gene is doubled, and it’s **inherited**. One copy does the old job, the other can change. That’s how **families** arise: the **globins**, for instance.'], remember: 'Amplify: more of the same. Duplicate: room for something new.' },
        { kind: 'bubbles', title: 'Gas or brake?', rounds: [{ target: 'Tap the BRAKES (tumor suppressors)', hits: ['p53', 'Rb', 'BRCA1'], misses: ['RAS', 'MYC', 'HER2'], lesson: 'Brakes are lost, usually both alleles. Gas pedals get stuck, one is enough.' }] },
        { kind: 'mnemonic', title: 'One or two?', phrase: 'ONcogene: stuck ON, ONe hit. TWOmor suppressor: TWO hits', parts: [{ cue: 'ON, ONe', means: 'Gain of function, one allele' }, { cue: 'TWOmor', means: 'Loss of function, both alleles' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.9-3b', prompt: 'A tumor has a normal RAS sequence but 30 copies of the gene. What is this?', options: ['Amplification', 'A silent mutation', 'Loss of a brake', 'Alternative splicing'], answer: 0, why: ['Too much of a healthy gas pedal.', 'The letters are unchanged, but the number isn’t.', 'RAS is gas.', 'It is about copies of DNA.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Control', sources: [], note: 'Same DNA, different reading.' },
    { id: 1, parent: 0, label: 'Factors', sources: [], note: 'Proteins on DNA. Enhancer = DNA.' },
    { id: 2, parent: 0, label: 'Chromatin', sources: [], note: 'Acetyl opens, methyl on DNA mutes.' },
    { id: 3, parent: 0, label: 'RNA', sources: [], note: 'Splicing, miRNA, siRNA, XIST.' },
    { id: 4, parent: 0, label: 'Copies', sources: [], note: 'Amplification, duplication.' },
    { id: 5, parent: 0, label: 'Cancer', sources: [], note: 'Gas stuck, brakes gone.' },
    { id: 6, parent: 5, label: 'Oncogene', sources: [], note: 'Gain, one allele.' },
    { id: 7, parent: 5, label: 'Tumor suppressor', sources: [], note: 'Loss, two alleles. p53, Rb.' },
  ],
  connections: [
    { code: '1B.7', label: 'Chromosomes', why: 'Histones and heterochromatin.' },
    { code: '1B.8', label: 'Control in prokaryotes', why: 'Operons for comparison.' },
    { code: '3A.7', label: 'Hormone action', why: 'Steroid receptors as factors.' },
    { code: '2C.1', label: 'Mitosis', why: 'What the brakes are holding back.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope and key rules follow a point list made from your class slides, Examkrackers Biology p. 43, Kaplan Biology p. 133, McGraw-Hill Biology pp. 262–287 and your molecular biology question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'HER2 and trastuzumab, Rb and the two hits, BRCA, MYC, XIST and calico cats, protein shapes that bind DNA, Dicer and RISC and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
