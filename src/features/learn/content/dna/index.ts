import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BackboneSteps, ChargaffLab, HelixLab, HybridSteps, MeltLab, MeltTable, NucleotideLab, PairLab, PhageSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.1 Nucleic acid structure and function: three lessons, in teaching order. */
export const dna: LearnSubtopic = {
  code: '1B.1',
  hook: 'Two meters of thread in every cell, written in four letters. Learn to read it, pair it and melt it.',
  passages: [
    {
      id: 'melt',
      title: 'Two bacteria from a hot spring',
      text: ['DNA is isolated from two bacteria. It is heated slowly in the same buffer while the absorbance at 260 nm is measured. Tm is the temperature at which half of the DNA is single-stranded (Table 1).', 'One sample of P is measured again in a buffer with only a tenth of the salt.'],
      figure: () => h(MeltTable),
    },
  ],
  lessons: [
    {
      id: '1B.1-1',
      title: 'Letters and thread',
      emoji: '🧵',
      blurb: 'Bases, sugar, phosphate, and how they link into a strand.',
      covers: [0, 1, 2, 3],
      slides: [
        { kind: 'story', title: 'The longest book', emoji: '📚', text: ['There’s a book with **3 billion letters** in nearly every one of your cells. You have it twice, once from each parent. Printed out it would fill a whole wall of shelves.', 'It is written in just **four letters**. And it was copied so well that you can still read passages in it that a fish or a yeast also has.'] },
        { kind: 'explore', title: 'Build a letter', text: 'Choose base, sugar and phosphates. When does the name change?', visual: () => h(NucleotideLab) },
        { kind: 'teach', title: 'The three parts', text: ['• **Sugar:** five carbons, counted 1′ to 5′. **Ribose** in RNA, **deoxyribose** in DNA (no OH at 2′).', '• **Base** at **1′**.', '• **Phosphate** at **5′**. It makes nucleic acids **acids**, and negative.', '**NucleoSide** = sugar + base. **NucleoTide** = with phosphate.', '**ATP** and **cAMP** are nucleotides, and **NAD⁺** is two of them joined. So these letters do more than write.'], remember: '1′ base, 3′ OH, 5′ phosphate.' },
        { kind: 'teach', title: 'Purines and pyrimidines', text: ['**Purines** (two rings): **A**denine, **G**uanine.', '**Pyrimidines** (one ring): **C**ytosine, **U**racil, **T**hymine.', 'T is U plus a **methyl group**. DNA uses T, RNA uses U.', 'A **big** one always pairs with a **small** one. So the ladder is equally wide everywhere.'], remember: 'Short name, big base; long name (pyrimidine), small base.' },
        { kind: 'mnemonic', title: 'Who has two rings?', phrase: 'PURe As Gold. CUT the PYe', parts: [{ cue: 'PURe As Gold', means: 'Purines: A, G' }, { cue: 'CUT the PYe', means: 'Pyrimidines: C, U, T' }], note: 'Classic student mnemonics.' },
        { kind: 'animate', title: 'Link by link', visual: BackboneSteps, steps: ['A strand ends in a free **3′-OH**.', 'The next letter comes as a **triphosphate**.', 'The 3′-OH attacks the **innermost** phosphate.', 'A **phosphodiester bond** forms, pyrophosphate leaves. The strand always grows at **3′**.'] },
        { kind: 'teach', title: 'Every strand has a direction', text: ['One end has a free **5′ phosphate**, the other a free **3′-OH**. So a strand is always written **5′ → 3′**.', '**DNA or RNA?** The **2′-OH** of RNA can attack its own backbone, above all in base. So RNA is the **sticky note** and DNA the **archive**.'], remember: 'Read, write, build: 5′ to 3′.' },
        { kind: 'check', question: { id: '1B.1-1a', prompt: 'Drugs against HIV such as AZT have no 3′-OH. What happens when one is built into a strand?', options: ['Nothing more can be attached', 'The strand grows faster', 'The strand grows at 5′', 'It becomes RNA'], answer: 0, why: ['The hook is missing.', 'It stops.', 'Strands never grow there.', 'The sugar isn’t ribose.'] } },
        { kind: 'check', question: { id: '1B.1-1b', prompt: 'What is adenosine WITHOUT phosphate?', options: ['A nucleoside', 'A nucleotide', 'A base', 'A nucleic acid'], answer: 0, why: ['Base plus sugar.', 'It would have phosphate.', 'That would be adenine.', 'That is a long chain.'] } },
      ],
    },
    {
      id: '1B.1-2',
      title: 'The double helix',
      emoji: '🧬',
      blurb: 'Pairing, stacking, and how we know that genes are DNA.',
      covers: [4, 5, 6],
      slides: [
        { kind: 'story', title: 'Photo 51', emoji: '📷', text: ['London, 1952. **Rosalind Franklin** and her student Raymond Gosling aim X-rays at a DNA fiber, for over 60 hours. The picture: a cross of dark spots. Whoever can read it sees: a **helix**, with the phosphates **outside**.', 'James Watson was shown the picture without her knowing. With it, Chargaff’s numbers and cardboard models, he and Francis Crick built the double helix in 1953.'] },
        { kind: 'explore', title: 'It turns', text: 'Count the rungs in one turn. Which part would you rather have in water?', visual: () => h(HelixLab) },
        { kind: 'teach', title: 'The Watson-Crick model', text: ['• two strands, **antiparallel** (one 5′→3′, the other 3′→5′)', '• **backbone outside**, **bases inside**', '• right-handed, **10 pairs** per turn, 3.4 Å apart, 20 Å wide', '• a **major** and a **minor groove**: proteins read the sequence mostly in the **major** one, without opening it', '(This is B-DNA. A-DNA is squat, Z-DNA is left-handed.)', '**What holds it?** Above all the **stacking** of the bases. The **hydrogen bonds** choose the right partner.'], remember: 'Stacking holds, hydrogen bonds choose.' },
        { kind: 'explore', title: 'Find the partners', text: 'Build the other strand, letter by letter.', visual: () => h(PairLab) },
        { kind: 'explore', title: 'Chargaff’s rule', text: 'One share is enough for all four.', visual: () => h(ChargaffLab) },
        { kind: 'check', question: { id: '1B.1-2a', prompt: 'Which base makes up 35% if double-stranded DNA has 15% G?', options: ['A', 'C', 'Only U', 'None'], answer: 0, why: ['G and C 30%, so A and T 35% each.', 'C is 15% like G.', 'It isn’t in DNA.', 'A and T.'] } },
        { kind: 'animate', title: 'Protein or DNA?', visual: PhageSteps, steps: ['1952, **Hershey and Chase**: phages consist only of protein and DNA. One gets radioactive **sulfur** (protein), the other **phosphorus** (DNA).', 'They infect bacteria.', 'A kitchen blender tears off the empty coats.', 'Inside is only the **³²P**. So the gene is the **DNA**.'] },
        { kind: 'teach', title: 'The chain of evidence', text: ['**Griffith** (1928): dead smooth bacteria turn harmless ones deadly. “Something” is passed on.', '**Avery** (1944): it works even without protein and RNA, but not without **DNA**.', '**Hershey and Chase** (1952): with phages, DNA goes in, protein stays out.', '**Watson and Crick** (1953): pairing shows how it can be **copied**: each strand is the template for the other.'], remember: 'Griffith: something. Avery: DNA. Hershey-Chase: really DNA.' },
        { kind: 'mnemonic', title: 'Pairs and bonds', phrase: 'AT the party for two, Great Company for three', parts: [{ cue: 'AT, two', means: 'A with T: 2 hydrogen bonds' }, { cue: 'Great Company, three', means: 'G with C: 3 hydrogen bonds' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.1-2b', prompt: 'Why does the ladder have the same width everywhere?', options: ['A purine always pairs with a pyrimidine', 'All bases are the same size', 'The sugar stretches', 'It isn’t the same width'], answer: 0, why: ['Two rings plus one ring.', 'They are not.', 'It doesn’t.', 'It is about 20 Å.'] } },
      ],
    },
    {
      id: '1B.1-3',
      title: 'Melt and find again',
      emoji: '🌡️',
      blurb: 'Denaturation, reannealing, hybridization.',
      covers: [7],
      slides: [
        { kind: 'story', title: 'The zipper', emoji: '🤐', text: ['Warm a zipper, and it opens on its own? That’s how DNA works. At about 90 °C the two strands part. Let it cool slowly, and out of thousands of pieces each finds **its own** partner again.', 'Nearly all of genetic technology lives on this trick: PCR, paternity tests, tests for viruses.'] },
        { kind: 'explore', title: 'Melt it yourself', text: 'What moves the curve to the right? Try GC, salt and length.', visual: () => h(MeltLab) },
        { kind: 'teach', title: 'Melting', text: ['**Tm**: half of the DNA is single-stranded.', '• **more GC**: higher', '• **longer**: higher', '• **more salt** (Na⁺, Mg²⁺): higher, the charges are shielded', '• **extreme pH**: melts, because the bases gain or lose H⁺ and can’t pair any more', '• **urea, formamide**: lower', 'The curve is **steep**: once one pair opens, its neighbors lose their hold (**cooperative**).', '**No covalent bond breaks.** That’s why it can be reversed.'], remember: 'GC, length, salt: they all hold it together.' },
        { kind: 'check', question: { id: '1B.1-3a', prompt: 'Some textbooks say that much salt melts DNA. What is right?', options: ['Much salt steadies the helix', 'Much salt cuts the backbone', 'Salt has no effect', 'Much salt turns DNA into RNA'], answer: 0, why: ['Na⁺ shields the negative phosphates.', 'It doesn’t.', 'It has a clear one.', 'It doesn’t.'] } },
        { kind: 'teach', title: 'Why light shows it', text: ['The bases absorb **UV at 260 nm**. Stacked in the helix they shade one another. Apart they absorb about **37% more** (hyperchromic effect).', 'So a lamp and a heater are enough to see a genome melt.', 'Proteins absorb at 280 nm. The ratio 260/280 shows how clean your DNA is.'], remember: 'Single strands soak up more light.' },
        { kind: 'animate', title: 'Hybridization', visual: HybridSteps, steps: ['A **probe** is a short single strand with a label.', '**Heat** opens the target.', '**Cooling** lets the strands pair (**anneal**). The probe is there in excess and gets in first.', 'A **strict** wash (warm, little salt) removes poor matches.'] },
        { kind: 'teach', title: 'How alike are two species?', text: ['Mix single strands of two species and let them pair. The more alike, the more pairs fit and the **higher** the hybrid melts.', 'Hybrids can be DNA-DNA, DNA-RNA or RNA-RNA. The same trick is used in Southern and northern blots and in chips. You’ll see it in **1B.10**.'], remember: 'Better match, higher Tm.' },
        { kind: 'bubbles', title: 'Pop what holds the helix', rounds: [{ target: 'RAISES Tm', hits: ['More GC', 'More Na⁺', 'Longer strands', 'Mg²⁺'], misses: ['Urea', 'pH 12', 'More AT', 'Pure water'], lesson: 'Shielded charges, tighter stacks and more pairs hold longer.' }] },
        { kind: 'mnemonic', title: 'What raises Tm?', phrase: 'Good Cooks Love Salt', parts: [{ cue: 'Good Cooks', means: 'GC content' }, { cue: 'Love', means: 'Length' }, { cue: 'Salt', means: 'Salt shields the charges' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.1-3b', prompt: 'Origins of replication are rich in AT. Why does this help?', options: ['They open with less energy', 'They bind the most salt', 'A and T are longer', 'Helicase eats AT'], answer: 0, why: ['Two bonds and weaker stacking.', 'It isn’t about that.', 'The pairs are equally long.', 'It only unwinds.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Nucleic acids', sources: [], note: 'DNA the archive, RNA the note.' },
    { id: 1, parent: 0, label: 'Nucleotide', sources: [], note: 'Sugar, base at 1′, phosphate at 5′.' },
    { id: 2, parent: 1, label: 'Bases', sources: [], note: 'Purines A, G. Pyrimidines C, U, T.' },
    { id: 3, parent: 0, label: 'Strand', sources: [], note: '3′,5′ phosphodiester. Grows at 3′.' },
    { id: 4, parent: 0, label: 'Double helix', sources: [], note: 'Antiparallel. A = T, G = C.' },
    { id: 5, parent: 4, label: 'What holds it', sources: [], note: 'Stacking, hydrogen bonds, salt.' },
    { id: 6, parent: 4, label: 'Melting', sources: [], note: 'Tm: GC, length, salt, pH.' },
    { id: 7, parent: 0, label: 'Evidence', sources: [], note: 'Griffith, Avery, Hershey-Chase.' },
  ],
  connections: [
    { code: '1B.2', label: 'DNA replication', why: 'Each strand is a template.' },
    { code: '1B.10', label: 'Biotechnology', why: 'Probes, blots and PCR.' },
    { code: '5D.1', label: 'Nucleotides and nucleic acids', why: 'The chemistry of the bases.' },
    { code: '4D.3', label: 'Molecular structure and spectra', why: 'Why molecules absorb UV.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope and key rules follow a point list made from your class slides (chapter 4, DNA structure), your ReKap notes on molecular genetics, Examkrackers Biology pp. 25–32, the MCAT Review Sheets and your question set on nucleotides. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Photo 51, AZT, the Tm formula, the 260/280 ratio and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except where noted) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
