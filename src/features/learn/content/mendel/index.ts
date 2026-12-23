import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BloodLab, DogLab, DomLab, LocusSteps, PeaSteps, PedigreeLab, PenLab, PupTable, SquareLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1C.2 Mendelian concepts: four lessons, in teaching order. */
export const mendel: LearnSubtopic = {
  code: '1C.2',
  hook: 'A monk counts peas for eight years. Nobody listens. Today every doctor uses his rules.',
  passages: [
    {
      id: 'pups',
      title: 'Three colors from two black dogs',
      text: ['In Labradors, gene B decides whether the dark pigment is black (B) or brown (b). Gene E decides whether dark pigment gets into the hair at all (E) or not (e). Then the dog is yellow. The two genes lie on different chromosomes.', 'Breeders repeatedly mate black dogs that are BbEe (Table 1).'],
      figure: () => h(PupTable),
    },
  ],
  lessons: [
    {
      id: '1C.2-1',
      title: 'The language of heredity',
      emoji: '🫛',
      blurb: 'Gene, allele, locus, genotype and phenotype.',
      covers: [0, 1, 2, 3, 4, 5],
      slides: [
        { kind: 'story', title: 'Grandma’s red hair', emoji: '👩‍🦰', text: ['You have your grandmother’s red hair. Your mother’s is brown. How can something **skip** a generation without being lost?', 'It was there the whole time. Your mother just didn’t **show** it.'] },
        { kind: 'animate', title: 'An address, two versions', visual: LocusSteps, steps: ['You have almost every chromosome **twice**.', 'The **locus** is the fixed place of a gene on the chromosome.', '**Alleles** are versions of the same gene.', 'Two alike: **homozygous**. Two different: **heterozygous**.'] },
        { kind: 'teach', title: 'Six words you need', text: ['**Gene:** a stretch of DNA with the instructions for a product.', '**Allele:** a version of it.', '**Locus:** its address.', '**Genotype:** which alleles you have (Aa).', '**Phenotype:** what one sees or measures (red hair, blood type). The **environment** has a say too.', '**Wild-type:** the **usual** form in nature. **Not** the same as “dominant”!'], remember: 'Genotype: what’s written. Phenotype: what shows.' },
        { kind: 'teach', title: 'Single or multiple alleles?', text: ['**One person** has at most **two** alleles of a gene.', 'A **population** can have **many**. For ABO blood types there are three common ones: **A, B, O**.', 'So “multiple alleles” is a property of the **population**.'], remember: 'Two per person, many per population.' },
        { kind: 'match', title: 'What’s it called?', intro: 'Match word and example.', pairs: [['Bb', 'Genotype'], ['Brown eyes', 'Phenotype'], ['The place on chromosome 15', 'Locus'], ['B or b', 'Alleles']] },
        { kind: 'mnemonic', title: 'Genotype and phenotype', phrase: 'GENotype in the GENes, PHenotype in the PHoto', parts: [{ cue: 'GENes', means: 'The alleles' }, { cue: 'PHoto', means: 'What can be seen' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '1C.2-1a', prompt: 'Six fingers are caused by a dominant allele, yet most people have five. What’s the wild-type?', options: ['Five fingers, though recessive', 'Six fingers, because dominant', 'Both', 'Neither'], answer: 0, why: ['Wild-type means usual. Dominant says nothing about how common it is.', 'The classic trap.', 'One form is far more common.', 'Five is the usual form.'] } },
      ],
    },
    {
      id: '1C.2-2',
      title: 'The dice of the peas',
      emoji: '🎲',
      blurb: 'Dominant, recessive and the Punnett square.',
      covers: [6, 7],
      slides: [
        { kind: 'story', title: 'The monk in the garden', emoji: '⛪', text: ['Brno, 1856. **Gregor Mendel** crosses purple peas with white ones. All the children are purple. White seems **gone**.', 'He crosses the children with each other, and there it is again: white, in a **quarter** of the plants.', 'If heredity mixed like paint, that would be **impossible**.'] },
        { kind: 'animate', title: 'From P to F2', visual: PeaSteps, steps: ['**P** (parents): pure-bred, that is homozygous. (Red here, so it’s easier to see.)', '**F1:** all Rr. Red is **dominant**, white is **recessive** and hidden.', 'Each F1 plant gives **R or r**, half and half.', '**F2:** genotypes **1 RR : 2 Rr : 1 rr**. Phenotypes **3 : 1**.'] },
        { kind: 'teach', title: 'Why recessive hides', text: ['Often the recessive allele makes **no working product**. One good copy gives **enough**, so Aa looks like AA.', 'That’s why many enzyme diseases are **recessive**.', '**Complete dominance:** Aa looks **exactly** like AA.', 'Dominant does **not** mean better, stronger or more common.'], remember: 'One good copy is often enough.' },
        { kind: 'explore', title: 'Roll the dice', text: 'Pick the parents and read the square.', visual: () => h(SquareLab) },
        { kind: 'teach', title: 'Two genes: multiply', text: ['For **unlinked** genes, don’t draw 16 boxes. **Multiply**.', 'AaBb × AaBb, wanted: aabb.', '¼ aa × ¼ bb = **1/16**.', 'Wanted: A_ and bb? ¾ × ¼ = **3/16**.', 'All together: **9 : 3 : 3 : 1**.', '**And** means times. **Or** means plus.'], remember: 'Each gene alone, then multiply.' },
        { kind: 'check', question: { id: '1C.2-2a', prompt: 'AaBb × aabb, unlinked. What share is aabb?', options: ['1/4', '1/16', '1/2', '9/16'], answer: 0, why: ['1/2 × 1/2.', 'That is for AaBb × AaBb.', 'That is for one gene.', 'That is A_B_ with AaBb × AaBb.'] } },
        { kind: 'teach', title: 'The healthy sibling', text: ['Both parents Aa. Your sibling is **sick (aa)**, you’re **healthy**. Are you a carrier?', 'Four boxes: AA, Aa, Aa and aa. You’re healthy, so **aa is out**.', 'Two of the remaining **three**: **2/3**, not 1/2.', 'New information **removes boxes**.'], remember: 'Healthy with a sick sibling: 2/3.' },
        { kind: 'mnemonic', title: 'And and or', phrase: 'AND makes it smaller, OR makes it more', parts: [{ cue: 'AND', means: 'Multiply the chances' }, { cue: 'OR', means: 'Add chances that exclude each other' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.2-2b', prompt: 'Two carriers (Aa) already have three healthy children. How likely is the fourth sick?', options: ['1/4', '100%', '3/4', '0'], answer: 0, why: ['Dice have no memory.', 'Nature doesn’t keep count.', 'That is healthy.', 'Luck so far protects nobody.'] } },
      ],
    },
    {
      id: '1C.2-3',
      title: 'When it isn’t so simple',
      emoji: '🌸',
      blurb: 'Incomplete and codominance, blood types, epistasis, penetrance.',
      covers: [3, 8, 9],
      slides: [
        { kind: 'story', title: 'The pink snapdragon', emoji: '🌺', text: ['Red times white gives **pink**. So it does mix like paint after all?', 'No. Cross two pink ones, and pure **red** and pure **white** come back. The **alleles** have stayed whole. Only what one **sees** is in between.'] },
        { kind: 'explore', title: 'Three kinds of dominance', text: 'Always look at the heterozygote: it decides.', visual: () => h(DomLab) },
        { kind: 'teach', title: 'In between or both?', text: ['**Complete:** Rr looks like RR.', '**Incomplete:** Rr is **one new** phenotype in between (pink). Half the pigment.', '**Codominant:** Rr shows **both** at the same time (red **and** white; blood type **AB**).', 'With the last two the phenotypes are **1 : 2 : 1**, just like the genotypes.'], remember: 'Incomplete: a blend. Codominant: both.' },
        { kind: 'explore', title: 'Blood types', text: 'Which children can these parents have?', visual: () => h(BloodLab) },
        { kind: 'check', question: { id: '1C.2-3a', prompt: 'A child has type O, the mother has type A. Which type can the father NOT have?', options: ['AB', 'O', 'A', 'B'], answer: 0, why: ['He would always give A or B, and the child has two O.', 'He gives O.', 'As AO he can give O.', 'As BO he can give O.'] } },
        { kind: 'explore', title: 'One gene silences another', text: 'Build a Labrador.', visual: () => h(DogLab) },
        { kind: 'teach', title: 'Epistasis', text: ['One gene **masks** the effect of **another gene**.', '(Dominance is between **alleles of the same** gene!)', 'You recognize it by odd ratios that still add up to **16**:', '• **9 : 3 : 4** recessive epistasis (ee masks)', '• **12 : 3 : 1** dominant epistasis (one capital letter is enough to mask)'], remember: 'Adds to 16, but classes are merged: epistasis.' },
        { kind: 'explore', title: 'Does it show, and how much?', text: 'All 20 people have the same genotype.', visual: () => h(PenLab) },
        { kind: 'teach', title: 'Penetrance and expressivity', text: ['**Penetrance:** what **share** of the people with the genotype shows it **at all**? A percentage.', '**Expressivity:** **how strongly** do those who show it show it? From one spot to many.', 'In calculations: chance to **inherit** × **penetrance**.', 'Careful: with incomplete penetrance a dominant trait can **skip** a generation.'], remember: 'Penetrance: how many. Expressivity: how much.' },
        { kind: 'mnemonic', title: 'Penetrance and expressivity', phrase: 'PENetrance: PEople Numbered. EXpressivity: EXtent', parts: [{ cue: 'PEople Numbered', means: 'Share of people who show it' }, { cue: 'EXtent', means: 'How strongly each one shows it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.2-3b', prompt: 'Two siblings have the same dominant allele. One has a few pale spots, the other many large tumors. This is', options: ['variable expressivity', 'incomplete penetrance', 'codominance', 'epistasis for certain'], answer: 0, why: ['Both show it, but to a different degree.', 'Then one would show nothing.', 'That concerns two alleles side by side.', 'Other genes may play a part, but we aren’t told so.'] } },
      ],
    },
    {
      id: '1C.2-4',
      title: 'Families and populations',
      emoji: '🌳',
      blurb: 'Pedigrees, hybrids, leakage and the gene pool.',
      covers: [9, 10, 11],
      slides: [
        { kind: 'story', title: 'The detective in the clinic', emoji: '🕵️', text: ['A genetic counselor draws circles and squares while a family is talking. After ten minutes they say: “I think I know how it’s inherited.”', 'No lab, no DNA. Only a **pattern**. You can learn this in a few minutes.'] },
        { kind: 'explore', title: 'Read four families', text: 'Which kind of inheritance fits best?', visual: () => h(PedigreeLab) },
        { kind: 'teach', title: 'Shortcuts for pedigrees', text: ['**1. Healthy parents, sick child?** → recessive.', '**2. Is it a daughter?** → autosomal. (With X-linked recessive her father would be sick.)', '**3. From father to son?** → not X-linked.', '**4. Mostly males, through healthy mothers?** → X-linked recessive.', '**5. Sick father, all daughters sick, no son?** → X-linked dominant.', '**6. Only from fathers to all sons?** → Y-linked.', '**7. All children of sick mothers, none of sick fathers?** → mitochondrial.', 'Someone healthy passes on a **dominant** allele? Incomplete penetrance, or the trait shows only in the other sex (**sex-limited**).'], remember: 'First recessive or dominant, then autosome or X.' },
        { kind: 'check', question: { id: '1C.2-4a', prompt: 'A sick father has a sick son. The mother is healthy and isn’t a carrier. Which mode is ruled out?', options: ['X-linked', 'Autosomal dominant', 'Y-linked', 'None'], answer: 0, why: ['The son has his X from his mother.', 'It would fit.', 'It would fit.', 'One can be ruled out.'] } },
        { kind: 'teach', title: 'Hybrids: does the child survive?', text: ['A **hybrid** comes from two different lines or species.', '**Within** a species hybrids are often **stronger**: harmful recessive alleles get covered up.', '**Between** species there can be problems:', '• **Inviability:** the hybrid dies early.', '• **Sterility:** it lives but has no offspring (the **mule**: 64 and 62 chromosomes make 63, which can’t pair properly).'], remember: 'Viability: does it live? Fertility: does it have children?' },
        { kind: 'teach', title: 'Leakage', text: ['Sometimes a hybrid **is** fertile and mates back with one parent species. Then genes “**leak**” from one species into the other.', 'An example: people whose ancestors come from outside Africa carry about 1 to 2% **Neanderthal** DNA.', 'You may also meet a **leaky** mutation: the allele still makes **a little** working product, so the effect is mild.'], remember: 'Leakage: genes trickle between species.' },
        { kind: 'teach', title: 'Gene pool', text: ['The **gene pool** is **all alleles** of all individuals of a population.', 'A large, varied one is a **stock** for bad times: someone will have the right allele.', 'If the **frequencies** in it change, that is **evolution** (**1C.5**).'], remember: 'The gene pool belongs to the population, not to you.' },
        { kind: 'bubbles', title: 'What fits X-linked recessive?', rounds: [{ target: 'Tap what fits X-linked recessive', hits: ['Mostly males affected', 'Healthy carrier mothers', 'From grandfather to grandson'], misses: ['From father to son', 'All children of sick mothers, daughters too', 'Affected daughter of a healthy father'], lesson: 'Sons get their X only from the mother. Daughters need two.' }] },
        { kind: 'mnemonic', title: 'X-linked', phrase: 'Dad gives sons a Y, so ask Mom why', parts: [{ cue: 'Dad gives sons a Y', means: 'No X from father to son' }, { cue: 'ask Mom why', means: 'A son’s X-linked trait comes from his mother' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1C.2-4b', prompt: 'A healthy person carries a dominant disease allele and has a sick child. What explains it best?', options: ['Incomplete penetrance', 'Complete dominance', 'Codominance', 'Hybrid sterility'], answer: 0, why: ['The allele was there, but it didn’t show.', 'Then the person would be sick.', 'Then it would show too.', 'They do have a child.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Mendel', sources: [], note: 'Alleles stay whole, they don’t mix.' },
    { id: 1, parent: 0, label: 'Words', sources: [], note: 'Locus, allele, genotype, phenotype.' },
    { id: 2, parent: 0, label: 'Crosses', sources: [], note: '1 : 2 : 1, 3 : 1, 9 : 3 : 3 : 1.' },
    { id: 3, parent: 0, label: 'Kinds of dominance', sources: [], note: 'Look at the heterozygote.' },
    { id: 4, parent: 0, label: 'Epistasis', sources: [], note: 'One gene masks another.' },
    { id: 5, parent: 0, label: 'Penetrance', sources: [], note: 'How many. Expressivity: how much.' },
    { id: 6, parent: 0, label: 'Pedigrees', sources: [], note: 'Recessive? Autosome or X?' },
    { id: 7, parent: 0, label: 'Gene pool', sources: [], note: 'All alleles of a population.' },
  ],
  connections: [
    { code: '1C.3', label: 'Meiosis', why: 'Why alleles are split fifty-fifty.' },
    { code: '1C.4', label: 'Analytic methods', why: 'Testcross and gene maps.' },
    { code: '1C.5', label: 'Evolution', why: 'When the gene pool changes.' },
    { code: '7A.1', label: 'Behavioral genetics', why: 'Genes and environment.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1C.', 'Scope and key rules follow a point list made from your genetics class (chapters 4 and 6, exam 2 notes), your evolution lecture, your genetics question sets, your review sheets and McGraw-Hill Biology. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Mendel’s story, the reason recessive alleles hide, Labrador details, Neanderthal DNA, leaky mutations, the 2/3 rule and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The family trees and passage data are made up for practice.'],
}
