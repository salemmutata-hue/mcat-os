import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AmesTable, BlockSteps, CatLab, ChangeLab, CountLab, CrossLab, DriftLab, FailLab, MeiosisSteps, MixLab, XLab, ZipSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1C.3 Meiosis and other factors affecting genetic variability: four lessons, in teaching order. */
export const meiosis: LearnSubtopic = {
  code: '1C.3',
  hook: 'Your parents could have had many trillions of different children. You are one throw of the dice.',
  passages: [
    {
      id: 'ames',
      title: 'Bacteria as watchdogs',
      text: ['The bacteria in this test can’t make histidine, because of a mutation. They grow on a plate without histidine only if another mutation undoes the damage. So the more colonies, the more mutations.', 'Each substance is tested alone and together with an extract of liver enzymes, because the liver changes many substances in the body (Table 1).'],
      figure: () => h(AmesTable),
    },
  ],
  lessons: [
    {
      id: '1C.3-1',
      title: 'One becomes four',
      emoji: '✂️',
      blurb: 'Meiosis, how it differs from mitosis, and what can go wrong.',
      covers: [0, 1, 2],
      slides: [
        { kind: 'story', title: 'The doubling problem', emoji: '📚', text: ['If egg and sperm each had all **46** chromosomes, a child would have **92**. The grandchild 184. After ten generations, nobody could move for chromosomes.', 'So before two people come together, each must **halve**. But not just any half: exactly **one of each kind**.'] },
        { kind: 'animate', title: 'Meiosis in six pictures', visual: MeiosisSteps, steps: ['Copied **once**. Each chromosome now has two sister chromatids. (Shown: two pairs.)', '**Prophase I:** homologues find each other. This happens **only** in meiosis.', '**Metaphase I:** pairs stand side by side, and chance decides who faces where.', '**Anaphase I:** **homologues** part. The sisters stay together. This is Mendel’s **segregation**.', 'From here on **haploid**.', '**Meiosis II** works like mitosis: **sisters** part.'] },
        { kind: 'explore', title: 'Count along', text: 'Count centromeres for chromosomes and threads for chromatids.', visual: () => h(CountLab) },
        { kind: 'teach', title: 'Meiosis or mitosis?', text: ['**Mitosis:** 1 division · 2 cells · diploid · **identical** · for growth and repair · homologues ignore each other.', '**Meiosis:** 2 divisions · up to 4 cells · haploid · **all different** · only for gametes · homologues **pair**.', '**Both:** copying **once** beforehand.', '**What’s it for?** The number stays constant from one generation to the next, **and** variety arises.'], remember: 'Meiosis I: homologues (halving). Meiosis II: sisters (like mitosis).' },
        { kind: 'check', question: { id: '1C.3-1a', prompt: 'When does a cell become haploid?', options: ['After meiosis I', 'After meiosis II', 'After S phase', 'At fertilization'], answer: 0, why: ['Only one of each kind is left, though doubled.', 'Now merely the sisters part.', 'There it is diploid with doubled chromosomes.', 'There it becomes diploid again.'] } },
        { kind: 'explore', title: 'If something sticks', text: 'Nondisjunction: a pair or two sisters don’t part.', visual: () => h(FailLab) },
        { kind: 'teach', title: 'Too many, too few', text: ['**Trisomy 21** (Down syndrome): three copies of chromosome 21. Becomes more likely with the age of the mother.', '**47,XXY** (Klinefelter syndrome) and **45,X** (Turner syndrome) concern the sex chromosomes.', 'Most other errors in number end the pregnancy early.', '**Aneuploidy** = one too many or too few. **Polyploidy** = whole extra sets (common in plants).'], remember: 'Error in I: all four wrong. Error in II: two of four.' },
        { kind: 'mnemonic', title: 'Two divisions', phrase: 'I: Homies split. II: Sisters split', parts: [{ cue: 'Homies', means: 'Homologues part in meiosis I' }, { cue: 'Sisters', means: 'Sister chromatids part in meiosis II' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.3-1b', prompt: 'All four gametes of one meiosis have the wrong number of chromosome 21. Where was the error?', options: ['Meiosis I', 'Meiosis II', 'After fertilization', 'In S phase'], answer: 0, why: ['An error here affects all that follows.', 'Then two would be normal.', 'There are no more gametes then.', 'That is copying.'] } },
      ],
    },
    {
      id: '1C.3-2',
      title: 'The great shuffle',
      emoji: '🃏',
      blurb: 'Independent assortment, crossing over and linkage.',
      covers: [3, 4, 5, 6, 7, 8, 9, 21],
      slides: [
        { kind: 'story', title: 'Why you aren’t your sister', emoji: '👯', text: ['Same parents, same kitchen, same bedtime story. And yet one is tall with curls and the other small with straight hair.', 'Nature shuffles the cards **three times**: by lining up, by **swapping pieces**, and by which sperm meets which egg.'] },
        { kind: 'explore', title: 'First shuffle: lining up', text: 'Each pair turns independently of the others.', visual: () => h(MixLab) },
        { kind: 'teach', title: 'Independent assortment', text: ['In **metaphase I** each pair lines up **at random**, regardless of the others.', 'So genes on **different** chromosomes are inherited **independently**.', 'With 23 pairs: 2²³, more than **8 million** kinds of gametes. Two parents: about 70 trillion combinations.'], remember: 'Pairs, not chromosomes: 2 to the power of n.' },
        { kind: 'animate', title: 'Second shuffle: crossing over', visual: ZipSteps, steps: ['Homologues: the same genes, but perhaps different alleles.', '**Synapsis:** the **synaptonemal complex** zips them together. Four chromatids: a **tetrad**.', 'Two **non-sister** chromatids break at the same place and swap.', 'The **chiasma** is the visible crossing. It also holds the pair together until anaphase I.', '**Recombinants:** new combinations on one chromosome.'] },
        { kind: 'check', question: { id: '1C.3-2a', prompt: 'Between whom does crossing over create new combinations?', options: ['Non-sister chromatids of homologues', 'Sister chromatids', 'Chromosome 1 and chromosome 2', 'X and mitochondrial DNA'], answer: 0, why: ['Same genes, possibly different alleles.', 'They’re alike, so nothing new would arise.', 'That would be a translocation.', 'No.'] } },
        { kind: 'teach', title: 'Linkage', text: ['Genes on the **same** chromosome are **linked**: they like to travel together.', '**Close** together: rarely separated.', '**Far** apart: often separated. Very far: as if independent (**50%**).', 'From how often they part, one can draw a **map** (**1C.4**).'], remember: 'Neighbors travel together.' },
        { kind: 'explore', title: 'Once or twice?', text: 'Look at the outer genes A and C.', visual: () => h(CrossLab) },
        { kind: 'match', title: 'Words of prophase I', intro: 'Match them.', pairs: [['Synapsis', 'Homologues pair up'], ['Synaptonemal complex', 'The protein zipper'], ['Tetrad', 'Four chromatids together'], ['Chiasma', 'The visible crossing']] },
        { kind: 'mnemonic', title: 'Prophase I', phrase: 'Pair, Zip, Swap, Hang on', parts: [{ cue: 'Pair, Zip', means: 'Synapsis with the synaptonemal complex' }, { cue: 'Swap', means: 'Crossing over' }, { cue: 'Hang on', means: 'Chiasma' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.3-2b', prompt: 'After a DOUBLE crossover between A and C (B lies in between), what is new?', options: ['Only B has changed sides', 'A and C are separated', 'Nothing at all', 'All three are lost'], answer: 0, why: ['A and C are together again.', 'One crossover does that.', 'B gives it away.', 'Swapping loses nothing.'] } },
      ],
    },
    {
      id: '1C.3-3',
      title: 'X, Y and the mother’s line',
      emoji: '🐈',
      blurb: 'Sex linkage, sex determination and mitochondrial genes.',
      covers: [10, 11, 12, 13],
      slides: [
        { kind: 'story', title: 'A disease of kings', emoji: '👑', text: ['Queen **Victoria** was healthy. Her son Leopold bled to death after a fall. Through her healthy daughters **hemophilia** came into the royal houses of Spain and Russia.', 'Why do sons fall ill, and why do daughters pass it on?'] },
        { kind: 'teach', title: 'Only one X', text: ['XX: a healthy allele on the other X can **make up** for it. She is a **carrier**.', 'XY: he has only **one** X (**hemizygous**). What’s on it shows, recessive or not.', 'The **Y** is small and has only **few genes**. For most genes on the X it has no counterpart.', 'Sons get their X **from the mother**, daughters one from each.'], remember: 'One X: no backup copy.' },
        { kind: 'explore', title: 'Work out the family', text: 'X-linked recessive, such as hemophilia or red-green color blindness.', visual: () => h(XLab) },
        { kind: 'check', question: { id: '1C.3-3a', prompt: 'For a DAUGHTER to have hemophilia, one needs at least', options: ['an affected father and a mother who carries the allele', 'only an affected father', 'only a carrier mother', 'two healthy parents without the allele'], answer: 0, why: ['She needs two changed X.', 'She then has one good X from her mother.', 'She then has one good X from her father.', 'Then there’s no allele.'] } },
        { kind: 'teach', title: 'What decides the sex?', text: ['In mammals a gene on the Y: **SRY**. It starts the development of **testes**. Without it, **ovaries** usually develop.', 'So **SRY** counts, not the number of X. With XXY testes usually develop.', 'Rarely SRY is missing on a Y or sits on an X. Then development goes the other way. Such variations occur naturally.', 'Other animals: birds **ZW** (the female decides), some turtles by **temperature**.'], remember: 'SRY is the switch.' },
        { kind: 'explore', title: 'The patchwork cat', text: 'One gene for fur color sits on the X: orange or black.', visual: () => h(CatLab) },
        { kind: 'teach', title: 'X inactivation', text: ['With two X, each cell packs one away: the **Barr body** (tight heterochromatin, **1B.8**).', '**Which** one is chance, early on, and it stays so for all daughter cells.', 'So every XX body is a **mosaic**. That’s why carriers sometimes show mild signs.'], remember: 'One X per cell stays open.' },
        { kind: 'teach', title: 'Genes outside the nucleus', text: ['**Mitochondria** have their own small DNA ring. They come practically only from the **egg**.', '• Affected **mother:** can pass it on to **all** her children.', '• Affected **father:** passes it on to **none**.', '**Heteroplasmy:** healthy and changed mitochondria mixed. How severe it is depends on the **share**.', 'Plants have a second one: DNA in **chloroplasts**.'], remember: 'Mitochondria: Mom’s line.' },
        { kind: 'bubbles', title: 'What can a father pass on?', rounds: [{ target: 'Tap what a father can give his SON', hits: ['Y chromosome', 'An autosomal allele', 'SRY'], misses: ['His X', 'His mitochondria', 'His Barr body'], lesson: 'Father to son: Y and autosomes. Never the X.' }] },
        { kind: 'mnemonic', title: 'Mitochondria', phrase: 'MITochondria: Mom’s InheriTance', parts: [{ cue: 'Mom’s', means: 'Only through the egg' }, { cue: 'InheriTance', means: 'To sons and daughters alike' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.3-3b', prompt: 'Can a tortoiseshell cat (orange and black patches) be male?', options: ['Only rarely, for example with XXY', 'Yes, just as often', 'No, never', 'Only if the father is orange'], answer: 0, why: ['One needs two different X in the same animal.', 'An XY tomcat has only one X, so one of the two colors.', 'With an extra X it can be.', 'He gives his son no X.'] } },
      ],
    },
    {
      id: '1C.3-4',
      title: 'Typos and dice',
      emoji: '🎰',
      blurb: 'Mutation, inborn errors, mutagens and genetic drift.',
      covers: [14, 15, 16, 17, 18, 19, 20],
      slides: [
        { kind: 'story', title: 'The heel-prick', emoji: '👶', text: ['A few drops of blood from a newborn’s heel. In a lab, one amino acid is measured: **phenylalanine**.', 'Too much of it? Then a single enzyme is missing. Untreated, the brain is harmed. With a **diet** from the first weeks the child develops almost normally.', 'One letter in the DNA, one test, one whole life.'] },
        { kind: 'teach', title: 'What is a mutation?', text: ['A lasting **change in the DNA sequence**. It’s the **only source** of brand-new alleles.', '**Not** mutations: errors in **transcription** or **translation**. They hit single RNAs or proteins and vanish. (AAMC lists them beside mutations, but the DNA stays as it was.)', '**Random:** it doesn’t arise because one needs it.', '**Small** ones: substitution, insertion, deletion; silent, missense, nonsense, frameshift (**1B.3**). **Mispairing** while copying is a frequent cause (**1B.4**).'], remember: 'DNA changed for good: mutation.' },
        { kind: 'explore', title: 'Large changes', text: 'Whole pieces of a chromosome.', visual: () => h(ChangeLab) },
        { kind: 'check', question: { id: '1C.3-4a', prompt: 'ABCDEF becomes ABEDCF. This is', options: ['an inversion', 'a deletion', 'a translocation', 'a duplication'], answer: 0, why: ['CDE is turned around.', 'All letters are there.', 'No foreign letters.', 'None is there twice.'] } },
        { kind: 'teach', title: 'Good, bad, or nothing?', text: ['**Most** have little or no effect: **neutral**.', '**Harmful (deleterious):** they disturb a protein that has been polished for millions of years.', '**Advantageous:** rare, but selection spreads them.', 'It depends on the **environment**: one sickle cell allele protects from severe **malaria**.', 'Only those in the **germ line** are inherited.'], remember: 'Neutral often, harmful at times, helpful rarely.' },
        { kind: 'animate', title: 'Inborn errors of metabolism', visual: BlockSteps, steps: ['A metabolic pathway step.', 'Mostly **recessive**: one good copy would be enough.', 'Two kinds of damage: **too much** before the block, **too little** after it.', 'In **PKU**: little phenylalanine, enough tyrosine. In **Tay-Sachs** a lipid piles up in nerve cells because it **isn’t broken down**.'] },
        { kind: 'teach', title: 'Mutagen and carcinogen', text: ['**Mutagen:** raises the rate of mutations (UV, X-rays, benzopyrene in smoke).', '**Carcinogen:** raises the risk of **cancer**.', '**Many** mutagens are carcinogens, because they can hit genes for the cell cycle: **proto-oncogenes** become **oncogenes**, **tumor suppressors** fail (**1B.9**).', 'But not every carcinogen is a mutagen: some only drive cells to divide.'], remember: 'Often the same, not always.' },
        { kind: 'explore', title: 'Genetic drift', text: 'Nobody is better adapted. Only the dice decide who has offspring.', visual: () => h(DriftLab) },
        { kind: 'teach', title: 'Drift', text: ['**Genetic drift:** allele frequencies change by **pure chance**.', 'It’s strongest in **small** populations and usually **lowers** variety: alleles get lost or become **fixed** (100%).', 'It produces **no adaptation**. Even a good allele can vanish. More in **1C.5**.'], remember: 'Small population, big dice.' },
        { kind: 'mnemonic', title: 'Large changes', phrase: 'DDIT: Delete, Double, Invert, Trade', parts: [{ cue: 'Delete', means: 'Deletion: gone' }, { cue: 'Double', means: 'Duplication: twice' }, { cue: 'Invert', means: 'Inversion: turned around' }, { cue: 'Trade', means: 'Translocation: swapped with another chromosome' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.3-4b', prompt: 'A storm kills 95% of the beetles on an island, regardless of color. Afterward nearly all are green. This is', options: ['genetic drift', 'natural selection for green', 'a mutation', 'crossing over'], answer: 0, why: ['Color played no part in who survived.', 'For that green would have to have helped.', 'No new allele has arisen.', 'That happens in meiosis.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Variety', sources: [], note: 'New alleles and new mixtures.' },
    { id: 1, parent: 0, label: 'Meiosis', sources: [], note: 'I homologues, II sisters.' },
    { id: 2, parent: 1, label: 'Nondisjunction', sources: [], note: 'Trisomy, monosomy.' },
    { id: 3, parent: 0, label: 'Shuffling', sources: [], note: 'Assortment, crossing over, fertilization.' },
    { id: 4, parent: 3, label: 'Linkage', sources: [], note: 'Neighbors travel together.' },
    { id: 5, parent: 0, label: 'X and Y', sources: [], note: 'One X: no backup. SRY is the switch.' },
    { id: 6, parent: 0, label: 'Mitochondria', sources: [], note: 'From the mother only.' },
    { id: 7, parent: 0, label: 'Mutation', sources: [], note: 'Source of new alleles.' },
    { id: 8, parent: 0, label: 'Drift', sources: [], note: 'Chance in small populations.' },
  ],
  connections: [
    { code: '2C.1', label: 'Mitosis', why: 'The other division.' },
    { code: '1B.3', label: 'Genetic code', why: 'Small mutations and their effects.' },
    { code: '1C.4', label: 'Analytic methods', why: 'Maps from crossing over.' },
    { code: '1C.5', label: 'Evolution', why: 'What becomes of variety.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1C.', 'Scope and key rules follow a point list made from Kaplan Biology chapter 2, your genetics class (chapters 4, 6 and 7), your evolution lecture, Examkrackers Biology pp. 41–50 and your genetics question sets. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Queen Victoria’s family, the newborn test, the pathway block, the bacterial mutagen test, temperature and sex in turtles and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The drift curves are simulated by chance, and the passage data are made up for practice.'],
}
